const CACHE_NAME = 'egy-nexus-static-v3';
const APP_SHELL = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/api.js',
  '/manifest.webmanifest',
  '/LOGO.jpeg',
  '/LOGO%202.jpeg',
  '/icons/pwa-180.png',
  '/icons/pwa-192.png',
  '/icons/pwa-512.png',
  '/%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%20%D8%A8%D9%84%D8%AF%D9%83.jpeg',
  '/%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%20%D8%A8%D9%84%D8%AF%D9%83%202.jpeg',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw new Error('This page is unavailable offline.');
  }));
});
