'use strict';

const shellCache = 'wedding-pwa-shell-v1';
const startUrl = self.registration.scope;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(shellCache).then(cache => cache.add(new Request(startUrl, { cache: 'reload' }))));
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || !event.request.url.startsWith(startUrl)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(shellCache);
    return await cache.match(startUrl) || Response.error();
  }));
});
