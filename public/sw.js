const CACHE_NAME = "field-atlas-static-v4";
const TILE_CACHE_NAME = "field-atlas-tiles-v2";
const TILE_ORIGINS = ["https://tiles.openfreemap.org"];
const APP_SHELL_ASSETS = [
  "/",
  "/index.html",
  "/site.webmanifest",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  "/assets/icon-maskable.png",
  "/assets/favicon-32.png",
  "/assets/favicon-16.png",
  "/assets/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        APP_SHELL_ASSETS.map(async (asset) => {
          const response = await fetch(asset, { cache: "no-cache" });
          if (!response.ok) {
            return;
          }
          await cache.put(asset, response);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("field-atlas-") && key !== CACHE_NAME && key !== TILE_CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (TILE_ORIGINS.includes(url.origin)) {
    const metadata = !url.pathname.endsWith(".pbf");
    event.respondWith(caches.open(TILE_CACHE_NAME).then(async cache => {
      if (metadata) {
        // Discover current TileJSON on each online start; use the last copy offline.
        try { const response = await fetch(request, {cache:"no-cache"});
          if(response.ok){await cache.put(request,response.clone());return response;}
          return (await cache.match(request)) || response;
        }catch(error){const saved=await cache.match(request);if(saved)return saved;throw error}
      }
      const hit=await cache.match(request);if(hit)return hit;
      const response=await fetch(request);
      if(response.ok){
        // Bounded ordinary browsing cache, no automated tile downloads.
        await cache.put(request,response.clone());
        const keys=await cache.keys();
        if(keys.length>450)await Promise.all(keys.slice(0,keys.length-450).filter(k=>k.url.endsWith(".pbf")).map(k=>cache.delete(k)));
      }
      return response;
    }));
    return;
  }

  if (url.origin !== self.location.origin) {
    return;
  }

  const isNavigation = request.mode === "navigate";

  if (isNavigation) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && (url.pathname === "/" || url.pathname === "/index.html")) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put("/index.html", response.clone());
        }
        return response;
      } catch (error) {
        const saved = await caches.match("/index.html");
        if (saved) return saved;
        throw error;
      }
    })());
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached=await cache.match(request);
      // App assets have content-hashed names; saving visited assets permits
      // repeat use when offline. Always revalidate local app config and news.
      const immutable = /^\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/i.test(url.pathname);
      const localIndex = url.pathname === "/data/cities.json.gz";
      if(cached && immutable) return cached;
      try {const result=await fetch(request);if(result.ok&&(url.pathname.startsWith("/assets/")||localIndex))await cache.put(request,result.clone());return result;}
      catch(error){if(cached)return cached;throw error;}
    }),
  );
});
