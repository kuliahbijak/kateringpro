/* demo.js — backend asli KateringPro berjalan di browser ini (tanpa server).
 * Data tersimpan di browser pengunjung saja, terpisah dari aplikasi asli, dan dibuat ulang tiap hari. */
(function (W, D) {
  'use strict';
  var CFG = W.KONFIG || {}, KP = W.KP, AWAL = 'kpdemo_', DBK = AWAL + 'db3', CAP = AWAL + 'cap', URL_CONTOH = /https:\/\/contoh\.github\.io\/kateringpro\/(index|app|portal)\.html(?:#|(?=["\\\s]|$))/g;
  var hari = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), cap = '', isi = '', penuh = false;

  /* ---------- simpanan terpisah: alamat username.github.io dipakai bersama oleh aplikasi asli ---------- */
  var SP = W.Storage && Storage.prototype, asli = SP && { getItem: SP.getItem, setItem: SP.setItem, removeItem: SP.removeItem };
  function kunci(k) { k = String(k); return k.indexOf(AWAL) === 0 ? k : AWAL + k; }
  if (SP) { SP.getItem = function (k) { return asli.getItem.call(this, kunci(k)); }; SP.setItem = function (k, v) { return asli.setItem.call(this, kunci(k), v); }; SP.removeItem = function (k) { return asli.removeItem.call(this, kunci(k)); }; }
  function bersihkan() { ['localStorage', 'sessionStorage'].forEach(function (n) { try { Object.keys(W[n]).forEach(function (k) { if (k.indexOf(AWAL) === 0) W[n].removeItem(k); }); } catch (x) { } }); }

  /* ---------- server tiruan ---------- */
  var jawab = 'Ini jawaban contoh di mode demo. Setelah aplikasi terpasang dan kunci AI diisi, CS menjawab dari menu, harga, dan tanya jawab usaha Anda.';
  var S = GasSim({ kuotaEmail: 100, fetch: function (u) {
    if (/\/models/.test(u) && !/generateContent/.test(u)) return { c: 200, t: '{"models":[]}' };
    if (/generateContent/.test(u)) return { c: 200, t: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ jawaban: jawab, aksi: 'form', ok: true }) }] } }] }) };
    return { c: 200, t: '{"status":false,"reason":"Tidak tersedia di mode demo"}' };
  } });
  var B = KP_BACKEND(S.env);
  function jalan(f) { B.ulang(); try { return f(); } finally { S.lepasLock(); } }
  function simpan() {
    var t = S.ekspor(); if (t === isi) return; isi = t;
    try { var c = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); localStorage.setItem(DBK, JSON.stringify({ h: hari, d: t })); localStorage.setItem(CAP, c); cap = c; }
    catch (x) { if (!penuh) { penuh = true; MR.UI.toast('Penyimpanan demo penuh. Tekan "Mulai ulang" di pita kuning.', 'warn'); } }
  }
  /** Tab demo lain mungkin baru mengubah data: ambil yang terbaru sebelum menjawab. */
  function ambil() { var c = ''; try { c = localStorage.getItem(CAP) || ''; if (!c || c === cap) return !!c; var s = JSON.parse(localStorage.getItem(DBK) || 'null'); if (!s || s.h !== hari) return false; S.impor(s.d); S.bersihCache(); isi = s.d; cap = c; return true; } catch (x) { return false; } }
  if (!ambil()) { bersihkan(); var t0 = Date.now(); jalan(B.setup); jalan(B.isi); simpan(); console.info('Demo dibuat dalam ' + (Date.now() - t0) + ' ms'); }

  /* ---------- alamat halaman ---------- */
  var NAMA = CFG.HALAMAN || {}, dasar = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''), PARAM = /[?&]demo=1\b/.test(location.search) ? 'demo=1' : '';
  function hal(h, q) { q = [PARAM, q].filter(Boolean).join('&'); return (NAMA[h] || h) + (q ? '?' + q : ''); }
  KP.urlPortal = function (p) { return p.token ? dasar + hal('portal.html') + '#' + p.token : ''; };
  ['click', 'auxclick'].forEach(function (n) {
    D.addEventListener(n, function (x) { var a = x.target.closest && x.target.closest('a[href]'), m = a && a.getAttribute('href').match(/^(index|app|portal)\.html(?:\?([^#]*))?(#.*)?$/); if (m) a.setAttribute('href', hal(m[1] + '.html', (m[2] || '').replace(/&?demo=1/, '')) + (m[3] || '')); }, true);
  });

  W.KP_DEMO = function (req) {
    return new Promise(function (ok) { setTimeout(function () {
      ambil(); var t = jalan(function () { return B.doPost({ postData: { contents: JSON.stringify(req) } }).getContent(); }); simpan();
      ok(JSON.parse(t.replace(URL_CONTOH, function (s, h) { return dasar + hal(h + '.html') + (s.slice(-1) === '#' ? '#' : ''); })));
    }, 90); });
  };
  W.addEventListener('storage', function (x) { if (x.key !== CAP || !KP.segarBoot) return; if (KP.Data) Object.keys(KP.Data.c).forEach(function (k) { KP.Data.c[k].basi = true; }); KP.segarBoot(); });
  W.KP_DEMO_PORTAL = function () { return jalan(B.portal); };
  KP.fotoMenu = function (m) { var f = m.foto && S.data.files[m.foto]; return f && !f.sampah ? 'data:' + f.mime + ';base64,' + f.b : KP.fotoKategori(m.kategori); };                    // foto unggahan pengunjung
  if (CFG.TANPA_UNDUH) KP.unduh = function () { MR.UI.toast('Unduhan berjalan setelah aplikasi dipasang. Pratinjau ini tidak boleh menyimpan berkas ke perangkat Anda.', 'warn'); };

  /* ---------- akun demo & pita ---------- */
  var AKUN = [['Owner', 'Lihat laba, setujui pesanan, atur aplikasi'], ['Admin', 'Pesanan, pembayaran, klien, WhatsApp'], ['Dapur', 'Jadwal masak dan daftar belanja'], ['Kurir', 'Tugas kirim dan checklist alat']], staf = !!D.getElementById('kerangka');
  var p = (location.search.match(/[?&]peran=(Owner|Admin|Dapur|Kurir)/) || [])[1];
  if (p && staf) try { localStorage.setItem('kp_token', jalan(function () { return B.token(p); })); localStorage.setItem('kp_peran', p.charAt(0)); if (!CFG.BINGKAI) history.replaceState(null, '', location.pathname + (PARAM ? '?' + PARAM : '') + location.hash); } catch (x) { }
  W.KP_AKUN = function (m) { var d = D.createElement('div'); d.className = 'kartu pad'; d.style.cssText = 'margin-top:16px;width:min(430px,100%)'; d.innerHTML = '<b>Akun demo</b><p class="redup kecil-t" style="margin:2px 0 12px">Ketuk salah satu untuk langsung masuk.</p><div class="susun rapat">' + AKUN.map(function (a) { return '<a class="sub-kartu" href="' + hal('app.html', 'peran=' + a[0]) + '"><b>' + a[0] + '</b><span class="redup kecil-t" style="display:block">' + a[1] + '</span></a>'; }).join('') + '</div>'; m.firstChild.appendChild(d); };
  if (CFG.BINGKAI) return;                                                                                       // pratinjau Claude punya pemilih halaman sendiri
  var g = D.createElement('style'); g.textContent = '.pita-demo{display:flex;align-items:center;gap:6px 14px;padding:6px 14px;background:#FFC52E;color:#17120F;border-bottom:2px solid #17120F;font-size:13px}.pita-demo p{margin:0;white-space:nowrap}.pita-demo nav{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-left:auto}.pita-demo nav>*{flex:none;display:inline-flex;align-items:center;min-height:32px;padding:0 11px;border-radius:99px;border:1.5px solid #17120F;background:transparent;color:#17120F;font:700 12.5px var(--f-isi);text-decoration:none;cursor:pointer}.pita-demo [aria-current]{background:#17120F;color:#fff}@media(max-width:760px){.pita-demo{flex-direction:column;align-items:stretch}.pita-demo p{white-space:normal}.pita-demo nav{margin-left:0}.pita-demo nav>*{min-height:40px}}@media print{.pita-demo{display:none}}'; D.head.appendChild(g);
  var kini = staf ? (function () { try { return localStorage.getItem('kp_token') ? localStorage.getItem('kp_peran') : ''; } catch (x) { return ''; } })() : D.getElementById('portal') ? 'portal' : 'publik';
  var pita = D.createElement('div'); pita.className = 'pita-demo'; pita.setAttribute('role', 'region'); pita.setAttribute('aria-label', 'Mode demo');
  pita.innerHTML = '<p><b>Demo.</b> Data contoh, tersimpan di browser ini saja.</p><nav aria-label="Pilih tampilan demo">' + [['publik', 'Halaman publik', hal('index.html')], ['portal', 'Portal klien', hal('portal.html')]].concat(AKUN.map(function (a) { return [a[0].charAt(0), a[0], hal('app.html', 'peran=' + a[0])]; })).map(function (a) { return '<a href="' + a[2] + '"' + (a[0] === kini ? ' aria-current="page"' : '') + '>' + a[1] + '</a>'; }).join('') + '<button type="button">Mulai ulang</button></nav>';
  D.body.insertBefore(pita, D.body.firstChild); var ak = pita.querySelector('[aria-current]'); if (ak) ak.parentNode.scrollLeft = Math.max(0, ak.offsetLeft - 80);
  pita.querySelector('button').onclick = function () { MR.UI.konfirmasi({ judul: 'Mulai ulang demo?', pesan: 'Semua perubahan di browser ini dihapus dan data contoh dibuat lagi.', ok: 'Mulai ulang' }).then(function (y) { if (!y) return; bersihkan(); location.reload(); }); };
})(window, document);
