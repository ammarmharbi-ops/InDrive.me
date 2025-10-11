import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../components/PrimaryButton";
import { createRide, RidePayload } from "../../lib/api";
import { useRideStore } from "../../store/rideStore";

const CreateRide = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setRide } = useRideStore();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RidePayload>({
    defaultValues: {
      pickup: "",
      dropoff: "",
      note: "",
      price: 0
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      setLoading(true);
      const response = await createRide(values);
      const rideData = response.data?.data || {
        id: crypto.randomUUID(),
        status: "pending"
      };
      setRide({
        id: rideData.id,
        pickup: values.pickup,
        dropoff: values.dropoff,
        note: values.note,
        price: values.price,
        status: rideData.status ?? "pending"
      });
      navigate("/rider/offers");
    } catch (error) {
      console.error("Failed to create ride", error);
    } finally {
      setLoading(false);
    }
  });

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="mb-6 flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-primary">{t("rider.createTitle")}</h1>
          <p className="text-sm text-primary/70">{t("common.waitingForOffers")}</p>
        </header>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("rider.pickupPlaceholder")}</span>
            <input
              {...register("pickup", { required: true })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder={t("rider.pickupPlaceholder") ?? ""}
            />
            {errors.pickup && <span className="text-xs text-red-400">Required</span>}
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("rider.dropoffPlaceholder")}</span>
            <input
              {...register("dropoff", { required: true })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder={t("rider.dropoffPlaceholder") ?? ""}
            />
            {errors.dropoff && <span className="text-xs text-red-400">Required</span>}
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("rider.notePlaceholder")}</span>
            <textarea
              {...register("note")}
              rows={3}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder={t("rider.notePlaceholder") ?? ""}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-primary/80">{t("rider.pricePlaceholder")}</span>
            <input
              type="number"
              min={1}
              step={1}
              {...register("price", { required: true, min: 1 })}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none"
              placeholder={t("rider.pricePlaceholder") ?? ""}
            />
            {errors.price && <span className="text-xs text-red-400">Required</span>}
          </label>
          <PrimaryButton loading={loading} type="submit" className="mt-2 self-start">
            {t("rider.requestRide")}
          </PrimaryButton>
        </form>
      </div>
      <div className="flex flex-col gap-4 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <div className="flex flex-col gap-3 text-sm text-primary/70">
          <span>• {t("common.waitingForOffers")}</span>
          <span>• {t("driver.navigatePickup")}</span>
          <span>• {t("driver.dropoff")}</span>
        </div>
      </div>
    </section>
  );
};

export default CreateRide;

