const CACHE_NAME = 'currency-app-v1';
const APP_SHELL = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // 환율 API는 항상 네트워크에서 최신값을 시도하고, 실패 시에만 캐시 사용
  if (req.url.includes('open.er-api.com')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  // 앱 셸(HTML/CSS/JS/아이콘)은 캐시 우선, 없으면 네트워크
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
