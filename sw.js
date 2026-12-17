/*
 * Service worker ابزار PDF و تصویر.
 * پوستهٔ برنامه را پیش‌کش می‌کند و کتابخانهٔ pdf-lib را (پس از اولین اجرا) آفلاین در دسترس می‌گذارد.
 */
const VERSION = 'pt-v1';

const SHELL = [
  './',
  'index.php',
  'manifest.php',
  'assets/style.css',
  'assets/app.js',
  'assets/icon.svg',
  'assets/icon-maskable.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // کتابخانهٔ pdf-lib از CDN: cache-first (نسخه‌دار و تغییرناپذیر) تا آفلاین کار کند.
  if (url.origin === 'https://cdn.jsdelivr.net') {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        });
      })
    );
    return;
  }

  // فقط درخواست‌های هم‌مبدأ را مدیریت می‌کنیم.
  if (url.origin !== self.location.origin) return;

  // ناوبری: network-first با بازگشت به نسخهٔ کش‌شده در آفلاین.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('index.php', copy));
          return res;
        })
        .catch(() => caches.match('index.php').then((m) => m || caches.match('./')))
    );
    return;
  }

  // دارایی‌های استاتیک: cache-first.
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});