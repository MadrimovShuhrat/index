/* =========================================================
   SERVICE WORKER — oflayn ishlash uchun.
   Sayt birinchi marta ochilganda barcha asosiy fayllarni
   (index.html, manifest, ikonka) va Firebase kutubxonalarini
   brauzer keshiga saqlaydi. Internet uzilganda ham sayt
   keshdan ochiladi, ma'lumotlar esa localStorage/Firestore
   oflayn keshi orqali ishlashda davom etadi.

   MUHIM: har safar index.html yoki boshqa fayllarni
   yangilaganingizda CACHE_VERSION raqamini o'zgartiring
   (masalan v1 -> v2), aks holda foydalanuvchilar eski
   keshlangan nusxani ko'rishda davom etadi.
   ========================================================= */
const CACHE_VERSION = "v3";
const CACHE_NAME = "tvb-boshqarma-" + CACHE_VERSION;

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./firebase-config.js"
];

// Firebase CDN skriptlari — birinchi onlayn ochilishda avtomatik keshlanadi
const RUNTIME_HOSTS = ["www.gstatic.com", "firestore.googleapis.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((n) => n !== CACHE_NAME)
          .map((n) => caches.delete(n))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // Firestore yozish so'rovlariga aralashmaymiz

  const url = new URL(req.url);

  // Firebase kutubxona fayllari uchun: kesh bo'lsa tez ko'rsatamiz,
  // fonda internet orqali yangilab qo'yamiz (stale-while-revalidate)
  if (RUNTIME_HOSTS.includes(url.host)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const fetchPromise = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || fetchPromise;
        })
      )
    );
    return;
  }

  // O'z saytimiz fayllari uchun: avval kesh, bo'lmasa tarmoq
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
            }
            return res;
          })
          .catch(() => caches.match("./index.html"));
      })
    );
  }
});
