// ล้อมวงเล่น service worker: โหลดจากเน็ตก่อนเสมอ ใช้แคชเฉพาะตอนออฟไลน์
const C = 'lwl-v130';
const NEED = 124; // เวอร์ชันต่ำสุดที่ต้องใช้ ใส่เลขนี้ = บังคับเครื่องเก่าอัปเดตก่อนเริ่มเกมใหม่
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192-v2.png', 'plex-thai-400.woff2', 'plex-thai-500.woff2', 'plex-thai-600.woff2', 'plex-thai-700.woff2', 'plex-latin-400.woff2', 'plex-latin-500.woff2', 'plex-latin-600.woff2', 'plex-latin-700.woff2', 'SOV_wong.ttf', 'howl1.mp3', 'howl2.mp3', 'night.mp3', 'rooster.mp3', 'fire.mp3', 'guard.mp3', 'vote.mp3', 'end1.mp3', 'end2.mp3', 'end3.mp3', 'bell.mp3', 'vwin.mp3', 'clap.mp3']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== 'lwl-share').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method === 'POST' && new URL(r.url).pathname.endsWith('/share-photo')){
    e.respondWith((async () => {
      try {
        const fd = await r.formData(), f = fd.getAll('photo').find(x => x && x.size);
        if (f){ const c = await caches.open('lwl-share'); await c.put('./shared-photo', new Response(f, { headers: { 'content-type': f.type || 'image/jpeg' } })); }
      } catch (x) {}
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)).catch(() => {}); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
