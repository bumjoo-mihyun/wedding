'use strict';

const shellCache = 'wedding-pwa-shell-v2';
const landing = self.registration.scope;
const invitation = new URL('app.html', landing).href;

self.addEventListener('install', event => {
  const pages = [landing, invitation];
  event.waitUntil(caches.open(shellCache).then(cache =>
    cache.addAll(pages.map(url => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('wedding-pwa-shell-v1'));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate' || !url.href.startsWith(landing)) return;
  const fallback = url.pathname === new URL(invitation).pathname ? invitation : landing;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(shellCache);
    return await cache.match(fallback) || Response.error();
  }));
});
