// Service Worker - بهینه‌شده برای اپلیکیشن کاملاً آفلاین (HAMKAR)
// این اپ هیچ وابستگی به سرور ندارد؛ همه چیز باید از کش محلی سرو شود.
const CACHE = 'hamkar-v5';
const FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES))
      .catch(err => console.log('Cache addAll failed', err))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// استراتژی Cache-First: چون اپ کاملاً آفلاینه، همیشه از کش بخون.
// فقط اگر چیزی در کش نبود (حالت نادر)، یک تلاش برای fetch شبکه/فایل محلی انجام بده.
self.addEventListener('fetch', e => {
  const req = e.request;

  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;

      return fetch(req)
        .then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE).then(c => c.put(req, clone));
          }
          return response;
        })
        .catch(() => {
          // برای درخواست صفحه (navigation)، همیشه index.html کش‌شده را برگردان
          if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
            return caches.match('./index.html');
          }
          return new Response('', { status: 504, statusText: 'Offline - resource not cached' });
        });
    })
  );
});
