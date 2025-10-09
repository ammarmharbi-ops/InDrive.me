import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../../App";
import { apiPost, HttpError } from "../../lib/api";
import {
  useAppStore,
  setDriverOffer,
  pushToast,
} from "../../store/app";

interface OfferPayload {
  ride_request_id: string;
  amount: number;
  message?: string;
}

export default function DriverMakeOffer(): JSX.Element {
  const { t } = useI18n();
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const inbox = useAppStore((state) => state.driver.inbox);
  const activeRideId = useAppStore((state) => state.driver.activeRideId);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ amount: "", message: "" });

  const ride = inbox.find((item) => item.id === activeRideId);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !ride) {
      pushToast("error", t("errors.selectRideFirst"));
      return;
    }

    if (!form.amount) {
      pushToast("error", t("errors.amountRequired"));
      return;
    }

    const payload: OfferPayload = {
      ride_request_id: ride.id,
      amount: Number(form.amount),
      message: form.message || undefined,
    };

    try {
      setLoading(true);
      const offer = await apiPost<{ id: string }>("/offers", payload, token);
      setDriverOffer(offer.id);
      pushToast("success", t("driver.offer.success"));
      navigate("/driver/trip");
    } catch (error) {
      const message = error instanceof HttpError ? error.message : t("common.error");
      pushToast("error", message);
    } finally {
      setLoading(false);
    }
  };

  if (!ride) {
    return (
      <section className="card">
        <div className="empty-state">
          <p>{t("driver.inbox.empty")}</p>
          <button type="button" className="btn btn--primary" onClick={() => navigate("/driver/inbox")}
          >
            {t("driver.inbox.cta")}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card">
      <h2 className="section-title">{t("driver.offer.title")}</h2>
      <div className="ride-meta">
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
      </div>
      <form className="form-grid" onSubmit={handleSubmit}>
        <input
          type="number"
          min="0"
          value={form.amount}
          onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
          placeholder={t("form.amount")}
        />
        <textarea
          value={form.message}
          onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
          placeholder={t("form.message")}
        />
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? t("common.loading") : t("form.sendOffer")}
        </button>
      </form>
    </section>
  );
}
