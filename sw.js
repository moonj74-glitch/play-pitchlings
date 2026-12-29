// Pitchlings offline worker (generated at build time from src/sw-template.js).
// - Installs every file the game needs, so it plays with no connection.
// - The page itself is fetched fresh when online (so a new version is seen),
//   and comes from the cache when offline or when the server answers with an
//   error of its own (500 and up). The kept page is only ever the one that was
//   installed together with its own files, never a newer page on its own.
// - Built files have content hashes in their names, so they are served from
//   the cache first.
// - A new version waits until every Pitchlings tab is closed before taking
//   over, so a running game never loses a file it still needs.
// - Nothing about the player is stored here: progress stays in localStorage,
//   and nothing is sent anywhere.
const CACHE = 'pitchlings-8f4a6a574fbb';
const FILES = ["./","./assets/index-By6cPcTv.js","./assets/index-DXuHuovv.css","./assets/main-BpSxbPfR.js","./assets/storage-D2AN0Uar.js","./assets/worldView-Cv7PgNut.js","./index.html","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./manifest.webmanifest"];
const integrity = {"./":"sha256-UXObd6lILU/wEvUBacQLMu8dwqXkdu0t6l8w7P24SU8=","./assets/index-By6cPcTv.js":"sha256-kwb0+lTbL0rltaUBN5lhqm8Ryv/w1MKGqWY0ZZvSLpc=","./assets/index-DXuHuovv.css":"sha256-hhKrIaQ+P064DCcmdwbdech0GgRWOEw4VWLc3p7xIoc=","./assets/main-BpSxbPfR.js":"sha256-bwhRDh1OmBM5TqTtFXho7ZJdmhe57nc4DDZyRUnDgZg=","./assets/storage-D2AN0Uar.js":"sha256-DVsvoxK0hiBcc3efbzcXpTB9MVhFjjW4PExVvPaT/zs=","./assets/worldView-Cv7PgNut.js":"sha256-bpR1jizKIHfVRJvF3yz2DuwZVD0XptGBfokAhNjUfow=","./index.html":"sha256-UXObd6lILU/wEvUBacQLMu8dwqXkdu0t6l8w7P24SU8=","./icons/apple-touch-icon.png":"sha256-UlMincdzNrUIAGsurmgoJbtcl7jTah9WbgxoVu6NgKg=","./icons/icon-192.png":"sha256-smiKBH00iOMUtWqJNrAUjGl/zDToMwlcglHv1n4K9tM=","./icons/icon-512.png":"sha256-u/7sui0b98aBZx29HYOQ8OPrXCTa/zOtKPxPg1O/N0A=","./icons/icon-maskable-512.png":"sha256-9otZPdNFLhnTn866hDAmhus6efoeNx/riGJnnPWGPP0=","./manifest.webmanifest":"sha256-SP7z2ohLIgQNvejZzG+kmSEXuWvu1B60ho06KUsq3xo="};
const scope = self.registration?.scope ?? self.location.origin + '/';
const prefix = 'pitchlings-' + encodeURIComponent(scope) + ':';
const owned = prefix + CACHE;
// Up to 0.7.2 the names had no scope, only the build. They are cleared once, on the game's own address.
const EARLIER = new URL(scope).pathname === '/' ? /^pitchlings-[0-9a-f]{6,}$/ : /^$/;
const match = req => caches.match(req, { cacheName: owned, ignoreSearch: true });

self.addEventListener('install', (e) => {
  // A successful HTTP response can still belong to a different deployment.
  // addAll rejects the whole batch on an integrity mismatch.
  const requests = FILES.map(path => self.Request && integrity[path]
    ? new self.Request(new URL(path, scope), { integrity: integrity[path] }) : path);
  e.waitUntil(caches.open(owned).then((c) => c.addAll(requests)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith(prefix) || EARLIER.test(k)) && k !== owned).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const saved = async req => {
  try { return await match('./') || await match(req); } catch { return undefined; }
};

// The page can distinguish registration from a complete, controlled install.
self.addEventListener('message', e => {
  if (e.data !== 'offline-ready' || !e.ports?.[0]) return;
  e.waitUntil(Promise.all(FILES.map(match)).then(files => e.ports[0].postMessage(files.every(Boolean)),
    () => e.ports[0].postMessage(false)));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        return res.status >= 500 ? saved(req).then((r) => r || res) : res;
      }, async () => await saved(req) || new Response(null, { status: 503, headers: { 'Retry-After': '60' } })),
    );
    return;
  }
  e.respondWith(match(req).then((hit) => hit || fetch(req)));
});
