'use strict';

const shellCache = 'wedding-pwa-shell-v3';
const landing = self.registration.scope;
const home = new URL('app.html', landing).href;
const invitation = new URL('invitation.html', landing).href;
const cover = new URL('../preview/assets/thumb-shore.webp', landing).href;

self.addEventListener('install', event => {
  const files = [landing, home, invitation, cover];
  event.waitUntil(caches.open(shellCache).then(cache =>
    cache.addAll(files.map(url => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['wedding-pwa-shell-v1', 'wedding-pwa-shell-v2'].map(key => caches.delete(key))));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.href !== cover && (event.request.mode !== 'navigate' || !url.href.startsWith(landing))) return;
  url.search = '';
  const fallback = [home, invitation, cover].includes(url.href) ? url.href : landing;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(shellCache);
    return await cache.match(fallback) || Response.error();
  }));
});
