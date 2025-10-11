import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import PrimaryButton from "../../components/PrimaryButton";
import ProgressBar from "../../components/ProgressBar";
import { useRideStore } from "../../store/rideStore";

const TripLive = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { ride, clearRide } = useRideStore();

  useEffect(() => {
    if (!ride) {
      navigate("/rider/create", { replace: true });
    }
  }, [ride, navigate]);

  if (!ride) {
    return null;
  }

  const progress = ride.status === "completed" ? 100 : ride.status === "accepted" ? 70 : 30;

  return (
    <section className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-primary">{t("rider.tripLiveTitle")}</h1>
          <p className="text-sm text-primary/70">
            {ride.pickup} → {ride.dropoff}
          </p>
        </header>
        <ProgressBar value={progress} />
        <div className="space-y-4 text-sm text-primary/80">
          <div className="flex items-center justify-between rounded-2xl bg-white/5 p-4">
            <div>
              <p className="font-medium">{t("rider.waitingDriver")}</p>
              <p className="text-xs text-primary/60">{t("common.waitingForOffers")}</p>
            </div>
            <span className="text-xs uppercase tracking-wide text-accent">{ride.status === "pending" ? "●" : "✓"}</span>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 p-4">
            <div>
              <p className="font-medium">{t("rider.enRoute")}</p>
              <p className="text-xs text-primary/60">{t("driver.navigatePickup")}</p>
            </div>
            <span className="text-xs uppercase tracking-wide text-accent">
              {ride.status === "accepted" ? "●" : ride.status === "completed" ? "✓" : ""}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 p-4">
            <div>
              <p className="font-medium">{t("rider.completed")}</p>
              <p className="text-xs text-primary/60">{t("common.endTrip")}</p>
            </div>
            <span className="text-xs uppercase tracking-wide text-accent">{ride.status === "completed" ? "✓" : ""}</span>
          </div>
        </div>
        <PrimaryButton
          onClick={() => {
            clearRide();
            navigate("/rider/create");
          }}
          className="self-start"
        >
          {t("common.endTrip")}
        </PrimaryButton>
      </div>
      <aside className="flex flex-col gap-4 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">{ride.status}</p>
      </aside>
    </section>
  );
};

export default TripLive;

