import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: "var(--color-surface)",
        card: "var(--color-card)",
        primary: "var(--color-text)",
        accent: "#C1F21D"
      },
      fontFamily: {
        sans: ["Inter", "Tajawal", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
} satisfies Config;

