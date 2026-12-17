/** @type {import('tailwindcss').Config} */
// Horevio · topli švicarsko-editorijalni sustav: lan, papir, tinta, botanička zelena.
const stone = { 50: "#F8F6F1", 100: "#EFECE4", 200: "#E6E1D6", 300: "#D4CDBF", 400: "#9C968A", 500: "#736D63", 600: "#5F5A52", 700: "#47433D", 800: "#2E2B27", 900: "#1F1D1A", 950: "#161513" };
const forest = { 50: "#EEF3EE", 100: "#DDE8DF", 200: "#BFD3C5", 300: "#93B49E", 400: "#5D8E6D", 500: "#246A47", 600: "#246A47", 700: "#1F5A3D", 800: "#1B4332", 900: "#133124", 950: "#0C2118" };
const ochre = { 50: "#F8F2E3", 100: "#F1E6C9", 200: "#E5D09E", 300: "#D3B066", 400: "#BC8C2C", 500: "#A16207", 600: "#A16207", 700: "#8A5306", 800: "#6D4205", 900: "#563404", 950: "#3A2302" };
const terra = { 50: "#F8EDEA", 100: "#F0DAD5", 200: "#E3B9B2", 300: "#D08F86", 400: "#B95E53", 500: "#9F2D25", 600: "#9F2D25", 700: "#86261F", 800: "#6D1F1A", 900: "#561914", 950: "#3A100D" };

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: stone, gray: stone, zinc: stone, neutral: stone, indigo: stone, sky: stone, blue: stone, violet: stone,
        emerald: forest, green: forest,
        amber: ochre, yellow: ochre, orange: ochre,
        rose: terra, red: terra,
        teal: { deep: "#1B4332", mid: "#133124", soft: "#EAF0EA" },
        canvas: "#F6F4EF",
        paper: "#FFFFFF",
        sand: "#EFECE4",
        side: "#F2EFE9",
        line: "#E6E1D6",
        alabaster: "#F6F4EF",
        ink: "#161513",
        stoneink: "#5F5A52",
        muted: "#8C867B",
        forest: "#1B4332",
        positive: "#246A47",
        ochre: "#A16207",
        terra: "#9F2D25",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        serif: ['"Newsreader"', "Georgia", "Cambria", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: { md: "5px", lg: "6px", xl: "8px", "2xl": "10px", "3xl": "12px" },
      boxShadow: {
        sm: "0 1px 0 rgba(22,21,19,0.03)",
        DEFAULT: "0 1px 2px rgba(22,21,19,0.05)",
        md: "0 2px 6px -2px rgba(22,21,19,0.08)",
        lg: "0 12px 32px -16px rgba(22,21,19,0.18)",
        xl: "0 18px 40px -20px rgba(22,21,19,0.22)",
        "2xl": "0 28px 60px -28px rgba(22,21,19,0.30)",
        card: "none",
      },
      letterSpacing: { display: "-0.02em" },
      keyframes: {
        scan: { "0%": { top: "-10%" }, "100%": { top: "100%" } },
        rise: { "0%": { opacity: "0", transform: "translateY(6px)" }, "100%": { opacity: "1", transform: "none" } },
      },
      animation: { scan: "scan 1.6s ease-in-out infinite", rise: "rise .45s cubic-bezier(.2,.7,.2,1) both" },
    },
  },
  plugins: [],
};
