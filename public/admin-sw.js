// Stickstore admin app: shows order notifications. It saves no pages on the phone, so customer
// details are never left behind on the device.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data.json();
  } catch {
    // Still show something: phones block apps that receive a push silently.
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "New order", {
      body: data.body || "Open the app to see it.",
      icon: "/admin-app/icon-192.png",
      badge: "/admin-app/badge-96.png",
      tag: data.tag,
      vibrate: [200, 100, 200],
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Only ever open the admin panel.
  const wanted = new URL(event.notification.data?.url || "/admin/orders", self.location.origin);
  const url = wanted.origin === self.location.origin && wanted.pathname.startsWith("/admin") ? wanted.href : "/admin/orders";
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: "window" });
      if (open[0]) {
        await open[0].focus();
        return open[0].navigate(url);
      }
      return self.clients.openWindow(url);
    })(),
  );
});
