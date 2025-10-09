import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost, HttpError } from "../../lib/api";
import {
  useAppStore,
  setRiderRide,
  setRiderOffers,
  resetRiderFlow,
  pushToast,
} from "../../store/app";
import { useI18n } from "../../App";

interface RideRequestPayload {
  pickup_lat: number;
  pickup_lng: number;
  dropoff_lat: number;
  dropoff_lng: number;
  from_text: string;
  to_text: string;
  proposed_price: number;
  estimated_minutes: number;
  country_id: string;
  expires_at: string;
  notes?: string;
}

const countries = [
  { id: "SA", name: "Saudi Arabia" },
  { id: "AE", name: "United Arab Emirates" },
  { id: "QA", name: "Qatar" },
  { id: "EG", name: "Egypt" },
];

export default function RiderCreateRide(): JSX.Element {
  const { t } = useI18n();
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const existingRide = useAppStore((state) => state.rider.ride);

  const defaultExpiresAt = useMemo(() => {
    const expires = new Date(Date.now() + 15 * 60 * 1000);
    return expires.toISOString().slice(0, 16);
  }, []);

  const [form, setForm] = useState({
    from_text: existingRide?.from_text ?? "",
    to_text: existingRide?.to_text ?? "",
    proposed_price: existingRide?.proposed_price?.toString() ?? "",
    estimated_minutes: existingRide?.estimated_minutes?.toString() ?? "",
    notes: existingRide?.notes ?? "",
    country_id: existingRide?.country_id ?? countries[0].id,
    expires_at: existingRide?.expires_at?.slice(0, 16) ?? defaultExpiresAt,
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      pushToast("error", t("errors.tokenRequired"));
      return;
    }

    if (!form.from_text || !form.to_text || !form.proposed_price || !form.estimated_minutes) {
      pushToast("error", t("errors.fieldsRequired"));
      return;
    }

    const payload: RideRequestPayload = {
      pickup_lat: 0,
      pickup_lng: 0,
      dropoff_lat: 0,
      dropoff_lng: 0,
      from_text: form.from_text,
      to_text: form.to_text,
      proposed_price: Number(form.proposed_price),
      estimated_minutes: Number(form.estimated_minutes),
      country_id: form.country_id,
      expires_at: new Date(form.expires_at).toISOString(),
      notes: form.notes || undefined,
    };

    try {
      setLoading(true);
      const ride = await apiPost<RideRequestPayload & { id: string }>("/rides", payload, token);
      setRiderRide({ ...ride });
      setRiderOffers([]);
      pushToast("success", t("rider.create.success"));
      navigate("/rider/offers");
    } catch (error) {
      const message = error instanceof HttpError ? error.message : t("common.error");
      pushToast("error", message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    resetRiderFlow();
    setForm({
      from_text: "",
      to_text: "",
      proposed_price: "",
      estimated_minutes: "",
      notes: "",
      country_id: countries[0].id,
      expires_at: defaultExpiresAt,
    });
  };

  return (
    <section className="card">
      <h2 className="section-title">{t("rider.create.title")}</h2>
      <p className="section-subtitle">{t("rider.create.help")}</p>
      <form className="form-grid" onSubmit={handleSubmit}>
        <input
          value={form.from_text}
          onChange={(event) => setForm((prev) => ({ ...prev, from_text: event.target.value }))}
          placeholder={t("form.pickup")}
        />
        <input
          value={form.to_text}
          onChange={(event) => setForm((prev) => ({ ...prev, to_text: event.target.value }))}
          placeholder={t("form.dropoff")}
        />
        <div className="form-inline">
          <input
            type="number"
            min="0"
            value={form.proposed_price}
            onChange={(event) => setForm((prev) => ({ ...prev, proposed_price: event.target.value }))}
            placeholder={t("form.price")}
          />
          <input
            type="number"
            min="0"
            value={form.estimated_minutes}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, estimated_minutes: event.target.value }))
            }
            placeholder={t("form.eta")}
          />
        </div>
        <textarea
          value={form.notes}
          onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
          placeholder={t("form.notes")}
        />
        <div className="form-inline">
          <select
            value={form.country_id}
            onChange={(event) => setForm((prev) => ({ ...prev, country_id: event.target.value }))}
          >
            {countries.map((country) => (
              <option key={country.id} value={country.id}>
                {country.name}
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            value={form.expires_at}
            onChange={(event) => setForm((prev) => ({ ...prev, expires_at: event.target.value }))}
          />
        </div>
        <div className="form-inline">
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? t("common.loading") : t("rider.create.cta")}
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleReset}>
            {t("form.reset")}
          </button>
        </div>
      </form>
    </section>
  );
}
