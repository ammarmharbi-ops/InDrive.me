import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../../components/PrimaryButton";
import UploadCard from "../../../components/UploadCard";
import { useDriverRegistrationStore } from "../../../store/registrationStore";

const CarRegistration = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { update } = useDriverRegistrationStore();

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.registration.carTitle")}</h1>
          <p className="text-sm text-primary/70">{t("driver.registration.uploadCar")}</p>
        </header>
        <UploadCard
          title={t("driver.registration.uploadCar") ?? ""}
          description="PDF, JPG"
          onUpload={(file) => update({ carDocs: file })}
        />
        <div className="flex items-center gap-3">
          <PrimaryButton onClick={() => navigate("/driver/register/id")} className="bg-white/10 text-primary hover:bg-white/20">
            {t("driver.registration.previousStep")}
          </PrimaryButton>
          <PrimaryButton onClick={() => navigate("/driver/register/review")}>{t("driver.registration.nextStep")}</PrimaryButton>
        </div>
      </div>
      <aside className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">3 / 4</p>
      </aside>
    </section>
  );
};

export default CarRegistration;

