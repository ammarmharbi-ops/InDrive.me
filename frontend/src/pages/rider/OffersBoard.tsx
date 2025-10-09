import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost, HttpError } from "../../lib/api";
import {
  useAppStore,
  addRiderOffer,
  closeRiderOffer,
  setRiderOffers,
  setAcceptedOffer,
  updateRiderTripStatus,
  setRiderTrip,
  pushToast,
} from "../../store/app";
import { ensureSocket, subscribeToSocket, emitSocket } from "../../lib/socket";
import { useI18n } from "../../App";

interface OfferResponse {
  id: string;
  amount: number;
  message?: string | null;
  status: "pending" | "accepted" | "closed";
  ride_request_id: string;
  driver_name?: string;
  expires_at?: string;
  created_at?: string;
}

interface TripBroadcast {
  trip_id: string;
  status: "on_the_way" | "ongoing" | "completed";
}

export default function RiderOffersBoard(): JSX.Element {
  const { t } = useI18n();
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const ride = useAppStore((state) => state.rider.ride);
  const offers = useAppStore((state) => state.rider.offers);
  const acceptedOfferId = useAppStore((state) => state.rider.acceptedOfferId);
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ride?.id || !token) {
      return;
    }

    void (async () => {
      try {
        setLoading(true);
        const [pending, accepted] = await Promise.all([
          apiGet<OfferResponse[]>(`/rides/${ride.id}/offers?status=pending`, token),
          apiGet<OfferResponse[]>(`/rides/${ride.id}/offers?status=accepted`, token).catch(() => []),
        ]);
        setRiderOffers([...pending, ...accepted]);
      } catch (error) {
        const message = error instanceof HttpError ? error.message : t("common.error");
        pushToast("error", message);
      } finally {
        setLoading(false);
      }
    })();
  }, [ride?.id, token, t]);

  useEffect(() => {
    if (!ride?.id || !token) {
      return;
    }

    const socket = ensureSocket(token);
    if (!socket) {
      return;
    }

    socket.emit("rider:ride:subscribe", { ride_id: ride.id });

    const offNew = subscribeToSocket<OfferResponse>("offer:new", (offer) => {
      if (offer.ride_request_id !== ride.id) {
        return;
      }
      addRiderOffer(offer);
    });

    const offClosed = subscribeToSocket<{ offer_id: string; ride_request_id: string }>(
      "offer:closed",
      (payload) => {
        if (payload.ride_request_id !== ride.id) {
          return;
        }
        closeRiderOffer(payload.offer_id);
      }
    );

    const offTrip = subscribeToSocket<TripBroadcast>("trip:status:broadcast", (payload) => {
      updateRiderTripStatus(payload.status);
    });

    return () => {
      offNew();
      offClosed();
      offTrip();
      emitSocket("rider:ride:unsubscribe", { ride_id: ride.id });
    };
  }, [ride?.id, token]);

  const sortedOffers = useMemo(
    () =>
      [...offers].sort((a, b) => {
        if (a.status === "accepted") return -1;
        if (b.status === "accepted") return 1;
        return a.amount - b.amount;
      }),
    [offers]
  );

  const handleAccept = async (offerId: string) => {
    if (!token || !ride?.id) {
      pushToast("error", t("errors.selectRideFirst"));
      return;
    }

    try {
      const response = await apiPost<{ trip?: { id: string; status: "on_the_way" | "ongoing" | "completed" } }>(
        `/offers/${offerId}/accept`,
        {},
        token
      );
      setAcceptedOffer(offerId);
      if (response?.trip) {
        setRiderTrip({
          id: response.trip.id,
          status: response.trip.status,
        });
      }
      pushToast("success", t("rider.offers.acceptedToast"));
      navigate("/rider/trip");
    } catch (error) {
      const message = error instanceof HttpError ? error.message : t("common.error");
      pushToast("error", message);
    }
  };

  if (!ride) {
    return (
      <section className="card">
        <div className="empty-state">
          <p>{t("rider.offers.empty")}</p>
          <button type="button" className="btn btn--primary" onClick={() => navigate("/rider/create")}>
            {t("rider.create.cta")}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card">
      <header>
        <h2 className="section-title">{t("rider.offers.title")}</h2>
        <p className="section-subtitle">
          {ride.from_text} → {ride.to_text}
        </p>
      </header>
      {loading ? (
        <div className="empty-state">{t("common.loading")}</div>
      ) : sortedOffers.length === 0 ? (
        <div className="empty-state">{t("rider.offers.empty")}</div>
      ) : (
        <div className="offer-list">
          {sortedOffers.map((offer) => {
            const expiresAt = offer.expires_at ? new Date(offer.expires_at).getTime() : null;
            const remaining = expiresAt ? Math.max(0, Math.floor((expiresAt - now) / 1000)) : null;
            const minutes = remaining ? Math.floor(remaining / 60) : null;
            const seconds = remaining ? remaining % 60 : null;
            const badgeClass =
              offer.status === "accepted"
                ? "offer-card__badge offer-card__badge--accepted"
                : offer.status === "closed"
                ? "offer-card__badge offer-card__badge--closed"
                : "offer-card__badge";

            return (
              <div key={offer.id} className="offer-card">
                <div className="offer-card__header">
                  <div>
                    <h3 className="section-title" style={{ marginBottom: 0 }}>
                      {offer.amount} SAR
                    </h3>
                    <div className="offer-card__meta">
                      <span>{offer.driver_name ?? "Driver"}</span>
                      {remaining !== null && (
                        <span>
                          {t("rider.offers.expiresIn")} {minutes}m {seconds?.toString().padStart(2, "0")}s
                        </span>
                      )}
                    </div>
                  </div>
                  <span className={badgeClass}>
                    {offer.status === "accepted"
                      ? t("rider.offers.acceptedStatus")
                      : offer.status === "closed"
                      ? t("rider.offers.closedStatus")
                      : t("rider.offers.pendingStatus")}
                  </span>
                </div>
                {offer.message && <p>{offer.message}</p>}
                <div className="form-inline">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => handleAccept(offer.id)}
                    disabled={offer.status !== "pending" || offer.id === acceptedOfferId}
                  >
                    {offer.id === acceptedOfferId ? t("rider.offers.accepted") : t("rider.offers.accept")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
