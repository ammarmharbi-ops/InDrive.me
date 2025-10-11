import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../../components/PrimaryButton";
import { socket } from "../../lib/socket";
import { useRideStore } from "../../store/rideStore";

const OffersBoard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { ride, offers, addOffer, acceptOffer } = useRideStore();

  useEffect(() => {
    const handler = (offer: { id: string; driverName: string; amount: number; message?: string; eta?: string }) => {
      addOffer(offer);
    };
    socket.on("offer:new", handler);
    return () => {
      socket.off("offer:new", handler);
    };
  }, [addOffer]);

  useEffect(() => {
    if (!ride) {
      navigate("/rider/create", { replace: true });
    }
  }, [ride, navigate]);

  if (!ride) {
    return null;
  }

  return (
    <section className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-4 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-primary">{t("rider.offersTitle")}</h1>
            <p className="text-sm text-primary/70">
              {ride.pickup} → {ride.dropoff}
            </p>
          </div>
        </header>
        <div className="flex flex-col gap-4">
          {offers.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-primary/70">
              {t("rider.noOffers")}
            </div>
          )}
          {offers.map((offer) => (
            <div key={offer.id} className="flex items-center justify-between rounded-2xl bg-white/5 p-5">
              <div className="flex flex-col gap-1">
                <span className="text-lg font-semibold text-primary">{offer.driverName}</span>
                <span className="text-sm text-primary/70">{offer.message}</span>
                {offer.eta && <span className="text-xs text-primary/50">ETA {offer.eta}</span>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-semibold text-accent">${offer.amount}</span>
                <PrimaryButton
                  className="px-4 py-2 text-xs"
                  onClick={() => {
                    acceptOffer(offer.id);
                    navigate("/rider/trip");
                  }}
                >
                  {t("rider.accept")}
                </PrimaryButton>
              </div>
            </div>
          ))}
        </div>
      </div>
      <aside className="flex flex-col gap-4 rounded-3xl bg-card p-8 shadow-lg shadow-black/20">
        <h2 className="text-lg font-semibold text-primary">{t("common.status")}</h2>
        <ul className="space-y-3 text-sm text-primary/70">
          <li className="flex items-center justify-between">
            <span>{t("common.waitingForOffers")}</span>
            <span className="text-xs text-accent">{offers.length}</span>
          </li>
          <li>{t("common.offerAccepted")}</li>
          <li>{t("common.activeTrip")}</li>
        </ul>
      </aside>
    </section>
  );
};

export default OffersBoard;

