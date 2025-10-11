import PrimaryButton from "../../components/PrimaryButton";
import ProgressBar from "../../components/ProgressBar";
import { useDriverStore } from "../../store/driverStore";
import { useTranslation } from "react-i18next";

const stepProgress: Record<string, number> = {
  navigate: 25,
  pickup: 50,
  dropoff: 75,
  completed: 100
};

const DriverTripLive = () => {
  const { t } = useTranslation();
  const { currentTripStep, advanceStep } = useDriverStore();
  const progress = stepProgress[currentTripStep];

  const stepTitle: Record<string, string> = {
    navigate: t("driver.navigatePickup"),
    pickup: t("driver.confirmPickup"),
    dropoff: t("driver.dropoff"),
    completed: t("driver.arrived")
  };

  return (
    <section className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.tripLiveTitle")}</h1>
          <p className="text-sm text-primary/70">{t("common.activeTrip")}</p>
        </header>
        <ProgressBar value={progress} />
        <div className="space-y-4 text-sm text-primary/80">
          {(Object.keys(stepProgress) as Array<keyof typeof stepProgress>).map((step) => (
            <div key={step} className="flex items-center justify-between rounded-2xl bg-white/5 p-4">
              <div>
                <p className="font-medium">{stepTitle[step]}</p>
                <p className="text-xs text-primary/60">
                  {step === "completed" ? t("common.endTrip") : t("common.activeTrip")}
                </p>
              </div>
              <span className="text-xs uppercase tracking-wide text-accent">
                {currentTripStep === step ? "●" : stepProgress[step] < progress ? "✓" : ""}
              </span>
            </div>
          ))}
        </div>
        {currentTripStep !== "completed" && (
          <PrimaryButton onClick={advanceStep} className="self-start">
            {currentTripStep === "dropoff" ? t("driver.arrived") : t("common.start")}
          </PrimaryButton>
        )}
      </div>
      <aside className="flex flex-col gap-4 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">{stepTitle[currentTripStep]}</p>
      </aside>
    </section>
  );
};

export default DriverTripLive;

