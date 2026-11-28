const CACHE = 'arcade-v2';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('arcade-v') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req, {cache: 'no-store'});
      if (response.ok) {
        try { await cache.put(req.mode === 'navigate' ? new URL('./index.html', self.registration.scope).href : req, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      return (await cache.match(req.mode === 'navigate' ? new URL('./index.html', self.registration.scope).href : req)) || Response.error();
    }
  })());
});
