import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../../App";
import {
  useAppStore,
  addDriverInboxRide,
  setDriverActiveRide,
  pushToast,
} from "../../store/app";
import { ensureSocket, subscribeToSocket } from "../../lib/socket";

interface RideBroadcast {
  id: string;
  from_text: string;
  to_text: string;
  proposed_price: number;
  estimated_minutes: number;
  notes?: string;
  country_id: string;
}

export default function DriverInbox(): JSX.Element {
  const { t } = useI18n();
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const inbox = useAppStore((state) => state.driver.inbox);

  useEffect(() => {
    if (!token) {
      return;
    }

    const socket = ensureSocket(token);
    if (!socket) {
      return;
    }

    const unsubscribe = subscribeToSocket<RideBroadcast>("ride:new", (ride) => {
      addDriverInboxRide(ride);
      pushToast("info", `${t("nav.inbox")}: ${ride.from_text} → ${ride.to_text}`);
    });

    return () => {
      unsubscribe();
    };
  }, [token, t]);

  const handleSelect = (rideId: string) => {
    setDriverActiveRide(rideId);
    navigate("/driver/make-offer");
  };

  return (
    <section className="card">
      <h2 className="section-title">{t("driver.inbox.title")}</h2>
      {inbox.length === 0 ? (
        <div className="empty-state">{t("driver.inbox.empty")}</div>
      ) : (
        <div className="inbox-list">
          {inbox.map((ride) => (
            <div key={ride.id} className="inbox-card">
              <strong>
                {ride.from_text} → {ride.to_text}
              </strong>
              <span>
                {t("common.price")}: {ride.proposed_price}
              </span>
              <span>
                {t("common.eta")}: {ride.estimated_minutes} {t("common.minutes")}
              </span>
              <span>
                {t("common.notes")}: {ride.notes || t("common.noNotes")}
              </span>
              <button type="button" className="btn btn--primary" onClick={() => handleSelect(ride.id)}>
                {t("driver.inbox.cta")}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
