import { Moon, Sun } from "lucide-react";
import { useTheme } from "../lib/theme";

/** Mali prekidač sunce/mjesec. Puni izbor (Svijetli / Tamni / Sustav) je u Postavkama. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  const dark = resolved === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-md text-stoneink transition-colors hover:bg-sand hover:text-ink ${className}`}
      aria-label={dark ? "Uključi svijetlu temu" : "Uključi tamnu temu"}
      title={dark ? "Svijetla tema" : "Tamna tema"}
      data-theme-toggle
    >
      {dark ? <Sun size={17} strokeWidth={1.5} /> : <Moon size={17} strokeWidth={1.5} />}
    </button>
  );
}
