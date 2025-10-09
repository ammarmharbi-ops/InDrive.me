import { useMemo } from "react";
import { useI18n } from "../../App";
import {
  useAppStore,
  setDriverTrip,
  updateDriverTripStatus,
  pushToast,
} from "../../store/app";
import { ensureSocket, subscribeToSocket } from "../../lib/socket";
import { useEffect } from "react";

const driverStatuses: Array<"on_the_way" | "ongoing" | "completed"> = [
  "on_the_way",
  "ongoing",
  "completed",
];

interface OfferAcceptedPayload {
  offer_id: string;
  trip: {
    id: string;
    status: "on_the_way" | "ongoing" | "completed";
    driver_name?: string;
  };
}

export default function DriverTripLive(): JSX.Element {
  const { t } = useI18n();
  const token = useAppStore((state) => state.token);
  const trip = useAppStore((state) => state.driver.trip);
  const activeOfferId = useAppStore((state) => state.driver.activeOfferId);

  useEffect(() => {
    if (!token) {
      return;
    }

    const socket = ensureSocket(token);
    if (!socket) {
      return;
    }

    const unsubscribe = subscribeToSocket<OfferAcceptedPayload>("offer:accepted", (payload) => {
      if (activeOfferId && payload.offer_id !== activeOfferId) {
        return;
      }
      setDriverTrip({
        id: payload.trip.id,
        status: payload.trip.status,
        driver_name: payload.trip.driver_name,
      });
      pushToast("success", t("driver.trip.title"));
    });

    return () => {
      unsubscribe();
    };
  }, [token, activeOfferId, t]);

  useEffect(() => {
    if (!token || !trip) {
      return;
    }

    const socket = ensureSocket(token);
    if (!socket) {
      return;
    }

    const unsubscribe = subscribeToSocket<{ trip_id: string; status: "on_the_way" | "ongoing" | "completed" }>(
      "trip:status:broadcast",
      (payload) => {
        if (payload.trip_id === trip.id) {
          updateDriverTripStatus(payload.status);
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [token, trip]);

  const nextStatus = useMemo(() => {
    if (!trip) {
      return "on_the_way";
    }
    const currentIndex = driverStatuses.indexOf(trip.status as typeof driverStatuses[number]);
    return driverStatuses[Math.min(driverStatuses.length - 1, currentIndex + 1)];
  }, [trip]);

  const timeline = useMemo(
    () =>
      driverStatuses.map((status) => ({
        status,
        active: trip ? driverStatuses.indexOf(status) <= driverStatuses.indexOf(trip.status) : false,
      })),
    [trip]
  );

  const handleAdvance = () => {
    if (!trip || !token) {
      return;
    }
    const socket = ensureSocket(token);
    if (!socket) {
      return;
    }
    const targetStatus = nextStatus;
    socket.emit("trip:status:update", { trip_id: trip.id, status: targetStatus });
    updateDriverTripStatus(targetStatus);
  };

  return (
    <section className="card trip-status">
      <h2 className="section-title">{t("driver.trip.title")}</h2>
      {trip ? (
        <>
          <span className="trip-status__badge" style={{ background: "rgba(193, 242, 29, 0.25)" }}>
            {t(`trip.status.${trip.status}`)}
          </span>
          <div className="trip-status__timeline">
            {timeline.map((step) => (
              <span
                key={step.status}
                className={step.active ? "timeline-step timeline-step--active" : "timeline-step"}
              >
                {t(`trip.status.${step.status}`)}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleAdvance}
            disabled={trip.status === "completed"}
          >
            {trip.status === "completed" ? t("driver.trip.completed") : t("driver.trip.advance")}
          </button>
        </>
      ) : (
        <div className="empty-state">{t("rider.trip.awaiting")}</div>
      )}
    </section>
  );
}
