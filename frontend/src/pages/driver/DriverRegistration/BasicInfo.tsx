import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../../components/PrimaryButton";
import { useDriverRegistrationStore } from "../../../store/registrationStore";

interface BasicInfoForm {
  name: string;
  phone: string;
  city: string;
}

const BasicInfo = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, update } = useDriverRegistrationStore();
  const { register, handleSubmit } = useForm<BasicInfoForm>({
    defaultValues: {
      name: data.name,
      phone: data.phone,
      city: data.city
    }
  });

  const onSubmit = handleSubmit((values) => {
    update(values);
    navigate("/driver/register/id");
  });

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.registration.basicTitle")}</h1>
          <p className="text-sm text-primary/70">{t("driver.registration.nextStep")}</p>
        </header>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("driver.registration.name")}</span>
            <input
              {...register("name", { required: true })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("driver.registration.phone")}</span>
            <input
              {...register("phone", { required: true })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("driver.registration.city")}</span>
            <input
              {...register("city", { required: true })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
            />
          </label>
          <PrimaryButton type="submit" className="self-start">
            {t("driver.registration.nextStep")}
          </PrimaryButton>
        </form>
      </div>
      <aside className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">1 / 4</p>
      </aside>
    </section>
  );
};

export default BasicInfo;

