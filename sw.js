const CACHE = 'arcade-v3';
const HOME = new URL('./index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode !== 'navigate') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const url = new URL(HOME);
      url.searchParams.set('_fresh', Date.now().toString());
      const response = await fetch(url.href, {cache:'no-store'});
      if (!response.ok) throw new Error('Game unavailable');
      try {
        await cache.put(HOME, response.clone());
        for (const key of await caches.keys()) {
          if (key.startsWith('arcade-v') && key !== CACHE) await caches.delete(key);
        }
      } catch (_) {}
      return response;
    } catch (_) {
      const saved = await cache.match(HOME) || await caches.match(HOME) || await caches.match(self.registration.scope);
      return saved || new Response('Connect to the internet to load the game.', {status:503, headers:{'Content-Type':'text/plain'}});
    }
  })());
});
