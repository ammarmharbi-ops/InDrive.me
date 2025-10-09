import { FormEvent, useState } from "react";
import { useI18n } from "../../App";
import { ensureSocket } from "../../lib/socket";
import { useAppStore, setDriverOnline, pushToast } from "../../store/app";

const countries = [
  { id: "SA", name: "Saudi Arabia" },
  { id: "AE", name: "United Arab Emirates" },
  { id: "QA", name: "Qatar" },
  { id: "EG", name: "Egypt" },
];

export default function DriverGoOnline(): JSX.Element {
  const { t } = useI18n();
  const token = useAppStore((state) => state.token);
  const driver = useAppStore((state) => state.driver);
  const [form, setForm] = useState({
    country_id: driver.country_id ?? countries[0].id,
    lat: driver.lat?.toString() ?? "25.2854",
    lng: driver.lng?.toString() ?? "51.5310",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      pushToast("error", t("errors.tokenRequired"));
      return;
    }

    setLoading(true);
    const socket = ensureSocket(token);
    if (!socket) {
      pushToast("error", t("errors.socketUnavailable"));
      setLoading(false);
      return;
    }

    const payload = {
      country_id: form.country_id,
      lat: Number(form.lat),
      lng: Number(form.lng),
    };

    socket.emit("driver:online", payload, () => {
      setDriverOnline(payload);
      pushToast("success", t("driver.online.success"));
      setLoading(false);
    });
  };

  return (
    <section className="card">
      <h2 className="section-title">{t("driver.online.title")}</h2>
      <p className="section-subtitle">{t("driver.online.help")}</p>
      <form className="form-grid" onSubmit={handleSubmit}>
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
            value={form.lat}
            onChange={(event) => setForm((prev) => ({ ...prev, lat: event.target.value }))}
            placeholder="Latitude"
          />
          <input
            value={form.lng}
            onChange={(event) => setForm((prev) => ({ ...prev, lng: event.target.value }))}
            placeholder="Longitude"
          />
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? t("common.loading") : t("driver.online.cta")}
        </button>
      </form>
    </section>
  );
}
