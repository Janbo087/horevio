import { useEffect, useState } from "react";

/** Bazna putanja: "/" na Cloudflare Pages, "/horevio/" na GitHub Pages (VITE_BASE_PATH). */
export const BASE = import.meta.env.BASE_URL || "/";

/** Putanja aplikacije → putanja u pregledniku (s bazom). */
export function withBase(path: string): string {
  return BASE.replace(/\/$/, "") + (path.startsWith("/") ? path : "/" + path);
}

/** Putanja u pregledniku → putanja aplikacije (bez baze). */
export function stripBase(pathname: string): string {
  const b = BASE.replace(/\/$/, "");
  if (b && (pathname === b || pathname.startsWith(b + "/"))) return pathname.slice(b.length) || "/";
  return pathname;
}

export function navigate(to: string) {
  const [path, query] = to.split("?");
  const target = withBase(path) + (query ? "?" + query : "");
  if (location.pathname + location.search === target) return;
  history.pushState(null, "", target);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0 });
}

export function usePath() {
  const [path, setPath] = useState(() => stripBase(location.pathname));
  useEffect(() => {
    const h = () => setPath(stripBase(location.pathname));
    window.addEventListener("popstate", h);
    return () => window.removeEventListener("popstate", h);
  }, []);
  return path;
}
