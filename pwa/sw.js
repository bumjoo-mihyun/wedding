'use strict';

const shellCache = 'wedding-pwa-shell-v5';
const landing = self.registration.scope;
const home = new URL('app.html', landing).href;
const invitation = new URL('invitation.html', landing).href;
const assets = new Set([
  new URL('album.js', landing).href,
  ...['forest', 'original', 'camellia', 'postcard', 'film'].map(id =>
    new URL('../preview/assets/proof-' + id + '.webp', landing).href),
]);

self.addEventListener('install', event => {
  const files = [landing, home, invitation, ...assets];
  event.waitUntil((async () => {
    const cache = await caches.open(shellCache);
    await cache.addAll(files.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith('wedding-pwa-shell-') && key !== shellCache);
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (!assets.has(url.href) && (event.request.mode !== 'navigate' || !url.href.startsWith(landing))) return;
  url.search = '';
  const fallback = assets.has(url.href) || [home, invitation].includes(url.href) ? url.href : landing;
  const request = event.request.mode === 'navigate' ? new Request(event.request, { cache: 'no-cache' }) : event.request;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(shellCache);
    return await cache.match(fallback) || Response.error();
  }));
});
