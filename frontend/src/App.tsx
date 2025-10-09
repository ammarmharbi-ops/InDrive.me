import { useEffect, useMemo, useState, useCallback, createContext, useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  useAppStore,
  setRole,
  setToken,
  setLanguage,
  pushToast,
  dismissToast,
  UserRole,
  Language,
} from "./store/app";
import { ensureSocket } from "./lib/socket";
import en from "./i18n/en.json";
import ar from "./i18n/ar.json";
import RiderCreateRide from "./pages/rider/CreateRide.tsx";
import RiderOffersBoard from "./pages/rider/OffersBoard.tsx";
import RiderTripLive from "./pages/rider/TripLive.tsx";
import DriverGoOnline from "./pages/driver/GoOnline.tsx";
import DriverInbox from "./pages/driver/Inbox.tsx";
import DriverMakeOffer from "./pages/driver/MakeOffer.tsx";
import DriverTripLive from "./pages/driver/TripLive.tsx";
import "./index.css";

const translations: Record<Language, Record<string, string>> = {
  en,
  ar,
};

interface I18nContextValue {
  language: Language;
  direction: "ltr" | "rtl";
  t: (key: string) => string;
  switchLanguage: () => void;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return value;
}

function resolveTranslation(dictionary: Record<string, string>, key: string): string {
  return dictionary[key] ?? key;
}

function I18nProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const language = useAppStore((state) => state.language);
  const switchLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ar" : "en");
  }, [language]);

  const value = useMemo<I18nContextValue>(() => {
    const direction = language === "ar" ? "rtl" : "ltr";
    const dictionary = translations[language];
    return {
      language,
      direction,
      switchLanguage,
      t: (key: string) => resolveTranslation(dictionary, key),
    };
  }, [language, switchLanguage]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = value.direction;
  }, [language, value.direction]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function ConnectionBadge(): JSX.Element | null {
  const token = useAppStore((state) => state.token);
  const { t } = useI18n();
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");

  useEffect(() => {
    if (!token) {
      setStatus("disconnected");
      ensureSocket(null);
      return;
    }

    setStatus("connecting");
    const socket = ensureSocket(token);
    if (!socket) {
      return;
    }

    const handleConnect = () => setStatus("connected");
    const handleDisconnect = () => setStatus("disconnected");
    const handleError = (error: Error) => {
      setStatus("disconnected");
      pushToast("error", error.message || "Socket error");
    };

    if (socket.connected) {
      setStatus("connected");
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleError);
    };
  }, [token]);

  if (!token) {
    return null;
  }

  const labelKey =
    status === "connected"
      ? "app.connectionStatus.connected"
      : status === "connecting"
      ? "app.connectionStatus.connecting"
      : "app.connectionStatus.disconnected";

  return <span className={`connection connection--${status}`}>{t(labelKey)}</span>;
}

function TokenManager(): JSX.Element {
  const { t } = useI18n();
  const token = useAppStore((state) => state.token);
  const [value, setValue] = useState(token ?? "");

  useEffect(() => {
    setValue(token ?? "");
  }, [token]);

  const handleSave = () => {
    const trimmed = value.trim();
    setToken(trimmed || null);
    if (trimmed) {
      pushToast("success", t("app.tokenSaved"));
    } else {
      pushToast("info", t("app.tokenCleared"));
    }
  };

  const handleClear = () => {
    setValue("");
    setToken(null);
    pushToast("info", t("app.tokenCleared"));
  };

  return (
    <div className="token-manager">
      <label className="token-manager__label">{t("app.tokenLabel")}</label>
      <div className="token-manager__controls">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={t("app.tokenPlaceholder")}
        />
        <button type="button" onClick={handleSave} className="btn btn--primary">
          {t("app.saveToken")}
        </button>
        <button type="button" onClick={handleClear} className="btn btn--ghost">
          {t("app.removeToken")}
        </button>
      </div>
    </div>
  );
}

