const CACHE = "globe-homestead-v0.3.0";
const ASSETS = ["./", "./index.html", "./styles.css", "./app.js", "./manifest.webmanifest", "./icon.svg"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => (key.startsWith("globe-homestead-") && key !== CACHE) || key.startsWith("audio-city-life-")).map((key) => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {}
  const title = typeof payload.title === "string" && payload.title.trim() ? payload.title : "Globe & Homestead";
  const body = typeof payload.body === "string" ? payload.body : "You have a new game update.";
  const target = typeof payload.target === "string" && /^#[a-z0-9-]+$/i.test(payload.target) ? payload.target : "#game";
  const notificationId = typeof payload.notificationId === "string" ? payload.notificationId : "";
  const options = {
    body,
    icon: "./icon.svg",
    badge: "./icon.svg",
    tag: notificationId || "globe-homestead-update",
    renotify: Boolean(notificationId),
    data: { target, notificationId },
    timestamp: Date.now()
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data && typeof event.notification.data.target === "string"
    && /^#[a-z0-9-]+$/i.test(event.notification.data.target)
    ? event.notification.data.target : "#game";
  const destination = new URL("./" + target, self.location.href).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(destination);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(destination);
  })());
});
