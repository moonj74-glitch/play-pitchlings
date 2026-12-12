// Pitchlings offline worker (generated at build time from src/sw-template.js).
// - Installs every file the game needs, so it plays with no connection.
// - The page itself is fetched fresh when online (so a new version is seen),
//   and comes from the cache when offline.
// - Built files have content hashes in their names, so they are served from
//   the cache first.
// - A new version waits until every Pitchlings tab is closed before taking
//   over, so a running game never loses a file it still needs.
// - Nothing about the player is stored here: progress stays in localStorage,
//   and nothing is sent anywhere.
const CACHE = 'pitchlings-d34335732957';
const FILES = ["./","./assets/index-B_jUOc7C.css","./assets/index-k4Ft_Qup.js","./assets/main-BJ8jUCac.js","./assets/worldView-BtV51ynP.js","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('pitchlings-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      // Keep the installed entry and its assets together if a newer download is incomplete.
      fetch(req).catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match('./', { ignoreSearch: true }))
          || (await cache.match(req, { ignoreSearch: true })) || Response.error();
      }),
    );
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
