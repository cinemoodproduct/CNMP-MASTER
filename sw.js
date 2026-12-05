/* CNMP Stock — offline app shell. Bump VERSION after changing index.html to push the update. */
const VERSION = 'cnmp-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest'];  // ฟอนต์และโลโก้ฝังอยู่ใน index.html แล้ว
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // data API always goes to the network; the app keeps its own local buffer
  if (u.hostname === 'script.google.com' || u.hostname === 'script.googleusercontent.com') return;
  // product photos (Drive / lh3) are cached too, so lists with pictures open instantly next time
  // stale-while-revalidate: answer from cache instantly, refresh the cache in the background
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: u.origin === location.origin });
    const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
