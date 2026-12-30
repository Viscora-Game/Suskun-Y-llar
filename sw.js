'use strict';
// Önce internet, olmazsa son indirilen kopya. Sürüm numarası tutmaya gerek yok: her açılışta dosyalar tazelenir.
const AD = 'suskun-yillar';
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(AD), r = await fetch('index.html', { cache: 'no-cache' }), t = await r.clone().text(); await c.put('index.html', r);
    const L = [...t.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]); await Promise.allSettled(L.map(u => c.add(new Request(u, { cache: 'no-cache' })))); self.skipWaiting();
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('suskun') && k !== AD) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(AD);
    try { const r = await fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (h) { const r = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? await c.match('index.html') : null); if (r) return r; throw h; }
  })());
});
