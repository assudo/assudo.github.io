// Change MAIN_APP_VERSION whenever you update the main app so all users fetch fresh assets
const MAIN_APP_VERSION = "v1.0.0";
const CACHE_NAME = `asgo-main-app-${MAIN_APP_VERSION}`;

const MAIN_APP_FILES = [
  "/",
  "/index.html",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/style.css",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/app.js",
  "/manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(MAIN_APP_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("asgo-main-app-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Always fetch fresh web.json and never intercept external/separate pages
  if (url.pathname === "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/web.json" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
