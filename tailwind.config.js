/** @type {import('tailwindcss').Config} */
// Horevio · topli švicarsko-editorijalni sustav. Boje su CSS varijable (src/index.css), pa ista klasa radi u svijetloj i tamnoj temi.
const v = (n) => `rgb(var(--c-${n}) / <alpha-value>)`;
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const scale = (k) => Object.fromEntries(steps.map((s) => [s, v(`${k}-${s}`)]));
const stone = scale("stone");
const forestScale = scale("forest");
const ochreScale = scale("ochre");
const terraScale = scale("terra");

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: stone, gray: stone, zinc: stone, neutral: stone, indigo: stone, sky: stone, blue: stone, violet: stone,
        emerald: forestScale, green: forestScale,
        amber: ochreScale, yellow: ochreScale, orange: ochreScale,
        rose: terraScale, red: terraScale,
        white: v("white"),
        teal: { deep: v("forest"), mid: v("teal-mid"), soft: v("teal-soft") },
        canvas: v("canvas"), paper: v("paper"), sand: v("sand"), side: v("side"), sidehover: v("sidehover"), tint: v("tint"), band: v("band"),
        line: v("line"), alabaster: v("canvas"), ink: v("ink"), stoneink: v("stoneink"), muted: v("muted"), positive: v("positive"),
        forest: { ...forestScale, DEFAULT: v("forest") },
        ochre: { ...ochreScale, DEFAULT: v("ochre") },
        terra: { ...terraScale, DEFAULT: v("terra") },
        bar: { ok: v("bar-ok"), warn: v("bar-warn"), bad: v("bar-bad") },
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
