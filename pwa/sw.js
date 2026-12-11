'use strict';

const shellCache = 'wedding-pwa-shell-v4';
const landing = self.registration.scope;
const home = new URL('app.html', landing).href;
const invitation = new URL('invitation.html', landing).href;
const cover = new URL('../preview/assets/thumb-shore.webp', landing).href;

self.addEventListener('install', event => {
  const files = [landing, home, invitation, cover];
  event.waitUntil((async () => {
    const cache = await caches.open(shellCache);
    await cache.addAll(files.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = ['wedding-pwa-shell-v1', 'wedding-pwa-shell-v2', 'wedding-pwa-shell-v3'];
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.href !== cover && (event.request.mode !== 'navigate' || !url.href.startsWith(landing))) return;
  url.search = '';
  const fallback = [home, invitation, cover].includes(url.href) ? url.href : landing;
  const request = event.request.mode === 'navigate' ? new Request(event.request, { cache: 'no-cache' }) : event.request;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(shellCache);
    return await cache.match(fallback) || Response.error();
  }));
});