function ToastContainer(): JSX.Element {
  const toasts = useAppStore((state) => state.toasts);

  if (!toasts.length) {
    return <></>;
  }

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <span>{toast.message}</span>
          <button type="button" onClick={() => dismissToast(toast.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

function RoleSelection(): JSX.Element {
  const { t } = useI18n();

  return (
    <div className="role-selection">
      <div className="role-selection__card">
        <img
          src="https://indriveapp.odoo.com/web/image/website/1/logo/inDrive.me?unique=aae9d25"
          alt="inDrive.me"
        />
        <h1>{t("app.title")}</h1>
        <p>{t("app.subtitle")}</p>
        <div className="role-selection__actions">
          <button type="button" className="btn btn--primary" onClick={() => setRole("rider")}> 
            {t("role.rider")}
          </button>
          <button type="button" className="btn btn--primary" onClick={() => setRole("driver")}>
            {t("role.driver")}
          </button>
        </div>
      </div>
    </div>
  );
}

function NavigationTabs({ role }: { role: UserRole }): JSX.Element {
  const { t } = useI18n();
  const location = useLocation();

  const tabs = role === "rider"
    ? [
        { to: "/rider/create", label: t("nav.createRide") },
        { to: "/rider/offers", label: t("nav.offers") },
        { to: "/rider/trip", label: t("nav.trip") },
      ]
    : [
        { to: "/driver/online", label: t("nav.goOnline") },
        { to: "/driver/inbox", label: t("nav.inbox") },
        { to: "/driver/make-offer", label: t("nav.makeOffer") },
        { to: "/driver/trip", label: t("nav.trip") },
      ];

  return (
    <div className="nav-tabs">
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={({ isActive }) => (isActive ? "tab tab--active" : "tab")}>
          <span>{tab.label}</span>
          {location.pathname === tab.to && <span className="tab__indicator" />}
        </NavLink>
      ))}
    </div>
  );
}

function LanguageSwitch(): JSX.Element {
  const { switchLanguage, language, t } = useI18n();
  return (
    <button type="button" className="btn btn--ghost" onClick={switchLanguage}>
      {t("app.language")}
    </button>
  );
}

function AppContent(): JSX.Element {
  const role = useAppStore((state) => state.role);

  if (!role) {
    return <RoleSelection />;
  }

  return (
    <div className="layout">
      <header className="layout__header">
        <div className="layout__brand">
          <img
            src="https://indriveapp.odoo.com/web/image/website/1/logo/inDrive.me?unique=aae9d25"
            alt="logo"
          />
          <span>inDrive.me</span>
        </div>
        <NavigationTabs role={role} />
        <div className="layout__utilities">
          <ConnectionBadge />
          <LanguageSwitch />
          <button type="button" className="btn btn--danger" onClick={() => setRole(null)}>
            ×
          </button>
        </div>
      </header>
      <main className="layout__main">
        <Routes>
          {role === "rider" ? (
            <>
              <Route path="/" element={<Navigate to="/rider/create" />} />
              <Route path="/rider/create" element={<RiderCreateRide />} />
              <Route path="/rider/offers" element={<RiderOffersBoard />} />
              <Route path="/rider/trip" element={<RiderTripLive />} />
            </>
          ) : (
            <>
              <Route path="/" element={<Navigate to="/driver/online" />} />
              <Route path="/driver/online" element={<DriverGoOnline />} />
              <Route path="/driver/inbox" element={<DriverInbox />} />
              <Route path="/driver/make-offer" element={<DriverMakeOffer />} />
              <Route path="/driver/trip" element={<DriverTripLive />} />
            </>
          )}
        </Routes>
      </main>
      <aside className="layout__sidebar">
        <TokenManager />
      </aside>
      <ToastContainer />
    </div>
  );
}

export default function App(): JSX.Element {
  return (
    <I18nProvider>
      <Router>
        <AppContent />
      </Router>
    </I18nProvider>
  );
}
