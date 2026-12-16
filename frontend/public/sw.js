// SA-11 Studio Offline Service Worker (PWA)
// Network-first for HTML navigations; stale-while-revalidate for static bundle assets.
const CACHE_VERSION = 'v2';
const CACHE_NAME = `sa11-studio-${CACHE_VERSION}`;
const MAX_RUNTIME_ENTRIES = 60;
const CORE_ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-sa11.svg'];

async function trimRuntimeCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_RUNTIME_ENTRIES) return;
  const excess = keys.length - MAX_RUNTIME_ENTRIES;
  for (let i = 0; i < excess; i++) {
    const req = keys[i];
    if (!CORE_ASSETS.some((asset) => req.url.endsWith(asset.replace('./', '/')))) {
      await cache.delete(req);
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Skip cross-origin requests and optional Python DSP backend API calls
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;

  // Navigation requests: network-first with cached index fallback when offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Static app assets (JS, CSS, SVG, manifest): stale-while-revalidate (skip huge PDFs to preserve quota)
  if (url.pathname.endsWith('.pdf')) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy).then(() => trimRuntimeCache(c)));
          }
          return res;
        })
        .catch(() => cached || new Response('', { status: 503, statusText: 'Offline' }));
      return cached || networkFetch;
    })
  );
});
