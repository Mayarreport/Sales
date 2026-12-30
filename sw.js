// Mayar Sales app: always loads the newest published page; if there is no internet it shows the last page it saved.
const CACHE = 'mayar-sales-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, {cache: 'no-store'}).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.match('./').then(m => m || new Response('<h3 style="font-family:sans-serif;padding:24px">No internet and no saved copy yet.</h3>', {headers: {'Content-Type': 'text/html'}}))));
    return;
  }
  if (/\/icons\/|manifest\.webmanifest$/.test(u.pathname))
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); return res; })));
});
