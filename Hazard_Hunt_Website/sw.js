// يفتح الموقع دون إنترنت: الشبكة أولاً ثم النسخة المخزّنة
const C = 'hazard-hunt-v1';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'store.js', 'report.js', 'config.js', 'manifest.webmanifest', 'vendor/jszip.min.js',
  'assets/template.docx', 'assets/atyab.png', 'assets/barakat.png', 'assets/icon-192.png',
  ...['arabic', 'latin'].flatMap(s => [400, 600, 700].map(w => `fonts/plex-${s}-${w}.woff2`))];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await fetch(e.request);
      if (r.ok) e.waitUntil(c.put(e.request, r.clone()));
      return r;
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
