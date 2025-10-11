import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../../components/PrimaryButton";
import { useDriverRegistrationStore } from "../../../store/registrationStore";

const ReviewSubmit = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, reset } = useDriverRegistrationStore();

  const handleSubmit = () => {
    console.info("Registration submitted", data);
    reset();
    navigate("/driver/online");
  };

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.registration.reviewTitle")}</h1>
          <p className="text-sm text-primary/70">{t("driver.registration.confirmation")}</p>
        </header>
        <div className="space-y-4 text-sm text-primary/80">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="font-medium">{data.name}</p>
            <p>{data.phone}</p>
            <p>{data.city}</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-4">
            <p>{data.idCard ? data.idCard.name : t("driver.registration.uploadId")}</p>
            <p>{data.drivingLicense ? data.drivingLicense.name : t("driver.registration.uploadLicense")}</p>
            <p>{data.carDocs ? data.carDocs.name : t("driver.registration.uploadCar")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <PrimaryButton onClick={() => navigate("/driver/register/car")} className="bg-white/10 text-primary hover:bg-white/20">
            {t("driver.registration.previousStep")}
          </PrimaryButton>
          <PrimaryButton onClick={handleSubmit}>{t("driver.registration.submit")}</PrimaryButton>
        </div>
      </div>
      <aside className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">4 / 4</p>
      </aside>
    </section>
  );
};

export default ReviewSubmit;

