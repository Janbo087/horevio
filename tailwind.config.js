/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        teal: { deep: "#0B3B3C", mid: "#14595A", soft: "#E3EEEC" },
        alabaster: "#FAF8F4",
        ink: "#0F172A",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      keyframes: { scan: { "0%": { top: "-10%" }, "100%": { top: "100%" } } },
      animation: { scan: "scan 1.4s ease-in-out infinite" },
      boxShadow: { card: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.08)" },
    },
  },
  plugins: [],
};
