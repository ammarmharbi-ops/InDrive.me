import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../components/PrimaryButton";
import { createOffer, OfferPayload } from "../../lib/api";

const MakeOffer = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<OfferPayload>({
    defaultValues: { rideId: "", amount: 0, message: "" }
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      setLoading(true);
      await createOffer(values);
      reset();
    } catch (error) {
      console.error("Failed to create offer", error);
    } finally {
      setLoading(false);
    }
  });

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.makeOfferTitle")}</h1>
          <p className="text-sm text-primary/70">{t("driver.sendOffer")}</p>
        </header>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">Ride ID</span>
            <input
              {...register("rideId", { required: true })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder="RID-123"
            />
            {errors.rideId && <span className="text-xs text-red-400">Required</span>}
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("driver.amountPlaceholder")}</span>
            <input
              type="number"
              min={1}
              step={1}
              {...register("amount", { required: true, min: 1 })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder="50"
            />
            {errors.amount && <span className="text-xs text-red-400">Required</span>}
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("driver.notePlaceholder")}</span>
            <textarea
              rows={3}
              {...register("message")}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder={t("driver.notePlaceholder") ?? ""}
            />
          </label>
          <PrimaryButton loading={loading} type="submit" className="self-start">
            {t("driver.sendOffer")}
          </PrimaryButton>
        </form>
      </div>
      <aside className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">{loading ? t("common.save") : t("common.online")}</p>
      </aside>
    </section>
  );
};

export default MakeOffer;

