const PRECACHE_VERSION = '__PRECACHE_VERSION__';
const PRECACHE_URLS = '__PRECACHE_URLS__';

const PRECACHE_NAME = `qiblih-precache-${PRECACHE_VERSION}`;
const RUNTIME_NAME = 'qiblih-runtime-v1';
const TILES_NAME = 'qiblih-tiles-v1';
const MAX_TILES = 200;

const BYPASS_HOSTS = [
  'googletagmanager.com',
  'google-analytics.com',
  'arcgis.com',
  'arcgisonline.com'
];

function shouldBypass(url) {
  if (url.pathname.startsWith('/api/')) {
    return true;
  }
  return BYPASS_HOSTS.some(
    (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
  );
}

function isStaticAsset(url) {
  if (url.origin !== self.location.origin) {
    return false;
  }
  return (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  );
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const excess = keys.slice(0, keys.length - maxEntries);
    await Promise.all(excess.map((key) => cache.delete(key)));
  }
}

async function staleWhileRevalidateTile(request) {
  const cache = await caches.open(TILES_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then(async (response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        await cache.put(request, response.clone());
        await trimCache(TILES_NAME, MAX_TILES);
      }
      return response;
    })
    .catch(() => cached);

  return cached || networkPromise;
}

self.addEventListener('install', (event) => {
  const urls = Array.isArray(PRECACHE_URLS) ? PRECACHE_URLS : [];
  event.waitUntil(
    caches.open(PRECACHE_NAME).then((cache) => cache.addAll(urls))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith('qiblih-precache-') && name !== PRECACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const {request} = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  if (shouldBypass(url)) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(PRECACHE_NAME).then((cache) => cache.put('/', copy));
          }
          return response;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  if (url.hostname.endsWith('.basemaps.cartocdn.com')) {
    if (!url.pathname.includes('/-')) {
      event.respondWith(staleWhileRevalidateTile(request));
    }
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(RUNTIME_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
