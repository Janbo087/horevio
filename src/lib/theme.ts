import { useCallback, useEffect, useState } from "react";

/** Tema sučelja: korisnikov izbor i stvarno primijenjena tema. */
export type ThemePref = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_KEY = "horevio-theme";
export const THEME_COLOR: Record<ResolvedTheme, string> = { light: "#F6F4EF", dark: "#12110F" };

interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void }

export function readPref(store: KV | null | undefined): ThemePref {
  try {
    const v = store?.getItem(THEME_KEY);
    return v === "light" || v === "dark" || v === "system" ? v : "system";
  } catch {
    return "system";
  }
}

export function writePref(store: KV | null | undefined, pref: ThemePref) {
  try {
    store?.setItem(THEME_KEY, pref);
  } catch {
    /* privatni način rada */
  }
}

export const resolveTheme = (pref: ThemePref, systemDark: boolean): ResolvedTheme => (pref === "system" ? (systemDark ? "dark" : "light") : pref);

/** Brzi prekidač (sunce/mjesec): uvijek prebacuje na suprotno od onoga što se trenutno vidi. */
export const toggledPref = (current: ResolvedTheme): ThemePref => (current === "dark" ? "light" : "dark");

export function applyTheme(theme: ResolvedTheme, doc: Document = document) {
  const el = doc.documentElement;
  el.classList.toggle("dark", theme === "dark");
  el.dataset.theme = theme;
  el.style.colorScheme = theme;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}

const systemDark = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches;
const storage = () => (typeof localStorage !== "undefined" ? localStorage : null);
const listeners = new Set<() => void>();

export function setThemePref(pref: ThemePref) {
  writePref(storage(), pref);
  applyTheme(resolveTheme(pref, systemDark()));
  listeners.forEach((l) => l());
}

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(() => readPref(storage()));
  const [sys, setSys] = useState(systemDark);
  useEffect(() => {
    const sync = () => setPref(readPref(storage()));
    listeners.add(sync);
    const mq = typeof matchMedia !== "undefined" ? matchMedia("(prefers-color-scheme: dark)") : null;
    const onSys = () => {
      setSys(mq?.matches ?? false);
      const p = readPref(storage());
      if (p === "system") applyTheme(resolveTheme(p, mq?.matches ?? false));
    };
    mq?.addEventListener("change", onSys);
    return () => {
      listeners.delete(sync);
      mq?.removeEventListener("change", onSys);
    };
  }, []);
  const resolved = resolveTheme(pref, sys);
  const set = useCallback((p: ThemePref) => setThemePref(p), []);
  const toggle = useCallback(() => setThemePref(toggledPref(resolved)), [resolved]);
  return { pref, resolved, set, toggle };
}
