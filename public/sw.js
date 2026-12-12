// Kill switch. The old cache-first service worker (removed from this repo) traps
// phones that installed it in a permanently stale cached snapshot of the app,
// since it serves "/" from cache forever and never hits the network again. This
// file exists only to reach those devices (browsers check for a new SW script
// independently of the page's own cached state) and clean them up: clear every
// cache, unregister, and force a real reload so the device finally fetches the
// current app. Keep this file in place for a while after deploying it — stuck
// phones only recheck for a SW update periodically — then it can be deleted.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clientsList = await self.clients.matchAll({ type: 'window' });
      clientsList.forEach((client) => client.navigate(client.url));
    })()
  );
});
