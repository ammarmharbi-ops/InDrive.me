import { create } from "zustand";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  initializeTheme: () => void;
  toggleTheme: () => void;
}

const getPreferredTheme = (): Theme => {
  if (typeof window === "undefined") {
    return "dark";
  }
  const saved = window.localStorage.getItem("theme") as Theme | null;
  if (saved) {
    return saved;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const applyThemeClass = (theme: Theme) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
};

export const useThemePreference = create<ThemeState>((set, get) => ({
  theme: "dark",
  initializeTheme: () => {
    const nextTheme = getPreferredTheme();
    applyThemeClass(nextTheme);
    set({ theme: nextTheme });
  },
  toggleTheme: () => {
    const nextTheme = get().theme === "dark" ? "light" : "dark";
    applyThemeClass(nextTheme);
    window.localStorage.setItem("theme", nextTheme);
    set({ theme: nextTheme });
  }
}));
