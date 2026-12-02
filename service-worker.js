const CACHE_NAME = 'egy-nexus-static-v6';
const APP_SHELL = [
  '/',
  '/index.html',
  '/portal-assets/login.css',
  '/portal-assets/login.js',
  '/portal-assets/portal.css',
  '/portal-assets/portal.js',
  '/api.js',
  '/manifest.webmanifest',
  '/LOGO.jpeg',
  '/icons/pwa-180.png',
  '/icons/pwa-192.png',
  '/icons/pwa-512.png',
  '/LOGO%202.jpeg',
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
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return; }
  pathname = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (['/ministry', '/governorate', '/directorate', '/school', '/student'].includes(pathname)
    || /^\/portals\/[^/]+\/index\.html$/i.test(pathname)) return;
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
