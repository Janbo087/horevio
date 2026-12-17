// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { THEME_COLOR, THEME_KEY, applyTheme, readPref, resolveTheme, toggledPref, writePref } from "./theme";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }; };

describe("tema", () => {
  it("zadano prati sustav, a nepoznata vrijednost se ignorira", () => {
    const s = mem();
    expect(readPref(s)).toBe("system");
    s.setItem(THEME_KEY, "ljubičasta");
    expect(readPref(s)).toBe("system");
  });
  it("sprema i čita izbor pod ključem horevio-theme", () => {
    const s = mem();
    writePref(s, "dark");
    expect(s.m.get("horevio-theme")).toBe("dark");
    expect(readPref(s)).toBe("dark");
  });
  it("razrješava sustav i brzi prekidač", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(toggledPref("dark")).toBe("light");
    expect(toggledPref("light")).toBe("dark");
  });
  it("primjenjuje klasu, data-theme i theme-color", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#F6F4EF">';
    applyTheme("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe(THEME_COLOR.dark);
    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#F6F4EF");
  });
});
