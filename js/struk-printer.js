/* ==========================================================================
   struk-printer.js — pengaturan printer, pilih model, dan jalur cetak
   Jalur: dialog cetak browser (58/80 mm) • Bluetooth langsung ESC/POS (Web Bluetooth)
          • aplikasi RawBT (Android) • PNG • teks/WhatsApp. Butuh struk-engine.js.
   ========================================================================== */
var StrukPrinter = (function () {
  'use strict';
  var E = StrukEngine, LOKAL = 'strukPrinterLokal';
  var BAWAAN = { lebar: 58, hemat: false, headerRingkas: true, logo: true, qr: true, salinan: 1, beep: true, autoCut: true, density: 'pekat', metode: '',
    template58: 'STRUK_58', template80: 'STRUK_80', templateHemat: 'STRUK_58_HEMAT', resi58: 'RESI_58', resi80: 'RESI_80' };
  var KUNCI_LOKAL = ['lebar', 'hemat', 'headerRingkas', 'logo', 'qr', 'salinan', 'beep', 'autoCut', 'density', 'metode'];
  var CADANGAN = { kode: 'CADANGAN', jenis: 'STRUK', nama: 'Cadangan', lebar: 32, isi: '[C][B]{{TOKO_NAMA}}\n[-]\n{{#ITEM}}\n[LR]{{ITEM.NAMA}} {{ITEM.QTY}}||{{ITEM.SUB|angka}}\n{{/ITEM}}\n[-]\n[B][LR]TOTAL||{{TOTAL|rp}}\n[CUT]' };
  /** Konteks dari app induk (isi sekali setelah login/bootstrap). */
  var S = { templates: [], server: {}, logoUrl: '', appUrl: '', onPutus: null };
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /** Bawaan ← default Owner (server) ← pilihan perangkat ini (localStorage) ← opsi sesaat. */
  function pengaturan(tambahan) { return Object.assign({}, BAWAAN, S.server || {}, lsGet(LOKAL) || {}, tambahan || {}); }
  function simpanLokal(st) { var o = {}; KUNCI_LOKAL.forEach(function (k) { if (st[k] !== undefined) o[k] = st[k]; }); lsSet(LOKAL, o); }
  function daftar(jenis) { return (S.templates || []).filter(function (t) { return t.aktif !== false && (!jenis || (t.jenis || 'STRUK') === jenis); }); }
  function template(kode, jenis) { return (S.templates || []).filter(function (t) { return t.kode === kode; })[0] || daftar(jenis)[0] || CADANGAN; }
  function pilihKode(st, jenis) {
    if (st.kode) return st.kode;
    jenis = (jenis || 'STRUK').toUpperCase();
    if (jenis === 'STRUK') return st.lebar === 80 ? st.template80 : (st.hemat ? st.templateHemat : st.template58);
    return st[jenis.toLowerCase() + (st.lebar === 80 ? '80' : '58')] || jenis + '_' + (st.lebar === 80 ? '80' : '58');
  }
  /**
   * Data transaksi (kamus datar + blok ITEM) → hasil siap cetak.
   * opsi: { jenis:'STRUK'|'RESI', kode, lebar, hemat, headerRingkas, logo, qr, … }
   */
  function siapkan(data, opsi) {
    opsi = opsi || {};
    var st = pengaturan(opsi), tpl = template(pilihKode(st, opsi.jenis), (opsi.jenis || 'STRUK').toUpperCase()), kolom = E.kolomUntuk(st.lebar, tpl.lebar);
    if (st.hemat) st.qr = false;
    var d = Object.assign({ HEADER_LENGKAP: st.headerRingkas ? '' : 'YA', HEADER_RINGKAS: st.headerRingkas ? 'YA' : '' }, data || {});
    var h = E.render(tpl.isi, d, kolom, { qr: st.qr, logo: st.logo, logoUrl: S.logoUrl, barcode: true });
    h.tpl = tpl; h.st = st; h.data = d;
    return h;
  }
  function urlVerifikasi(id, kode) { var base = S.appUrl || location.href.split('#')[0]; return base.replace(/#.*$/, '') + '#/v/' + id + '-' + kode; }

  /* ---------------- 1) dialog cetak browser ---------------- */
  function cetakBrowser(hasil, salinan) {
    var mm = hasil.kolom > 40 ? 80 : 58, isi = '';
    for (var i = 0; i < Math.max(1, salinan || 1); i++) isi += (i ? '<div style="page-break-before:always"></div>' : '') + E.html(hasil);
    var css = '@page{size:' + mm + 'mm auto;margin:0}html,body{margin:0;padding:0;background:#fff}' +
      '.paper{width:' + (mm - 6) + 'mm!important;margin:0 auto;padding:3mm 0 6mm!important;font:600 ' + (mm === 80 ? '2.55mm' : '2.6mm') + '/1.35 "Courier New",monospace;color:#000;white-space:pre}' +
      '.ln{display:block}.c{text-align:center}.r{text-align:right}.b{font-weight:900}.x2{font-size:2em;line-height:1.2}.h2{height:2.7em;transform:scaleY(2);transform-origin:top}' +
      '.box{background:#000;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:1mm 0}' +
      '.qr,.bar,.logo{text-align:center;margin:2mm 0}.qr img{width:26mm;height:26mm;image-rendering:pixelated}.bar img{max-width:100%;height:12mm;image-rendering:pixelated}' +
      '.logo img{max-width:30mm;max-height:14mm;filter:grayscale(1)}.cutline{height:4mm}';
    var fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(fr);
    var d = fr.contentDocument; d.open(); d.write('<!doctype html><html><head><meta charset="utf-8"><title>Cetak</title><style>' + css + '</style></head><body>' + isi + '</body></html>'); d.close();
    var imgs = d.images, sisa = imgs.length, jalan = function () { setTimeout(function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { window.print(); } setTimeout(function () { fr.remove(); }, 4000); }, 120); };
    if (!sisa) jalan(); else Array.prototype.forEach.call(imgs, function (im) { if (im.complete) { if (!--sisa) jalan(); } else im.onload = im.onerror = function () { if (!--sisa) jalan(); }; });
  }

  /* ---------------- 2) Bluetooth langsung (Chrome Android/desktop, HTTPS) ---------------- */
  var BT = {
    dev: null, ch: null, nama: '',
    LAYANAN: ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455', '0000ff00-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb', '0000ffe0-0000-1000-8000-00805f9b34fb'],
    didukung: function () { return !!(typeof navigator !== 'undefined' && navigator.bluetooth && window.isSecureContext); },
    terhubung: function () { return !!(this.ch && this.dev && this.dev.gatt && this.dev.gatt.connected); },
    /** Wajib dipanggil dari klik pengguna (aturan Web Bluetooth). */
    hubungkan: function () {
      var self = this;
      if (!this.didukung()) return Promise.reject(new Error('Browser ini belum mendukung Web Bluetooth. Pakai Chrome Android/desktop di HTTPS, atau metode RawBT / dialog cetak.'));
      return navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: self.LAYANAN }).then(function (dev) {
        self.dev = dev; self.nama = dev.name || 'Printer Bluetooth';
        dev.addEventListener('gattserverdisconnected', function () { self.ch = null; if (S.onPutus) S.onPutus(); });
        return dev.gatt.connect();
      }).then(function (srv) { return srv.getPrimaryServices(); }).then(function (svcs) {
        return svcs.reduce(function (p, s) { return p.then(function (hit) { return hit || s.getCharacteristics().then(function (cs) { return cs.filter(function (c) { return c.properties.write || c.properties.writeWithoutResponse; })[0] || null; }); }); }, Promise.resolve(null));
      }).then(function (ch) { if (!ch) throw new Error('Karakteristik tulis printer tidak ditemukan.'); self.ch = ch; lsSet('strukPrinterBT', self.nama); return self.nama; });
    },
    /** Kirim per potongan 180 byte + jeda 18 ms (buffer BLE printer murah kecil). */
    kirim: function (bytes) {
      var self = this; if (!this.ch) return Promise.reject(new Error('Printer belum terhubung.'));
      var p = Promise.resolve();
      for (var i = 0; i < bytes.length; i += 180) (function (c) { p = p.then(function () { return self.ch.writeValueWithoutResponse ? self.ch.writeValueWithoutResponse(c) : self.ch.writeValue(c); }).then(function () { return new Promise(function (r) { setTimeout(r, 18); }); }); })(bytes.slice(i, i + 180));
      return p;
    }
  };

  /* ---------------- 3) RawBT (Android, tanpa Web Bluetooth) ---------------- */
  function rawbt(bytes) {
    var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    location.href = 'intent:base64,' + btoa(s) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
  }

  /**
   * Cetak sesuai metode di pengaturan. Bluetooth/RawBT gagal → otomatis jatuh ke dialog cetak browser.
   * Hasil Promise<{ cara, cadangan?:pesan }>.
   */
  function cetak(hasil, st) {
    st = st || hasil.st || pengaturan();
    var metode = st.metode || (BT.terhubung() ? 'bt' : 'browser'), salinan = Math.max(1, st.salinan || 1);
    if (metode !== 'bt' && metode !== 'rawbt') { API.cetakBrowser(hasil, salinan); return Promise.resolve({ cara: 'browser' }); }
    var siap = metode === 'bt' && !BT.terhubung() ? BT.hubungkan() : Promise.resolve();
    return siap.then(function () { return E.escpos(hasil, st); }).then(function (bytes) {
      if (metode === 'rawbt') { var semua = new Uint8Array(bytes.length * salinan); for (var i = 0; i < salinan; i++) semua.set(bytes, i * bytes.length); API.rawbt(semua); return { cara: 'rawbt' }; }
      var p = Promise.resolve(); for (var j = 0; j < salinan; j++) p = p.then(function () { return BT.kirim(bytes); });
      return p.then(function () { return { cara: 'bt' }; });
    }).then(null, function (e) {
      if (/cancel/i.test(e && e.message)) throw e;            // pengguna menutup pemilih perangkat
      API.cetakBrowser(hasil, salinan); return { cara: 'browser', cadangan: e.message };
    });
  }
  function tes(st, judul) {
    st = st || pengaturan(); var kolom = st.lebar === 80 ? 48 : 32;
    return cetak({ lines: [{ t: 'TES PRINTER ' + (judul || '') + ' OK', al: 'c', b: true }, { t: new Date().toLocaleString('id-ID'), al: 'c' }, { t: new Array(kolom + 1).join('-'), al: 'l' }, { cut: true }], kolom: kolom, logo: '' }, st);
  }

  /* ---------------- 4) WhatsApp ---------------- */
  /** Struk apa adanya dalam blok monospace WA (```), kolom tetap rapi di HP. */
  function waMonospace(hasil, judul, link) { return (judul ? '*' + judul + '*\n' : '') + '```\n' + E.teks(hasil) + '\n```' + (link ? '\n' + link : ''); }
  function hp62(n) { n = String(n || '').replace(/\D/g, ''); return n.replace(/^0/, '62').replace(/^8/, '628'); }
  function bukaWa(nomor, teks) { window.open('https://wa.me/' + hp62(nomor) + '?text=' + encodeURIComponent(teks), '_blank', 'noopener'); }

  var API = {
    pasang: function (o) { Object.keys(o || {}).forEach(function (k) { S[k] = o[k]; }); return S; }, S: S, BAWAAN: BAWAAN,
    pengaturan: pengaturan, simpanLokal: simpanLokal, daftar: daftar, template: template, pilihKode: pilihKode, siapkan: siapkan, urlVerifikasi: urlVerifikasi,
    cetak: cetak, cetakBrowser: cetakBrowser, BT: BT, rawbt: rawbt, tes: tes, waMonospace: waMonospace, hp62: hp62, bukaWa: bukaWa
  };
  return API;   // cetakBrowser / rawbt / BT bisa ditimpa app induk (mis. jembatan aplikasi Android sendiri)
})();
if (typeof module !== 'undefined') module.exports = StrukPrinter;
