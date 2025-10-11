import { useState } from "react";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../components/PrimaryButton";
import { socket } from "../../lib/socket";
import { useDriverStore } from "../../store/driverStore";

const GoOnline = () => {
  const { t } = useTranslation();
  const { status, setStatus } = useDriverStore();
  const [loading, setLoading] = useState(false);

  const toggleOnline = async () => {
    try {
      setLoading(true);
      const nextStatus = status === "online" ? "offline" : "online";
      socket.emit("driver:online", { status: nextStatus });
      setStatus(nextStatus);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-primary">{t("driver.goOnlineTitle")}</h1>
          <p className="text-sm text-primary/70">{t("driver.toggleOnline")}</p>
        </header>
        <div className="flex items-center gap-4 rounded-2xl bg-white/5 p-6">
          <span className="text-3xl">{status === "online" ? "🟢" : "⚫️"}</span>
          <div className="flex flex-col">
            <span className="text-lg font-semibold text-primary">{t(`common.${status === "online" ? "online" : "offline"}`)}</span>
            <span className="text-xs text-primary/60">{new Date().toLocaleTimeString()}</span>
          </div>
        </div>
        <PrimaryButton loading={loading} onClick={toggleOnline} className="self-start">
          {t("driver.toggleOnline")}
        </PrimaryButton>
      </div>
      <aside className="rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <p className="text-sm text-primary/70">{status}</p>
      </aside>
    </section>
  );
};

export default GoOnline;

