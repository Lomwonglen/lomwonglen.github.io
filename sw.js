// ล้อมวงเล่น service worker: โหลดจากเน็ตก่อนเสมอ ใช้แคชเฉพาะตอนออฟไลน์
const C = 'lwl-v449', I = 'lwl-img', S = 'lwl-snd1'; // I = รูป p-*.webp (ชื่อมีรหัสเนื้อหา รูปใหม่ = ชื่อใหม่) · S = เสียง · สองอันนี้ไม่ลบตอนอัปเดต · เปลี่ยนไฟล์เสียงโดยใช้ชื่อเดิม ต้องเพิ่มเลขท้าย lwl-snd
const NEED = 449; // เวอร์ชันต่ำสุดที่ต้องใช้ ใส่เลขนี้ = บังคับเครื่องเก่าอัปเดตก่อนเริ่มเกมใหม่
const SND = ['howl1.mp3', 'howl2.mp3', 'night.mp3', 'rooster.mp3', 'fire.mp3', 'guard.mp3', 'vote.mp3', 'end1.mp3', 'end2.mp3', 'end3.mp3', 'bell.mp3', 'vwin.mp3', 'clap.mp3', 'slash.mp3', 'gun.mp3', 'cage.mp3', 'heart.mp3', 'pup1.mp3', 'pup2.mp3', 'pup3.mp3', 'pup4.mp3', 'tan1.mp3', 'tan2.mp3', 'tan3.mp3', 'tan4.mp3', 'vwin2.mp3', 'vwin3.mp3', 'vwin4.mp3', 'end4.mp3', 'cry1.mp3', 'cry2.mp3', 'cry3.mp3', 'cry4.mp3'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'supabase-2.45.4.js', 'manifest.webmanifest', 'icon-192-v2.png', 'plex-thai-400.woff2', 'plex-thai-500.woff2', 'plex-thai-600.woff2', 'plex-thai-700.woff2', 'plex-latin-400.woff2', 'plex-latin-500.woff2', 'plex-latin-600.woff2', 'plex-latin-700.woff2', 'SOV_wong.ttf'])).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== I && k !== S).map(k => caches.delete(k)))).then(() => self.clients.claim()));
  caches.open(S).then(async c => { for (const f of SND) if (!(await c.match(f))) await c.add(f).catch(() => {}); }).catch(() => {});   // เสียง: โหลดเฉพาะไฟล์ที่ยังไม่มี
  caches.open(I).then(c => c.keys().then(ks => Promise.all(ks.slice(0, Math.max(0, ks.length - 220)).map(k => c.delete(k))))).catch(() => {}); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\/p-[\w-]+\.(webp|js)$/.test(new URL(r.url).pathname)){ e.respondWith(caches.open(I).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; })))); return; }
  if (/\.mp3$/.test(new URL(r.url).pathname) && !r.headers.has('range')){ e.respondWith(caches.open(S).then(c => c.match(r, { ignoreSearch: true }).then(m => m || fetch(r).then(res => { if (res.status === 200) c.put(r, res.clone()).catch(() => {}); return res; })))); return; }
  const nav = r.mode === 'navigate';
  const net = fetch(r).then(res => { if (res.ok){ const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)).catch(() => {}); } return res; });
  const off = () => caches.match(r, { ignoreSearch: nav }).then(m => m || caches.match('index.html'));
  e.waitUntil(net.catch(() => {}));
  if (r.cache === 'no-store'){ e.respondWith(net.catch(off)); return; }
  // เน็ตเงียบเกิน 3 วิ (เพิ่งปลุกแอป) = เปิดจากในเครื่องก่อน เน็ตมาค่อยอัปเดตแคช
  e.respondWith(new Promise(ok => {
    const t = setTimeout(() => caches.match(r, { ignoreSearch: nav }).then(m => { if (m) ok(m); }), 3000);
    net.then(res => { clearTimeout(t); ok(res); }, () => { clearTimeout(t); ok(off()); });
  }));
});
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(d.title || 'ล้อมวงเล่น', { body: d.body || '', icon: 'icon-192-v2.png', tag: 'lwl-fb', renotify: true, vibrate: [200, 100, 200] })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.startsWith(self.registration.scope)); if (c){ c.postMessage({ k: 'fb' }); return c.focus(); } return self.clients.openWindow('./?fb=1'); })); });
