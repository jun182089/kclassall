const CACHE = "kclassall-v79";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./data-meta.js", "./data-1.js", "./data-2.js", "./data-3.js", "./data-4.js", "./data-5.js", "./data-6.js", "./data-7.js", "./data-8.js", "./data-9.js", "./data-10.js", "./data-11.js", "./data-12.js", "./data-13.js", "./data-14.js", "./data-15.js", "./data-16.js", "./data-17.js", "./data-18.js", "./data-19.js", "./data-20.js", "./data-21.js", "./class-ads.js", "./affiliate-flag.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  let url;
  try { url = new URL(e.request.url); } catch (err) { return; }

  // External CDN (Leaflet) and OpenStreetMap tiles: let the browser fetch them directly.
  if (url.origin !== self.location.origin) return;

  // Page navigations: network first, cached page when offline.
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(e.request).then((m) => m || caches.match("./index.html")))
    );
    return;
  }

  // v34: class-ads.js (detail-page banner config) is network-first, so editing that one file
  // alone reaches every page without bumping CACHE. Falls back to the cached copy offline.
  if (url.pathname === "/class-ads.js") {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" })
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Same-origin static assets: cache first, then network (and update cache).
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
