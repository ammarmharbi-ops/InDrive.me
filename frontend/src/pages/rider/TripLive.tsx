import { useMemo } from "react";
import { useI18n } from "../../App";
import { useAppStore } from "../../store/app";

const statuses: Array<{ key: "on_the_way" | "ongoing" | "completed"; color: string }> = [
  { key: "on_the_way", color: "rgba(37, 99, 235, 0.2)" },
  { key: "ongoing", color: "rgba(34, 197, 94, 0.2)" },
  { key: "completed", color: "rgba(249, 115, 22, 0.2)" },
];

export default function RiderTripLive(): JSX.Element {
  const { t } = useI18n();
  const trip = useAppStore((state) => state.rider.trip);
  const ride = useAppStore((state) => state.rider.ride);

  const activeStatus = trip?.status ?? "idle";

  const timeline = useMemo(
    () =>
      statuses.map((step) => ({
        ...step,
        active: activeStatus === step.key || activeStatus === "completed",
      })),
    [activeStatus]
  );

  return (
    <section className="card trip-status">
      <div>
        <h2 className="section-title">{t("rider.trip.title")}</h2>
        <p className="section-subtitle">
          {ride ? `${ride.from_text} → ${ride.to_text}` : t("rider.trip.awaiting")}
        </p>
      </div>
      {trip ? (
        <>
          <span className="trip-status__badge" style={{ background: "rgba(193, 242, 29, 0.25)" }}>
            {t(`trip.status.${activeStatus}`)}
          </span>
          <div className="ride-meta">
            <span>
              {t("rider.trip.driverHeading")}: {trip.driver_name ?? "-"}
            </span>
            <span>
              Trip ID: <strong>{trip.id}</strong>
            </span>
          </div>
          <div className="trip-status__timeline">
            {timeline.map((step) => (
              <span
                key={step.key}
                className={step.active ? "timeline-step timeline-step--active" : "timeline-step"}
              >
                {t(`trip.status.${step.key}`)}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state">{t("rider.trip.awaiting")}</div>
      )}
    </section>
  );
}
