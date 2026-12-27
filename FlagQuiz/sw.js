// Offline play for everything already seen. Pages come from the network first, so a
// new release shows at once; hashed and immutable files come from the cache first.
const CACHE = "flagquiz-bd65abf286";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("flagquiz-") && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || request.headers.has("range")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fresh = async () => {
      const response = await fetch(request);
      if (response.status === 200) e.waitUntil(cache.put(request, response.clone()));
      return response;
    };
    if (request.mode !== "navigate") return (await cache.match(request)) ?? fresh();
    try {
      return await fresh();
    } catch (error) {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      throw error;
    }
  })());
});
