import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../../components/PrimaryButton";
import UploadCard from "../../../components/UploadCard";
import { useDriverRegistrationStore } from "../../../store/registrationStore";

const IDCard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, update } = useDriverRegistrationStore();

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.registration.idTitle")}</h1>
          <p className="text-sm text-primary/70">{t("driver.registration.uploadId")}</p>
        </header>
        <div className="grid gap-4">
          <UploadCard
            title={t("driver.registration.uploadId") ?? ""}
            description={t("driver.registration.uploadLicense") ?? ""}
            onUpload={(file) => update({ idCard: file })}
          />
          <UploadCard
            title={t("driver.registration.uploadLicense") ?? ""}
            description="JPEG, PNG"
            onUpload={(file) => update({ drivingLicense: file })}
          />
        </div>
        <div className="flex items-center gap-3">
          <PrimaryButton onClick={() => navigate("/driver/register/basic")} className="bg-white/10 text-primary hover:bg-white/20">
            {t("driver.registration.previousStep")}
          </PrimaryButton>
          <PrimaryButton onClick={() => navigate("/driver/register/car")}>{t("driver.registration.nextStep")}</PrimaryButton>
        </div>
      </div>
      <aside className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">2 / 4</p>
        <p className="mt-4 text-xs text-primary/60">
          {data.idCard ? data.idCard.name : t("driver.registration.uploadId")}
        </p>
      </aside>
    </section>
  );
};

export default IDCard;

