/* Jendela Baca service worker: network-first untuk file aplikasi */
const CACHE = 'jendela-baca-v20';
const CORE = ['./', 'index.html', 'css/app.css?v=20', 'js/store.js?v=20', 'js/translate.js?v=20', 'js/parsers.js?v=20', 'js/themes.js?v=20', 'js/readerview.js?v=20', 'js/app.js?v=20', 'manifest.json', 'icon.svg', 'icons/icon-192.png'];
const LAZY = ['vendor/pdf.min.js', 'vendor/pdf.worker.min.js', 'vendor/jszip.min.js', 'vendor/mammoth.browser.min.js', 'vendor/foliate-mobi-fb2.min.js', 'vendor/transformers.min.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => c.addAll(LAZY).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'jendela-baca-fonts' && k !== 'transformers-cache').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/__jbfile/')) return; // file dari APK, jangan disimpan
  if (url.origin === location.origin) {
    const isPage = req.mode === 'navigate';
    e.respondWith((async () => {
      try {
        const res = await fetch(isPage ? new Request(req, { cache: 'no-store' }) : req);
        if (res.ok) { const c = await caches.open(CACHE); c.put(isPage ? 'index.html' : req, res.clone()); }
        return res;
      } catch (err) {
        const c = await caches.match(isPage ? 'index.html' : req, { ignoreSearch: isPage });
        return c || caches.match('index.html');
      }
    })());
    return;
  }
  // huruf Google: simpan untuk dipakai offline
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open('jendela-baca-fonts').then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
