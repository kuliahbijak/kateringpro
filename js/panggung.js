/* panggung.js — halaman depan: meja putar, isi terurai saat di-scroll, lalu daftar harga dari menu aplikasi */
(function (W, D) {
  'use strict';
  var A = D.getElementById('panggung'); if (!A || !W.SAJIAN) return; var KP = W.KP, e = KP.e, ik = KP.ik, qs = function (s) { return A.querySelector(s); }, CFG = W.SAJIAN.daftar, layar = qs('.layar'), kanvas = qs('canvas'), nama = qs('.nama-besar'), daftar = [], kini = -1, data = null, M = null, statis = false, fase = -1, q = 0, lebar = 0, sisa = -1, jepit = function (x) { return Math.min(1, Math.max(0, x)); }, halus = function (x) { x = jepit(x); return x * x * (3 - 2 * x); };
  var diam = matchMedia('(prefers-reduced-motion: reduce)').matches, kon = navigator.connection || {}, hemat = kon.saveData || /2g/.test(kon.effectiveType || '');
  function gl() { try { var c = D.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (x) { return false; } }
  function hp() { return innerWidth < 760 || matchMedia('(pointer: coarse)').matches; }
  function foto3d(n) { return (W.FOTO3D && W.FOTO3D[n]) || 'img/3d/' + n + '.webp'; }
  function slug(k) { return k.toLowerCase().replace(/\s+/g, '-'); }

  /* ---------- isi dari menu aplikasi ---------- */
  D.addEventListener('kp:publik', function (x) { data = x.detail; var L = data.kategori.filter(function (k) { return CFG[k]; }); if (!L.length) L = ['Nasi Box']; var ganti = L.join() !== daftar.join(); if (ganti || (M && namaM !== data.set.USAHA_NAMA)) { var lama = daftar[kini]; daftar = L; A.classList.toggle('satu', L.length < 2); tab(); if (M) { M.hancur(); M = null; A.classList.remove('siap'); var c = kanvas.cloneNode(false); kanvas.replaceWith(c); kanvas = c; ikatTarik(); } pilih(Math.max(0, L.indexOf(lama || W.SAJIAN.awal)), 0, true); muat(); } else info(); pasNama(); });
  function tab() { qs('.pilihan').innerHTML = daftar.map(function (k, i) { return '<button type="button" role="tab" class="chip" id="pt-' + i + '" data-i="' + i + '" aria-controls="panggung-isi" aria-selected="false" tabindex="-1">' + e(k) + '</button>'; }).join(''); }
  function info() {
    var k = daftar[kini], L = data ? data.menu.filter(function (m) { return m.kategori === k; }) : [], m = L.slice().sort(function (a, b) { return a.harga - b.harga; })[0], h = qs('.harga-kini'); h.hidden = !m; if (m) h.innerHTML = '<span>' + (L.length > 1 ? 'Mulai' : 'Harga') + '</span><b>' + KP.rp(m.harga) + '</b><span>per porsi, minimal ' + m.min + '</span>';
    qs('.kalimat').textContent = CFG[k].kalimat; qs('.daftar-harga').innerHTML = '<h2>Paket ' + e(k) + '</h2>' + (L.length ? '<ul>' + L.slice(0, 4).map(function (x) { return '<li><div><b>' + e(x.nama) + '</b>' + (x.ket ? '<p>' + e(x.ket) + '</p>' : '') + '<small>Minimal ' + x.min + ' porsi</small></div><div><strong>' + KP.rp(x.harga) + '</strong><button type="button" class="btn kuning" data-hitung="' + e(x.id) + '">Hitung biaya</button></div></li>'; }).join('') + '</ul>' : '') + '<button type="button" class="btn" data-kat="' + e(k) + '" data-ke="paket">' + (L.length > 4 ? 'Lihat semua ' + L.length + ' paket' : 'Lihat paket lain') + '</button>';
    if (!M) { var f = qs('.foto-statis'), u = foto3d(slug(k)); if (f.getAttribute('src') !== u) f.src = u; f.alt = statis ? k : ''; }
    if (statis) { qs('.foto-urai').src = foto3d(slug(k) + '-isi'); qs('.foto-urai').alt = 'Isi ' + k; labelStatis(k); }
  }
  function huruf(t, arah) { nama.style.setProperty('--arah', arah || 1); nama.innerHTML = t.split(' ').map(function (w) { return '<span>' + w.split('').map(function (c) { return '<i>' + e(c) + '</i>'; }).join('') + '</span>'; }).join(' '); MR.qsa('i', nama).forEach(function (x, i) { x.style.animationDelay = i * 26 + 'ms'; }); pasNama(); }
  function pasNama() { nama.style.fontSize = '100px'; var sp = nama.children, ak = sp[sp.length - 1], w = ak ? ak.offsetLeft + ak.offsetWidth - sp[0].offsetLeft : 1; nama.style.fontSize = Math.min(lebar * (hp() ? .93 : .8) / w * 100, innerHeight * (innerWidth < 760 ? .2 : .32)) + 'px'; var kp = qs('.kepala-p'); if (statis) nama.style.top = ''; else nama.style.top = kp.offsetTop + kp.offsetHeight + (innerWidth < 960 ? 2 : -4) + 'px'; if (fase === 0) tata(); }
  function pilih(i, arah, awal) {
    if (i === kini && !awal) return; kini = i; var k = daftar[i], c = CFG[k], g = qs('.sapuan'); A.style.setProperty('--pg-teks', c.teks); D.body.style.setProperty('--pg-teks', c.teks);
    if (awal || diam) A.style.setProperty('--pg', c.latar); else { g.style.background = c.latar; g.classList.remove('jalan'); void g.offsetWidth; g.classList.add('jalan'); g.onanimationend = function () { A.style.setProperty('--pg', c.latar); g.classList.remove('jalan'); }; }
    MR.qsa('.pilihan [role=tab]', A).forEach(function (b, n) { var y = n === i; b.setAttribute('aria-selected', y); b.tabIndex = y ? 0 : -1; b.classList.toggle('aktif', y); if (y && !awal) { var p = b.parentNode; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: diam ? 'auto' : 'smooth' }); } });
    if (awal && kini >= 0 && nama.dataset.t === k) pasNama(); else { nama.dataset.t = k; huruf(k, arah); } info(); if (M) M.ke(i); if (label.length) kosongkan(); if (M) setTimeout(function () { M && M.siapkan((kini + 1) % daftar.length); }, 900);
  }
  function geserKe(d) { pilih((kini + d + daftar.length) % daftar.length, d); }

  /* ---------- nama bagian yang menunjuk ke isi ---------- */
  var kotak = qs('.label'), garis = qs('.garis'), label = [], NS = 'http://www.w3.org/2000/svg';
  function kosongkan() { kotak.innerHTML = garis.innerHTML = ''; label = []; }
  function taruhLabel(u) {
    var on = fase === 1 && u > .8; kotak.classList.toggle('ada', on); garis.classList.toggle('ada', on); if (!on || !M) return; var P = M.label(); if (!P.length) return;
    if (label.length !== P.length || label[0].n !== P[0].n) { kosongkan(); label = P.map(function (p) { var l = D.createElement('li'), g = D.createElementNS(NS, 'path'), c = D.createElementNS(NS, 'circle'); l.textContent = p.n; c.setAttribute('r', 5); kotak.appendChild(l); garis.appendChild(g); garis.appendChild(c); return { n: p.n, l: l, g: g, c: c, s: p.s }; }); label.forEach(function (o) { o.w = o.l.offsetWidth; o.h = o.l.offsetHeight; }); }
    var W1 = layar.clientWidth, cx = P.reduce(function (a, p) { return a + p.x; }, 0) / P.length, sempit = W1 < 760, jr = sempit ? 0 : Math.min(300, W1 * .2); [-1, 1].forEach(function (s) { var last = -1e4; label.map(function (o, i) { return { o: o, p: P[i] }; }).filter(function (z) { return z.o.s === s; }).sort(function (a, b) { return a.p.y - b.p.y; }).forEach(function (z) { var o = z.o, y = Math.max(z.p.y, last + o.h + 10); last = y; var x = sempit ? (s < 0 ? 12 : W1 - 12 - o.w) : s < 0 ? cx - jr - o.w : cx + jr; x = Math.max(12, Math.min(W1 - 12 - o.w, x)); o.l.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - o.h / 2).toFixed(1) + 'px)'; var ex = s < 0 ? x + o.w : x; o.g.setAttribute('d', 'M' + ex.toFixed(1) + ' ' + y.toFixed(1) + 'L' + z.p.x.toFixed(1) + ' ' + z.p.y.toFixed(1)); o.c.setAttribute('cx', z.p.x.toFixed(1)); o.c.setAttribute('cy', z.p.y.toFixed(1)); }); });
  }
  var ISI = { 'Nasi Box': ['Ayam bakar madu', 'Nasi putih', 'Perkedel', 'Daun singkong', 'Sambal & lalap'], Tumpeng: ['Nasi kuning', 'Ayam goreng', 'Telur & perkedel', 'Urap & orek tempe'], 'Snack Box': ['Air mineral', 'Lumpia', 'Arem-arem', 'Pie buah'], Prasmanan: ['Rendang', 'Ayam bakar', 'Sayur & sambal', 'Pemanas', 'Alat makan'], Aqiqah: ['Kambing panggang', 'Sate', 'Kerupuk', 'Nasi kebuli', 'Gulai', 'Acar'], Gubukan: ['Tenda gubukan', 'Sate ayam', 'Bumbu kacang', 'Lontong'] };
  function labelStatis(k) { garis.innerHTML = ''; kotak.innerHTML = (ISI[k] || []).map(function (x) { return '<li>' + e(x) + '</li>'; }).join(''); label = []; }

  /* ---------- gulir ---------- */
  function gulir() {
    var b = A.getBoundingClientRect(), vh = layar.offsetHeight; var ss = Math.max(0, Math.round(b.top)); if (ss !== sisa) { sisa = ss; layar.style.setProperty('--sisa', ss + 'px'); if (fase === 0) tata(); } D.body.classList.toggle('di-panggung', statis ? b.bottom > 90 : b.bottom >= vh - 6); if (statis) return; var t = b.height - vh; q = t > 0 ? jepit(-b.top / t) : 0; var f = q < .11 ? 0 : q < .63 ? 1 : 2;
    if (M) { M.tampil(b.bottom > 0 && b.top < innerHeight && !D.hidden); M.urai(halus((q - .06) / .34) * (1 - halus((q - .6) / .17))); }
    if (f !== fase) { fase = f; A.dataset.fase = f; MR.qsa('[data-f]', A).forEach(function (x) { x.inert = +x.dataset.f !== f; }); tata(); } else if (M && M.label) taruhLabel(M.kini || 0);
  }
  function ruang(s) { var L = layar.getBoundingClientRect(), n = nama.getBoundingClientRect(), g = parseFloat(nama.style.fontSize) || 100, h = qs('.harga-kini'), t = (s && !h.hidden ? h : qs('.putar-p')).getBoundingClientRect(); return { atas: n.top - L.top + g * .56, bawah: t.top - L.top - (s ? 12 : 18) }; }
  /* selama 3D disiapkan: gambar sajian yang sama, dipasang tepat di posisi meja nanti (angka mengikuti 3d/poster.js & bingkai() di meja3d.js) */
  function tg(a) { return 2.6 * Math.cos(a) + 2.05 * Math.sin(a); }
  function tataFoto() { if (statis || fase > 0) return; var r = ruang(innerWidth < 960), w = layar.clientWidth, tegak = w / layar.clientHeight < .8, s = Math.min((r.bawah - r.atas) / tg(tegak ? .27 : .2), w / (tegak ? (w > 600 ? 6 : 4.7) : 9)) / Math.min(345 / tg(.2), 1400 / 9), f = qs('.foto-statis'); f.style.width = 1400 * s + 'px'; f.style.top = r.bawah - 560 * s + 'px'; }
  function tata() { if (!M) return tataFoto(); var s = innerWidth < 960; M.tata(fase === 1 ? { x: s ? 0 : .15, y: s ? .11 : .035, jauh: s ? 1.08 : 1.08 } : fase === 2 ? { x: s ? 0 : -.23, y: s ? -.16 : .06, jauh: s ? 1 : 1.1 } : ruang(s)); }
  var minta = 0; addEventListener('scroll', function () { if (!minta) minta = requestAnimationFrame(function () { minta = 0; gulir(); }); }, { passive: true });
  addEventListener('resize', function () { if (innerWidth === lebar && hp()) return; lebar = innerWidth; if (!statis && innerHeight < 480) return jadiStatis(); pasNama(); if (M) M.ukur(); tata(); gulir(); }); D.addEventListener('visibilitychange', gulir);

  /* ---------- putar meja ---------- */
  function ikatTarik() {
    var aktif = 0, x0 = 0, xl = 0, tl = 0, v = 0, jl = 0; kanvas.addEventListener('pointerdown', function (x) { if (x.button) return; aktif = 1; x0 = xl = x.clientX; tl = x.timeStamp; v = jl = 0; });
    kanvas.addEventListener('pointermove', function (x) { if (M && !aktif && x.pointerType === 'mouse') return M.miring((x.clientX / innerWidth - .5) * 1.6); if (!aktif || !M) return; var d = x.clientX - xl; if (aktif === 1) { if (Math.abs(x.clientX - x0) < 7) return; aktif = 2; kanvas.setPointerCapture(x.pointerId); A.classList.add('diputar'); } xl = x.clientX; jl += Math.abs(d); if (fase === 0 && daftar.length > 1) { var k = hp() ? 2.1 / innerWidth : 1.5 / innerWidth; v = d * k / Math.max(.008, (x.timeStamp - tl) / 1000); tl = x.timeStamp; M.tarik(d * k); } else M.putarSajian(d * .008); });
    var usai = function (x) { if (aktif === 2 && M) { A.classList.remove('diputar'); if (fase === 0 && daftar.length > 1) { var arah = xl < x0 ? 1 : -1, i = M.lepas(Math.max(-7, Math.min(7, v))); pilih(i, arah); } } else if (aktif === 1 && x.type === 'pointerup' && fase === 0) { var p = x.clientX / innerWidth; if (daftar.length > 1 && p < .3) geserKe(-1); else if (daftar.length > 1 && p > .7) geserKe(1); else buka(); } aktif = 0; }; kanvas.addEventListener('pointerup', usai); kanvas.addEventListener('pointercancel', usai);
  }
  function buka() { var b = A.getBoundingClientRect(); if (statis) return qs('.kalimat').scrollIntoView({ behavior: diam ? 'auto' : 'smooth', block: 'center' }); scrollTo({ top: scrollY + b.top + (b.height - layar.offsetHeight) * .47, behavior: diam ? 'auto' : 'smooth' }); }
  A.addEventListener('click', function (x) { var t = x.target.closest('[role=tab]'), g = x.target.closest('[data-putar]'); if (t) { var i = +t.dataset.i; pilih(i, i > kini ? 1 : -1); } if (g) geserKe(+g.dataset.putar); if (x.target.closest('[data-buka]')) buka(); });
  qs('.pilihan').addEventListener('keydown', function (x) { var d = { ArrowRight: 1, ArrowLeft: -1 }[x.key]; if (!d) return; x.preventDefault(); geserKe(d); D.getElementById('pt-' + kini).focus(); });

  /* ---------- 3D menyusul setelah halaman tampil ---------- */
  function jadiStatis() { statis = true; nama.style.top = ''; qs('.foto-statis').style.cssText = ''; if (M) { M.hancur(); M = null; } A.classList.remove('siap'); A.classList.add('statis'); MR.qsa('[data-f]', A).forEach(function (x) { x.inert = false; }); if (kini >= 0) info(); gulir(); }
  var diminta = false; function muat() { if (statis) return; if (M || !daftar.length) return; if (!W.Meja3D) { if (diminta) return; diminta = true; var f = function () { KP.skrip('js/meja3d.js').then(mulai, jadiStatis); }, n = function () { W.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200); }; return D.readyState === 'complete' ? n() : addEventListener('load', n); } mulai(); }
  var t0 = Date.now(), tunda = 0, namaM = '';
  function mulai() { if (M || statis || !daftar.length) return; clearTimeout(tunda); var tunggu = data ? 0 : t0 + 2500 - Date.now(); if (tunggu > 0) { tunda = setTimeout(mulai, tunggu); return; } // data usaha ditunggu sebentar (nama dicetak di kotak), lalu jalan tanpa itu
    try { (D.fonts ? D.fonts.load("800 60px 'Bricolage Grotesque'") : Promise.resolve()).then(function () { if (M || statis) return; try { namaM = data ? data.set.USAHA_NAMA : 'KateringPro'; M = W.Meja3D.buat(kanvas, daftar, { nama: namaM, ringan: hp(), saatGambar: function (u) { M && (M.kini = u); taruhLabel(u); }, saatBerat: jadiStatis }); } catch (x) { return jadiStatis(); } M.ke(kini); fase = -1; gulir(); var ft = qs('.foto-statis'); if (ft.complete && ft.naturalWidth) M.loncat(); A.classList.add('siap'); kanvas.addEventListener('webglcontextlost', function (x) { x.preventDefault(); jadiStatis(); }); }); } catch (x) { jadiStatis(); } }

  lebar = innerWidth; ikatTarik(); if (diam || hemat || innerHeight < 480 || (navigator.deviceMemory && navigator.deviceMemory <= 1) || !gl()) jadiStatis(); daftar = Object.keys(CFG); tab(); pilih(Math.max(0, daftar.indexOf(W.SAJIAN.awal)), 0, true); gulir(); muat(); if (D.fonts) D.fonts.ready.then(pasNama); W.Panggung = { data: function () { return { daftar: daftar, kini: kini, statis: statis, q: q, fase: fase, M: M }; } };
})(window, document);
