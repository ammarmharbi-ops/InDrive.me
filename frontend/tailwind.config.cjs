/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#C1F21D",
        dark: "#111827",
        lightGray: "#f9fafb",
      },
    },
  },
  plugins: [],
};
