/* sw.js — aplikasi terbuka instan dan tetap tampil saat sinyal putus.
 * Naikkan VERSI setiap kali Anda mengubah berkas frontend. Data dari Apps Script TIDAK pernah disimpan di sini. */
const VERSI = 'kateringpro-1.1.0', V = '?v=1.1.0';
const ASET = ['./app.html', './index.html', './portal.html', './manifest.json', './css/responsif.css' + V, './css/katering.css' + V, './css/publik.css' + V, './css/panggung.css' + V, './font/bricolage.woff2', './font/jakarta.woff2', './img/logo.svg', './img/ikon-192.png']
  .concat(['ikon', 'responsif', 'inti', 'data', 'komponen', 'hal-uang', 'hal-pesanan', 'hal-operasional', 'hal-lapangan', 'hal-atur', 'app', 'publik', 'panggung', 'sajian', 'portal', 'struk-engine', 'struk-printer', 'struk-ui', 'vendor/qrcode'].map(n => './js/' + n + '.js' + V));
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => Promise.all(ASET.map(a => c.add(new Request(a, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kateringpro-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
const simpan = (req, res) => { if (res && res.ok) { const s = res.clone(); caches.open(VERSI).then(c => c.put(req, s)); } return res; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const segar = e.request.mode === 'navigate' || u.pathname.endsWith('/js/config.js');            // halaman & alamat server: jaringan dulu, simpanan bila lambat/putus
  if (segar) {
    e.respondWith(new Promise(ok => {
      let beres = false; const lama = () => caches.match(e.request, { ignoreSearch: true });
      const t = setTimeout(() => lama().then(r => { if (r && !beres) { beres = true; ok(r); } }), 2500);
      fetch(e.request).then(r => { clearTimeout(t); simpan(e.request, r); if (!beres) { beres = true; ok(r); } }, () => { clearTimeout(t); lama().then(r => { if (!beres) { beres = true; ok(r || new Response('Anda sedang offline.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })); } }); });
    })); return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => simpan(e.request, x))));
});
