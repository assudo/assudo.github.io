// Jab bhi aapko sabhi users ke phone mein naya update bhejna ho, bas is version number ko badal dein
const MAIN_APP_VERSION = "v2.0.0";
const CACHE_NAME = `asgo-strict-cache-${MAIN_APP_VERSION}`;

// Main files jo pehli baar mein save ho jayengi
const CORE_ASSETS = [
  "/",
  "/index.html",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/style.css",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/script.js",
  "/manifest.json",
  "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/web.json",
  "/icon-192.png",
  "/icon-512.png"
];

// 1. Install: Naya version aate hi saari files download karke cache mein save karega
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// 2. Activate: Purane version ka saara cache delete karega
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("asgo-strict-cache-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. Fetch: Strict Cache-First (Server par request tabhi jayegi jab file cache mein na ho)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Bahari ads (Adsterra) ya dusri websites ke links ko cache nahi karna hai
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Agar phone mein purana data save hai, toh wahi dikhao (Server par mat jao)
      if (cachedResponse) {
        return cachedResponse;
      }

      // Agar koi nayi image/file pehli baar khuli hai, toh network se laakar save kar lo
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      });
    })
  );
});
