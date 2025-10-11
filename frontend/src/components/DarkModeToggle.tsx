import { MoonIcon, SunIcon } from "@heroicons/react/24/solid";
import { useThemePreference } from "../store/themeStore";

const DarkModeToggle = () => {
  const { theme, toggleTheme } = useThemePreference();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-card text-primary shadow-sm transition hover:border-accent"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  );
};

export default DarkModeToggle;
