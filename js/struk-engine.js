/* ==========================================================================
   struk-engine.js — mesin template STRUK & RESI thermal 58/80 mm (portabel)
   Template teks berdirektif → baris siap cetak → HTML / teks / PNG / ESC/POS.
     [C] tengah [R] kanan [L] kiri [B] tebal [2] huruf 2x [H] tinggi 2x
     [LR]kiri||kanan  [-] [=] garis  [BOX] blok sorot  [FEED] baris kosong  [CUT] potong
     [LOGO] logo  [QR]isi (kosong = {{URL_VERIFIKASI}})  [BAR]isi (barcode Code128)
     {{KUNCI|pengubah}}  {{#ITEM}}…{{/ITEM}}  {{?KUNCI}}…{{/KUNCI}}  // komentar
   QR butuh qrcode-generator (global `qrcode`). Tanpa dependensi lain.
   ========================================================================== */
var StrukEngine = (function () {
  'use strict';
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  /** Formatter & hook lingkungan — timpa lewat StrukEngine.atur({...}) agar seragam dengan app induk. */
  var F = {
    angka: function (n) { n = Number(n); return isFinite(n) ? n.toLocaleString('id-ID', { maximumFractionDigits: 2 }) : '0'; },
    rp: function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-' : '') + 'Rp ' + F.angka(Math.abs(n)); },
    tgl: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : String(s || ''); },
    kanvas: function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
    gambar: function (src) { return new Promise(function (r) { if (!src) return r(null); var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { r(im); }; im.onerror = function () { r(null); }; im.src = src; }); }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ulang(ch, n) { return n > 0 ? new Array(n + 1).join(ch) : ''; }

  /* ---------------- template → baris ---------------- */
  function kosong(v) { return v === undefined || v === null || v === '' || v === 0 || v === '0' || (Array.isArray(v) && !v.length); }
  function terbilang(n) {
    n = Math.floor(Math.abs(Number(n) || 0)); var s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    function t(x) { if (x < 12) return s[x]; if (x < 20) return t(x - 10) + ' belas'; if (x < 100) return t(Math.floor(x / 10)) + ' puluh ' + t(x % 10); if (x < 200) return 'seratus ' + t(x - 100); if (x < 1000) return t(Math.floor(x / 100)) + ' ratus ' + t(x % 100); if (x < 2000) return 'seribu ' + t(x - 1000); if (x < 1e6) return t(Math.floor(x / 1000)) + ' ribu ' + t(x % 1000); if (x < 1e9) return t(Math.floor(x / 1e6)) + ' juta ' + t(x % 1e6); if (x < 1e12) return t(Math.floor(x / 1e9)) + ' miliar ' + t(x % 1e9); return t(Math.floor(x / 1e12)) + ' triliun ' + t(x % 1e12); }
    return n === 0 ? 'nol' : t(n).replace(/\s+/g, ' ').trim();
  }
  /** Pengubah berantai: {{TOTAL|kosong0|rp|bawaan:-}} */
  function ubah(v, peng) {
    v = v === undefined || v === null ? '' : v;
    String(peng || '').split('|').forEach(function (p) {
      var i = p.indexOf(':'), nm = (i < 0 ? p : p.slice(0, i)).trim().toLowerCase(), arg = i < 0 ? '' : p.slice(i + 1);   // spasi di argumen dipertahankan (awal:WA )
      if (!nm) return;
      if (nm === 'bawaan' || nm === 'default') { if (String(v) === '') v = arg; }
      else if (nm === 'kosong0') { if (Number(v) === 0) v = ''; }
      else if (nm === 'kapital' || nm === 'upper') v = String(v).toUpperCase();
      else if (nm === 'kecil' || nm === 'lower') v = String(v).toLowerCase();
      else if (nm === 'judul') v = String(v).toLowerCase().replace(/(^|\s)\S/g, function (h) { return h.toUpperCase(); });
      else if (nm === 'rp' || nm === 'rupiah') v = String(v) === '' ? '' : F.rp(v);
      else if (nm === 'angka' || nm === 'ribuan') v = String(v) === '' ? '' : F.angka(v);
      else if (nm === 'terbilang') v = terbilang(v) + (arg === 'rupiah' ? ' rupiah' : '');
      else if (nm === 'potong') { var n = Number(arg) || 20; if (String(v).length > n) v = String(v).slice(0, n); }
      else if (nm === 'tgl' || nm === 'tanggal') v = F.tgl(String(v));
      else if (nm === 'awal') { if (String(v) !== '') v = arg + v; }
      else if (nm === 'akhir') { if (String(v) !== '') v = v + arg; }
    });
    return String(v);
  }
  /** Isi penanda dalam satu baris (termasuk {{?X}}…{{/X}} sebaris). */
  function isiBaris(s, data) {
    var guard = 0;
    while (/\{\{\s*\?/.test(s) && guard++ < 20) {
      s = s.replace(/\{\{\s*\?\s*([A-Za-z][\w.]*)\s*\}\}([\s\S]*?)\{\{\s*\/\s*\1\s*\}\}/i, function (m, k, isi) { return kosong(data[k.toUpperCase()]) ? '' : isi; });
      if (!/\{\{\s*\?\s*([A-Za-z][\w.]*)\s*\}\}[\s\S]*?\{\{\s*\/\s*\1\s*\}\}/i.test(s)) s = s.replace(/\{\{\s*[?\/]\s*[A-Za-z][\w.]*\s*\}\}/g, '');
    }
    return s.replace(/\{\{\s*([A-Za-z][\w.]*)\s*(?:\|([^}]*))?\}\}/g, function (m, k, peng) { return ubah(data[k.toUpperCase()], peng); });
  }
  var RE_DIR = /^\s*\[(LR|LOGO|BOX|CUT|FEED|QR|BAR|C|R|L|B|2|H|-|=)\]/i;
  function proses(lines, data, out) {
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i], tr = ln.trim();
      if (/^\/\//.test(tr)) continue;
      var mb = tr.match(/^\{\{\s*#\s*([A-Za-z]\w*)\s*\}\}$/), mc = tr.match(/^\{\{\s*\?\s*([A-Za-z][\w.]*)\s*\}\}$/);
      if (mb || mc) {                                       // blok berulang / bersyarat multi-baris (boleh bersarang)
        var key = (mb || mc)[1].toUpperCase(), kE = key.replace(/\./g, '\\.'), dalam = 0, j = i + 1, isi = [];
        for (; j < lines.length; j++) {
          var t2 = lines[j].trim();
          if (new RegExp('^\\{\\{\\s*[#?]\\s*' + kE + '\\s*\\}\\}$', 'i').test(t2)) dalam++;
          if (new RegExp('^\\{\\{\\s*\\/\\s*' + kE + '\\s*\\}\\}$', 'i').test(t2)) { if (!dalam) break; dalam--; }
          isi.push(lines[j]);
        }
        if (mb) (data[key] || []).forEach(function (it, idx) { var d2 = Object.assign({}, data); Object.keys(it).forEach(function (k) { d2[key + '.' + k.toUpperCase()] = it[k]; }); d2.NO = idx + 1; d2[key + '.NO'] = d2[key + '.NO'] || idx + 1; proses(isi, d2, out); });
        else if (!kosong(data[key])) proses(isi, data, out);
        i = j; continue;
      }
      var dir = {}, m, rest = ln;
      while ((m = rest.match(RE_DIR))) { dir[m[1].toUpperCase()] = true; rest = rest.slice(m[0].length); }
      var adaPenanda = /\{\{/.test(rest), teks = isiBaris(rest, data);
      if (dir.QR) { out.push({ qr: teks.trim() || data.URL_VERIFIKASI || '' }); continue; }
      if (dir.BAR) { out.push({ bar: teks.trim() }); continue; }
      if (dir.LOGO) { out.push({ logo: true }); continue; }
      if (dir.CUT) { out.push({ cut: true }); continue; }
      if (dir.FEED) { out.push({ t: '' }); continue; }
      if (dir['-'] || dir['=']) { out.push({ sep: dir['-'] ? '-' : '=' }); continue; }
      if (adaPenanda && !teks.replace(/\|\|/g, '').trim()) continue;   // baris berpenanda yang hasilnya kosong → dibuang
      out.push({ t: teks, al: dir.C ? 'c' : dir.R ? 'r' : 'l', b: !!dir.B, x2: !!dir['2'], h2: !!dir.H, lr: !!dir.LR, box: !!dir.BOX });
    }
    return out;
  }
  function potongKata(s, w) {
    s = String(s); if (s.length <= w) return [s];
    var out = [], cur = '';
    s.split(/(\s+)/).forEach(function (kt) {
      if ((cur + kt).length <= w) { cur += kt; return; }
      if (cur.trim()) out.push(cur.replace(/\s+$/, ''));
      cur = kt.replace(/^\s+/, '');
      while (cur.length > w) { out.push(cur.slice(0, w)); cur = cur.slice(w); }
    });
    if (cur.trim()) out.push(cur.replace(/\s+$/, ''));
    return out.length ? out : [''];
  }
  function bungkus(r, w) {
    if (!r.lr) return potongKata(r.t, w);
    var p = r.t.split('||'), kiri = (p[0] || '').replace(/\s+$/, ''), kanan = (p.slice(1).join(' ') || '').trim();
    if (kiri.length + kanan.length + 1 <= w) return [kiri + ulang(' ', w - kiri.length - kanan.length) + kanan];
    var baris = potongKata(kiri, w), akhir = baris[baris.length - 1];
    if (akhir.length + kanan.length + 1 <= w) baris[baris.length - 1] = akhir + ulang(' ', w - akhir.length - kanan.length) + kanan;
    else baris.push(ulang(' ', Math.max(0, w - kanan.length)) + kanan.slice(0, w));
    return baris;
  }
  /**
   * Render template → { lines, kolom, logo }.
   * opsi: { qr:true, logo:true, logoUrl:'', barcode:true }
   */
  function render(isi, data, kolom, opsi) {
    opsi = opsi || {}; kolom = Math.max(16, Math.min(64, Number(kolom) || 32));
    var raw = proses(String(isi || '').split(/\r?\n/), data || {}, []), out = [];
    raw.forEach(function (r) {
      if (r.qr !== undefined) { if (opsi.qr !== false && r.qr) out.push(r); return; }
      if (r.bar !== undefined) { if (opsi.barcode !== false && r.bar) out.push(r); return; }
      if (r.logo) { if (opsi.logo !== false && opsi.logoUrl) out.push(r); return; }
      if (r.cut) { out.push(r); return; }
      if (r.sep) { out.push({ t: ulang(r.sep, kolom), al: 'l', sep: true }); return; }
      var w = r.x2 ? Math.floor(kolom / 2) : kolom;
      bungkus(r, w).forEach(function (t) { out.push(Object.assign({}, r, { t: t, lr: false, al: r.lr ? 'l' : r.al })); });
    });
    return { lines: out, kolom: kolom, logo: opsi.logoUrl || '' };
  }

  /* ---------------- QR & barcode Code128 ---------------- */
  function qr(teks) { if (typeof qrcode === 'undefined' || !teks) return null; try { var q = qrcode(0, 'M'); q.addData(String(teks)); q.make(); return q; } catch (e) { return null; } }
  function qrDataUrl(teks, sel) { var q = qr(teks); return q ? q.createDataURL(sel || 4, 2) : ''; }
  var C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');
  /** Code128 (set B; angka genap ≥4 digit → set C, ganjil → C + 1 digit B). Hasil: pola modul '1101…' (1 = batang). */
  function code128(teks) {
    teks = String(teks || '').replace(/[^\x20-\x7E]/g, ''); if (!teks) return '';
    var nilai;
    if (/^\d{4,}$/.test(teks)) {
      nilai = [105]; var n = teks.length - teks.length % 2;
      for (var i = 0; i < n; i += 2) nilai.push(+teks.substr(i, 2));
      if (n < teks.length) nilai.push(100, teks.charCodeAt(n) - 32);
    } else nilai = [104].concat(teks.split('').map(function (c) { return c.charCodeAt(0) - 32; }));
    var cek = nilai[0]; for (var k = 1; k < nilai.length; k++) cek += k * nilai[k];
    nilai.push(cek % 103, 106);
    return nilai.map(function (v) { return C128[v].split('').map(function (w, j) { return ulang(j % 2 ? '0' : '1', +w); }).join(''); }).join('');
  }
  function barcodeDataUrl(teks, modul, tinggi) {
    var pola = code128(teks); if (!pola) return '';
    modul = modul || 2; tinggi = tinggi || 56;
    var cv = F.kanvas((pola.length + 20) * modul, tinggi), cx = cv.getContext('2d');
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, tinggi); cx.fillStyle = '#000';
    for (var i = 0; i < pola.length; i++) if (pola[i] === '1') cx.fillRect((i + 10) * modul, 0, modul, tinggi);
    return cv.toDataURL('image/png');
  }

  /* ---------------- keluaran: HTML, teks, ukuran ---------------- */
  function html(hasil) {
    return '<div class="paper ' + (hasil.kolom > 40 ? 'w80' : 'w58') + '">' + hasil.lines.map(function (l) {
      if (l.qr !== undefined) return '<div class="qr"><img alt="QR" src="' + qrDataUrl(l.qr) + '"></div>';
      if (l.bar !== undefined) return '<div class="bar"><img alt="' + esc(l.bar) + '" src="' + barcodeDataUrl(l.bar, 2, 56) + '"></div>';
      if (l.logo) return '<div class="logo"><img alt="" src="' + esc(hasil.logo) + '"></div>';
      if (l.cut) return '<div class="cutline"></div>';
      var cls = 'ln' + (l.al === 'c' ? ' c' : l.al === 'r' ? ' r' : '') + (l.b ? ' b' : '') + (l.x2 ? ' x2' : '') + (l.h2 ? ' h2' : '') + (l.box ? ' box' + (/BATAL|GAGAL|RETUR/i.test(l.t) ? ' batal' : '') : '');
      return '<span class="' + cls + '">' + (esc(l.t) || '&nbsp;') + '</span>';
    }).join('') + '</div>';
  }
  function teks(hasil) {
    return hasil.lines.filter(function (l) { return l.t !== undefined; }).map(function (l) {
      var w = l.x2 ? Math.floor(hasil.kolom / 2) : hasil.kolom, t = l.t;
      if (l.al === 'c') t = ulang(' ', Math.floor((w - t.length) / 2)) + t; else if (l.al === 'r') t = ulang(' ', w - t.length) + t;
      return t;
    }).join('\n');
  }
  function panjangCm(hasil) { var cm = 1.2; hasil.lines.forEach(function (l) { cm += l.qr !== undefined ? 3.2 : l.bar !== undefined ? 1.4 : l.logo ? 1.6 : l.x2 || l.h2 ? 0.62 : 0.34; }); return Math.round(cm * 10) / 10; }

  /* ---------------- PNG (bagikan / arsip) ---------------- */
  function png(hasil) {
    var cw = 11, lh = 20, pad = 18, w = hasil.kolom * cw + pad * 2, tinggi = pad * 2;
    hasil.lines.forEach(function (l) { tinggi += l.qr !== undefined ? 170 : l.bar !== undefined ? 76 : l.logo ? 80 : l.cut ? 12 : (l.x2 || l.h2 ? lh * 1.5 : lh); });
    var cv = F.kanvas(w * 2, tinggi * 2), cx = cv.getContext('2d'), y = pad, tugas = [];
    cx.scale(2, 2); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, tinggi); cx.textBaseline = 'top';
    hasil.lines.forEach(function (l) {
      if (l.qr !== undefined) { var yq = y; tugas.push(F.gambar(qrDataUrl(l.qr, 5)).then(function (im) { if (im) cx.drawImage(im, (w - 150) / 2, yq + 8, 150, 150); })); y += 170; return; }
      if (l.bar !== undefined) { var yb = y; tugas.push(F.gambar(barcodeDataUrl(l.bar, 2, 60)).then(function (im) { if (!im) return; var s = Math.min(1, (w - pad * 2) / im.width); cx.drawImage(im, (w - im.width * s) / 2, yb + 6, im.width * s, 60); })); y += 76; return; }
      if (l.logo) { var yl = y; tugas.push(F.gambar(hasil.logo).then(function (im) { if (!im) return; var s = Math.min(160 / im.width, 66 / im.height); cx.drawImage(im, (w - im.width * s) / 2, yl + 4, im.width * s, im.height * s); })); y += 80; return; }
      if (l.cut) { y += 12; return; }
      var besar = l.x2 || l.h2, size = l.x2 ? 26 : l.h2 ? 22 : 17, cww = l.x2 ? cw * 2 : cw, t = l.t, tw = t.length * cww;
      var x = l.al === 'c' ? (w - tw) / 2 : l.al === 'r' ? w - pad - tw : pad;
      cx.font = (l.b ? '700 ' : '500 ') + size + 'px "Courier New", monospace';
      if (l.box) { cx.fillStyle = '#111'; cx.fillRect(pad - 4, y - 2, w - pad * 2 + 8, (besar ? lh * 1.5 : lh) + 2); cx.fillStyle = '#fff'; } else cx.fillStyle = '#111';
      for (var i = 0; i < t.length; i++) cx.fillText(t[i], x + i * cww, y + 1);
      y += besar ? lh * 1.5 : lh;
    });
    return Promise.all(tugas).then(function () { return cv.toDataURL('image/png'); });
  }

  /* ---------------- ESC/POS ---------------- */
  /** Printer thermal murah hanya aman untuk ASCII: buang aksen & simbol. */
  function ascii(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[•·]/g, '-').replace(/[–—]/g, '-').replace(/[✓✔]/g, 'v').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[^\x20-\x7E]/g, ''); }
  /** GS v 0 dari fungsi titik(x,y)→hitam? (lebar w titik, tinggi h), ditengah oleh ESC a 1. */
  function rasterFn(w, h, titik) {
    var lb = Math.ceil(w / 8), data = [0x1D, 0x76, 0x30, 0x00, lb & 255, (lb >> 8) & 255, h & 255, (h >> 8) & 255];
    for (var y = 0; y < h; y++) for (var xb = 0; xb < lb; xb++) { var b = 0; for (var bit = 0; bit < 8; bit++) { var x = xb * 8 + bit; if (x < w && titik(x, y)) b |= (0x80 >> bit); } data.push(b); }
    return data;
  }
  function rasterQr(teks, maxDots) {
    var q = qr(teks); if (!q) return null;
    var n = q.getModuleCount(), tepi = 2, s = Math.max(2, Math.floor(Math.min(maxDots, 240) / (n + tepi * 2))), w = (n + tepi * 2) * s;
    return rasterFn(w, w, function (x, y) { var c = Math.floor(x / s) - tepi, r = Math.floor(y / s) - tepi; return r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c); });
  }
  function rasterBarcode(teks, maxDots, tinggi) {
    var pola = code128(teks); if (!pola) return null;
    var tepi = 10, m = Math.max(1, Math.min(3, Math.floor(maxDots / (pola.length + tepi * 2)))), w = Math.min(maxDots, (pola.length + tepi * 2) * m);
    return rasterFn(w, tinggi || 80, function (x) { var i = Math.floor(x / m) - tepi; return i >= 0 && i < pola.length && pola[i] === '1'; });
  }
  function rasterGambar(img, maxDots, pekat) {
    var w = Math.min(maxDots, img.width), h = Math.round(img.height * w / img.width), cv = F.kanvas(Math.ceil(w / 8) * 8, h), cx = cv.getContext('2d');
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, h); cx.drawImage(img, (cv.width - w) / 2, 0, w, h);
    var px = cx.getImageData(0, 0, cv.width, h).data, ambang = pekat ? 170 : 128;
    return rasterFn(cv.width, h, function (x, y) { var i = (y * cv.width + x) * 4; return px[i + 3] > 100 && (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) < ambang; });
  }
  /**
   * Bangun byte ESC/POS. opsi: { autoCut:true, beep:false, density:'pekat'|'normal' }
   * Hasil: Promise<Uint8Array> (async karena logo harus dimuat dulu).
   */
  function escpos(hasil, opsi) {
    opsi = opsi || {};
    var maxDots = hasil.kolom > 40 ? 576 : 384, bytes = [0x1B, 0x40], antri = Promise.resolve();
    function tulis(s) { s = ascii(s); for (var i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i)); }
    function gambar(r) { if (r) { bytes.push(0x1B, 0x61, 1); Array.prototype.push.apply(bytes, r); bytes.push(0x0A); } }
    hasil.lines.forEach(function (l) {
      antri = antri.then(function () {
        if (l.qr !== undefined) return gambar(rasterQr(l.qr, maxDots));
        if (l.bar !== undefined) return gambar(rasterBarcode(l.bar, maxDots, 80));
        if (l.logo) return F.gambar(hasil.logo).then(function (im) { try { if (im) gambar(rasterGambar(im, Math.min(maxDots, 260), opsi.density !== 'normal')); } catch (e) { /* logo tanpa CORS → dilewati */ } });
        if (l.cut) { bytes.push(0x1B, 0x64, 3); if (opsi.autoCut !== false) bytes.push(0x1D, 0x56, 0x42, 0x00); return; }
        bytes.push(0x1B, 0x61, l.al === 'c' ? 1 : l.al === 'r' ? 2 : 0, 0x1B, 0x45, l.b ? 1 : 0, 0x1D, 0x21, l.x2 ? 0x11 : l.h2 ? 0x01 : 0x00, 0x1D, 0x42, l.box ? 1 : 0);
        tulis(l.t); bytes.push(0x0A);
      });
    });
    return antri.then(function () {
      bytes.push(0x1D, 0x42, 0, 0x1D, 0x21, 0, 0x1B, 0x45, 0, 0x1B, 0x61, 0);
      if (!hasil.lines.some(function (l) { return l.cut; })) { bytes.push(0x1B, 0x64, 4); if (opsi.autoCut !== false) bytes.push(0x1D, 0x56, 0x42, 0x00); }
      if (opsi.beep) bytes.push(0x1B, 0x42, 0x02, 0x02);
      return new Uint8Array(bytes);
    });
  }

  return {
    atur: function (o) { Object.keys(o || {}).forEach(function (k) { F[k] = o[k]; }); return F; }, F: F,
    render: render, html: html, teks: teks, png: png, escpos: escpos, panjangCm: panjangCm,
    ubah: ubah, terbilang: terbilang, kosong: kosong, code128: code128, qrDataUrl: qrDataUrl, barcodeDataUrl: barcodeDataUrl, ascii: ascii, esc: esc,
    kolomUntuk: function (mm, tplLebar) { var k = Number(tplLebar) || (mm === 80 ? 48 : 32); if (mm === 80 && k < 40) k = 48; if (mm !== 80 && k > 40) k = 32; return k; }
  };
})();
if (typeof module !== 'undefined') module.exports = StrukEngine;
