// Horevio service worker: cache-first za statiku, network-first za navigaciju.
// Radi i pod "/" (Cloudflare Pages) i pod "/horevio/" (GitHub Pages).
const CACHE = "horevio-v6";
const BASE = new URL("./", self.location.href).pathname;
const SHELL = [BASE, BASE + "index.html", BASE + "icon.svg", BASE + "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    // Duboke rute na GitHub Pages vraćaju 404.html (= index.html), pa se koristi predmemorirana ljuska.
    e.respondWith(
      fetch(req)
        .then((res) => (res.ok ? res : caches.match(BASE + "index.html").then((hit) => hit || res)))
        .catch(() => caches.match(BASE + "index.html")),
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
