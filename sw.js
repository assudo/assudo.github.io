const CACHE_NAME = "asgo-online-store-v2";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/style.css",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/script.js",
  "./manifest.json",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/web.json",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/app.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).catch(() => caches.match("./index.html"))
      );
    })
  );
});
