import { Fragment, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Menu, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import DarkModeToggle from "./DarkModeToggle";
import { useTranslation } from "react-i18next";
import logoLight from "../assets/logo-light.svg";
import logoDark from "../assets/logo-dark.svg";
import { useThemePreference } from "../store/themeStore";
import clsx from "clsx";

const navLinks = [
  { to: "/rider/create", labelKey: "nav.createRide" },
  { to: "/rider/offers", labelKey: "nav.offers" },
  { to: "/rider/trip", labelKey: "nav.trip" },
  { to: "/driver/online", labelKey: "nav.driverOnline" },
  { to: "/driver/offer", labelKey: "nav.makeOffer" },
  { to: "/driver/trip", labelKey: "nav.driverTrip" },
  { to: "/driver/register/basic", labelKey: "nav.register" }
];

const LayoutWrapper = ({ children }: { children: ReactNode }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useThemePreference();

  const changeLanguage = (lng: string) => {
    void i18n.changeLanguage(lng);
    document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
  };

  return (
    <div className="min-h-screen bg-surface text-primary transition-colors">
      <header className="border-b border-white/10 bg-card/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src={theme === "dark" ? logoLight : logoDark}
              alt="inDrive.me"
              className="h-8 w-auto"
            />
          </div>
          <nav className="hidden flex-1 items-center justify-center gap-4 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    "rounded-full px-4 py-2 text-sm font-medium transition",
                    isActive
                      ? "bg-accent text-gray-900"
                      : "text-primary/70 hover:bg-white/10"
                  )
                }
              >
                {t(link.labelKey)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Menu as="div" className="relative inline-block text-left">
              <div>
                <Menu.Button className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-sm font-medium text-primary/80 hover:border-accent">
                  {t("nav.language")}
                  <ChevronDownIcon className="h-4 w-4" />
                </Menu.Button>
              </div>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 z-10 mt-2 w-36 origin-top-right rounded-xl border border-white/10 bg-card p-1 shadow-lg focus:outline-none">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        type="button"
                        onClick={() => changeLanguage("en")}
                        className={clsx(
                          "w-full rounded-lg px-3 py-2 text-left text-sm",
                          active ? "bg-white/10" : ""
                        )}
                      >
                        English
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        type="button"
                        onClick={() => changeLanguage("ar")}
                        className={clsx(
                          "w-full rounded-lg px-3 py-2 text-left text-sm",
                          active ? "bg-white/10" : ""
                        )}
                      >
                        العربية
                      </button>
                    )}
                  </Menu.Item>
                </Menu.Items>
              </Transition>
            </Menu>
            <DarkModeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-12 pt-8">
        {children}
      </main>
    </div>
  );
};

export default LayoutWrapper;

