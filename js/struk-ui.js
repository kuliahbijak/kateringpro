/* ==========================================================================
   struk-ui.js — jendela Pratinjau & Cetak, Editor Model, Pengaturan Printer
   Vanilla JS + CSS sendiri (awalan sk-). Warna aksen: --sk-aksen (default --primary).
   Butuh struk-engine.js + struk-printer.js. Komunikasi server lewat opsi.aksi(nama, data)
   → Promise<{success, data, message}> (bungkus fungsi api() app induk).
   ========================================================================== */
var StrukUI = (function () {
  'use strict';
  var E = StrukEngine, P = StrukPrinter, esc = E.esc;
  var CSS = ':root{--sk-aksen:var(--primary,#0d4f4f)}' +
    '.sk-ov,.sk-card,.sk-seg,.sk-chips,.sk-toast{color-scheme:light;color:#1f2937}.sk-seg button,.sk-chips button,.sk-kamus button,.sk-in,.sk-f select,.sk-f input{color:#1f2937}' +   /* komponen kit selalu terang & terbaca walau app induk bertema gelap */
    '.sk-ov{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:12px}' +
    '.sk-box{background:#fff;border-radius:16px;width:min(1080px,100%);max-height:94vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.3);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2937}' +
    '.sk-box.kecil{width:min(560px,100%)}.sk-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid #e5e7eb}.sk-head h3{margin:0;font-size:17px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.sk-x{border:0;background:#f3f4f6;border-radius:8px;width:34px;height:34px;font-size:18px;cursor:pointer}' +
    '.sk-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:0;overflow:hidden}.sk-isi{padding:18px;overflow:auto}' +
    '.sk-kiri{background:#eef2f7;padding:20px;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:10px}.sk-kanan{padding:18px;overflow:auto;display:flex;flex-direction:column;gap:12px;min-width:0}.sk-kiri,.sk-ed>*,.sk-grid>*{min-width:0}' +
    '.sk-seg{display:flex;background:#f3f4f6;border-radius:10px;padding:3px}.sk-seg button{flex:1;border:0;background:transparent;padding:8px;border-radius:8px;cursor:pointer;font:600 13.5px system-ui}' +
    '.sk-seg button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12);color:var(--sk-aksen)}' +
    '.sk-f>span{display:block;font-size:11.5px;font-weight:700;color:#6b7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em}' +
    '.sk-f select,.sk-f input,.sk-in{width:100%;max-width:100%;min-width:0;box-sizing:border-box;text-overflow:ellipsis;padding:9px 10px;border:1px solid #d1d5db;border-radius:9px;font:inherit;background:#fff}' +
    '.sk-cek{display:flex;gap:8px;align-items:center;cursor:pointer;font-size:13.5px}.sk-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '.sk-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:9px 12px;font:600 13.5px system-ui;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;color:#1f2937}' +
    '.sk-btn.utama{background:var(--sk-aksen);border-color:var(--sk-aksen);color:#fff;padding:12px;font-size:15px}.sk-btn.kecil{padding:6px 10px;font-size:12.5px}.sk-btn.bahaya{color:#b91c1c}.sk-btn[disabled]{opacity:.6;cursor:wait}' +
    '.sk-dev{border:1px solid #e5e7eb;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}.sk-st{font-size:12px;font-weight:700;padding:3px 8px;border-radius:99px;background:#dcfce7;color:#166534}.sk-st.warn{background:#fef3c7;color:#92400e}' +
    '.sk-meta{font-size:12.5px;color:#4b5563;text-align:center}.sk-muted{color:#6b7280;font-size:12.5px}.sk-card{border:1px solid #e5e7eb;border-radius:14px;padding:16px;background:#fff}' +
    '.sk-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111827;color:#fff!important;padding:10px 16px;border-radius:10px;z-index:10000;font:14px system-ui;max-width:90vw}.sk-toast.err{background:#b91c1c}' +
    '.paper{background:#fffefb;box-shadow:0 8px 24px -8px rgba(0,0,0,.3);padding:18px 14px 22px;font:12.5px/1.45 "Courier New",ui-monospace,monospace;color:#111;white-space:pre;flex:none}' +
    '.paper.w58{width:calc(32ch + 28px)}.paper.w80{width:calc(48ch + 28px);font-size:12px}.paper .ln{display:block;min-height:1.45em}.paper .c{text-align:center}.paper .r{text-align:right}.paper .b{font-weight:800}' +
    '.paper .x2{font-size:2em;line-height:1.2}.paper .h2{height:2.9em;transform:scaleY(2);transform-origin:top}.paper .box{background:#111;color:#fff;border-radius:3px;padding:3px 0;margin:3px 0}.paper .box.batal{background:#b91c1c}' +
    '.paper .qr,.paper .bar,.paper .logo{display:flex;justify-content:center;margin:6px 0}.paper .qr img{width:112px;height:112px;image-rendering:pixelated}.paper .bar img{max-width:100%;height:48px;image-rendering:pixelated}' +
    '.paper .logo img{max-width:120px;max-height:56px;filter:grayscale(1) contrast(1.3)}.paper .cutline{border-top:1px dashed #9ca3af;margin:10px -14px}' +
    '.sk-ed{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:start}' +
    '.sk-kode{width:100%;box-sizing:border-box;min-height:380px;font:12.8px/1.55 ui-monospace,Consolas,monospace;white-space:pre;overflow:auto;tab-size:2;background:#0f172a;color:#e2e8f0;border-radius:12px;padding:12px;border:0;resize:vertical}' +
    '.sk-kamus{max-height:260px;overflow:auto;border:1px solid #e5e7eb;border-radius:10px}.sk-kamus button{display:flex;gap:8px;width:100%;border:0;border-bottom:1px solid #f1f5f9;background:#fff;padding:7px 10px;text-align:left;font-size:12.5px;cursor:pointer}' +
    '.sk-kamus button:hover{background:#f8fafc}.sk-kamus code,.sk-pand code{color:var(--sk-aksen);font-weight:700;white-space:nowrap}.sk-kamus button[hidden]{display:none}.sk-kamus .grow{flex:1}' +
    '.sk-chips{display:flex;flex-wrap:wrap;gap:6px}.sk-chips button{border:1px solid #d1d5db;background:#fff;border-radius:99px;padding:6px 12px;cursor:pointer;font-size:13px}.sk-chips button.on{background:var(--sk-aksen);color:#fff;border-color:var(--sk-aksen)}.sk-seg button.on{color:var(--sk-aksen)}' +
    '.sk-pr{background:#eef2f7;border-radius:12px;padding:16px;display:flex;justify-content:center;align-items:flex-start;max-height:60vh;overflow:auto}.sk-pand{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;font-size:12.5px;margin-top:8px}' +
    '@media(max-width:760px){.sk-body{grid-template-columns:minmax(0,1fr);overflow:auto}.sk-ed,.sk-pand{grid-template-columns:minmax(0,1fr)}.sk-ov{padding:0}.sk-box{border-radius:0}.sk-kiri{order:2}.sk-box{max-height:100vh}.paper.w80{transform:scale(.8);transform-origin:top center}}';
  var DIREKTIF = [['[C] [R] [L]', 'Rata tengah / kanan / kiri'], ['[B]', 'Tebal'], ['[2]', 'Huruf 2× (pakai setengah kolom)'], ['[H]', 'Tinggi 2×'], ['[LR]kiri||kanan', 'Kiri & kanan satu baris'],
    ['[-] / [=]', 'Garis pemisah'], ['[BOX]', 'Blok sorot (putih di atas hitam)'], ['[QR]isi', 'QR (kosong = URL verifikasi)'], ['[BAR]isi', 'Barcode Code128 (nomor resi)'], ['[LOGO]', 'Logo usaha'],
    ['[FEED] / [CUT]', 'Baris kosong / potong kertas'], ['{{#ITEM}} … {{/ITEM}}', 'Ulang per item'], ['{{?KUNCI}} … {{/KUNCI}}', 'Tampil bila ada nilainya'],
    ['{{TOTAL|rp}}', 'Pengubah: rp, angka, kapital, kecil, judul, tgl, terbilang, potong:20, bawaan:-, kosong0, awal:, akhir:'], ['// komentar', 'Baris diabaikan']];
  var K_UMUM = [['TOKO_NAMA', 'Nama usaha', 'Toko Contoh Jaya'], ['TOKO_ALAMAT', 'Alamat usaha', 'Jl. Merdeka 10, Bandung'], ['TOKO_WA', 'WA usaha', '0812-3456-7890'], ['TANGGAL', 'Tanggal', '12-10-2026'], ['JAM', 'Jam', '10:15:22'],
    ['STATUS', 'Status (teks)', 'LUNAS (TUNAI)'], ['CATATAN', 'Catatan', ''], ['HASH', 'Sidik pendek', 'sha256:7f8b92c4…'], ['URL_VERIFIKASI', 'Isi QR verifikasi', 'https://…/#/v/…'], ['HEADER_LENGKAP', 'YA bila header lengkap', 'YA'], ['HEADER_RINGKAS', 'YA bila header ringkas', ''], ['PESAN_KAKI', 'Pesan penutup', 'Terima kasih!']];
  var KAMUS = {
    STRUK: { kunci: K_UMUM.concat([['NOTA', 'Nomor nota', 'INV-261012-0007'], ['KASIR', 'Kasir', 'Siti'], ['PELANGGAN', 'Pelanggan', 'Bu Ratna'], ['JUMLAH_ITEM', 'Jumlah item', 2], ['SUBTOTAL', 'Subtotal', 127500], ['DISKON', 'Diskon', 2500], ['PAJAK', 'Pajak', 0], ['PAJAK_LABEL', 'Label pajak', 'PPN 11%'],
      ['ONGKIR', 'Ongkos kirim', 0], ['TOTAL', 'Total', 125000], ['METODE', 'Metode bayar', 'Tunai'], ['DITERIMA', 'Uang diterima', 150000], ['KEMBALI', 'Kembalian', 25000], ['DP', 'Uang muka', 0], ['SISA', 'Sisa tagihan', 0], ['JATUH_TEMPO', 'Jatuh tempo', ''],
      ['LUNAS', 'YA bila lunas', 'YA'], ['TEMPO', 'YA bila tempo/hutang', ''], ['BATAL', 'YA bila batal', '']]), blok: { ITEM: { NO: 'No', NAMA: 'Nama', VARIAN: 'Varian/grade', SKU: 'SKU', QTY: 'Jumlah', SATUAN: 'Satuan', HARGA: 'Harga', SUB: 'Subtotal' } } },
    RESI: { kunci: K_UMUM.concat([['RESI', 'Nomor resi (barcode)', 'KCX2610120000123'], ['KODE_RUTE', 'Kode rute/sortir', 'SUB-JKT'], ['LAYANAN', 'Layanan', 'Reguler'], ['ESTIMASI', 'Estimasi tiba', '2-3 hari'], ['PETUGAS', 'Petugas', 'Rudi'],
      ['PENGIRIM', 'Pengirim', 'CV Maju'], ['PENGIRIM_HP', 'HP pengirim', '0812…'], ['PENERIMA', 'Penerima', 'Andi'], ['PENERIMA_HP', 'HP penerima', '0857…'], ['PENERIMA_ALAMAT', 'Alamat penerima', 'Jl. …'], ['KOTA_TUJUAN', 'Kota tujuan', 'Jakarta Barat'],
      ['BERAT', 'Berat kg', 2.5], ['KOLI', 'Jumlah koli', 1], ['DIMENSI', 'Dimensi', '30x20x15'], ['ISI', 'Isi paket', 'Pakaian'], ['ONGKIR', 'Ongkir', 24000], ['ASURANSI', 'Asuransi', 0], ['BIAYA_LAIN', 'Biaya lain', 0], ['TOTAL', 'Total bayar', 24000],
      ['METODE', 'Metode bayar', 'Tunai'], ['COD', 'YA bila COD', ''], ['NILAI_COD', 'Nilai COD', 0], ['URL_LACAK', 'Isi QR lacak', 'https://…/lacak/…']]), blok: { ITEM: { NO: 'No', NAMA: 'Barang', QTY: 'Jumlah', SATUAN: 'Satuan' } } }
  };
  var TOKO = { TOKO_NAMA: 'Toko Contoh Jaya', TOKO_ALAMAT: 'Jl. Merdeka No. 10, Bandung', TOKO_WA: '0812-3456-7890', TANGGAL: '12-10-2026', JAM: '10:15:22', HASH: 'sha256:7f8b92c4b8109d3112dcfb87e248aa01', URL_VERIFIKASI: 'https://contoh.github.io/app/#/v/INV-261012-0007-K7Q2M9XW4P' };
  var ITEMS = [{ NAMA: 'Kopi Susu Gula Aren', VARIAN: 'Large', QTY: 2, SATUAN: 'cup', HARGA: 28000, SUB: 56000 }, { NAMA: 'Roti Bakar Cokelat Keju', QTY: 1, SATUAN: 'porsi', HARGA: 71500, SUB: 71500 }];
  var CONTOH = {
    STRUK: {
      Lunas: Object.assign({}, TOKO, { NOTA: 'INV-261012-0007', KASIR: 'Siti Rahmawati', PELANGGAN: 'Bu Ratna', ITEM: ITEMS, JUMLAH_ITEM: 2, SUBTOTAL: 127500, DISKON: 2500, TOTAL: 125000, METODE: 'Tunai', DITERIMA: 150000, KEMBALI: 25000, STATUS: 'LUNAS (TUNAI)', LUNAS: 'YA' }),
      Tempo: Object.assign({}, TOKO, { NOTA: 'INV-261012-0008', KASIR: 'Siti Rahmawati', PELANGGAN: 'Resto Nusantara', ITEM: ITEMS, JUMLAH_ITEM: 2, SUBTOTAL: 127500, TOTAL: 127500, METODE: 'Tempo', DP: 50000, SISA: 77500, JATUH_TEMPO: '19 Okt 2026', STATUS: 'TEMPO - BELUM LUNAS', TEMPO: 'YA' }),
      Batal: Object.assign({}, TOKO, { NOTA: 'INV-261012-0009', KASIR: 'Siti Rahmawati', ITEM: ITEMS.slice(0, 1), JUMLAH_ITEM: 1, SUBTOTAL: 56000, TOTAL: 56000, METODE: 'Tunai', STATUS: 'DIBATALKAN', BATAL: 'YA' })
    },
    RESI: {
      COD: Object.assign({}, TOKO, { TOKO_NAMA: 'Kirim Cepat Express', RESI: 'KCX2610120000123', KODE_RUTE: 'BDG-JKT', LAYANAN: 'Reguler', ESTIMASI: '2-3 hari', PETUGAS: 'Rudi', PENGIRIM: 'CV Maju Makmur', PENGIRIM_HP: '0812-0000-1111', PENERIMA: 'Andi Pratama', PENERIMA_HP: '0857-2222-3333',
        PENERIMA_ALAMAT: 'Jl. Kebon Jeruk Raya No. 27, RT 03/RW 05', KOTA_TUJUAN: 'Jakarta Barat', BERAT: 2.5, KOLI: 1, DIMENSI: '30x20x15', ISI: 'Pakaian', ONGKIR: 24000, ASURANSI: 2000, TOTAL: 26000, METODE: 'Tunai', COD: 'YA', NILAI_COD: 350000, STATUS: 'ONGKIR DIBAYAR', URL_LACAK: 'https://contoh.id/lacak/KCX2610120000123' }),
      Reguler: Object.assign({}, TOKO, { TOKO_NAMA: 'Kirim Cepat Express', RESI: '2610120000124', LAYANAN: 'Kilat', PETUGAS: 'Rudi', PENGIRIM: 'Toko Contoh Jaya', PENERIMA: 'Bu Sari', PENERIMA_HP: '0811-4444-5555', PENERIMA_ALAMAT: 'Perum Griya Asri C-12', KOTA_TUJUAN: 'Cimahi',
        BERAT: 1, KOLI: 1, ONGKIR: 12000, TOTAL: 12000, METODE: 'QRIS', STATUS: 'LUNAS', URL_LACAK: 'https://contoh.id/lacak/2610120000124', ITEM: [{ NAMA: 'Kopi bubuk 250 g', QTY: 2, SATUAN: 'pak' }] })
    }
  };

  /* ---------------- utilitas ---------------- */
  function pasangCss() { if (document.getElementById('skCss')) return; var s = document.createElement('style'); s.id = 'skCss'; s.textContent = CSS; document.head.appendChild(s); }
  function buat(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  function toastBawaan(judul, isi, jenis) { var t = buat('<div class="sk-toast' + (jenis === 'err' ? ' err' : '') + '"><b>' + esc(judul) + '</b>' + (isi ? ' — ' + esc(isi) : '') + '</div>'); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function salin(teks) { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(teks); var ta = document.createElement('textarea'); ta.value = teks; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); return Promise.resolve(); }
  function unduh(nama, url) { var a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); }
  function sibuk(b, on, teks) { if (on) { b._t = b.innerHTML; b.disabled = true; b.textContent = teks || 'Memproses…'; } else { b.disabled = false; if (b._t) b.innerHTML = b._t; } }
  function modalKecil(judul, isi) {
    pasangCss(); var ov = buat('<div class="sk-ov"><div class="sk-box kecil"><div class="sk-head"><h3>' + esc(judul) + '</h3><button class="sk-x" data-x aria-label="Tutup">×</button></div><div class="sk-isi">' + isi + '</div></div></div>');
    var tutup = function () { ov.remove(); }; ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-x]')) tutup(); }); document.body.appendChild(ov); return { el: ov, tutup: tutup };
  }

  /* ================= 1) PRATINJAU & CETAK ================= */
  /**
   * opsi: { data, jenis:'STRUK'|'RESI', judul, nomor, waNomor, waLink, wa(hasil) (opsional, ganti kirim WA bawaan),
   *         opsi:{lebar:80,…} (paksa sesaat), setelahSimpan:bool, onBaru(), onTutup(), toast(judul,isi,jenis) }
   */
  function pratinjau(o) {
    pasangCss(); o = o || {};
    var jenis = (o.jenis || 'STRUK').toUpperCase(), toast = o.toast || toastBawaan, st = P.pengaturan(o.opsi), hasil;
    var cek = function (id, label, on) { return '<label class="sk-cek"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '>' + label + '</label>'; };
    var ov = buat('<div class="sk-ov" role="dialog" aria-modal="true"><div class="sk-box" tabindex="-1">' +
      '<div class="sk-head"><h3>' + esc(o.judul || ('Pratinjau ' + (jenis === 'RESI' ? 'Resi' : 'Struk'))) + (o.nomor ? ' <span class="sk-muted">#' + esc(o.nomor) + '</span>' : '') + '</h3><span class="sk-st" id="skSiap">Siap</span><button class="sk-x" data-x aria-label="Tutup">×</button></div>' +
      '<div class="sk-body"><div class="sk-kiri"><div id="skKertas"></div><div class="sk-meta" id="skMeta"></div></div><div class="sk-kanan">' +
      '<div class="sk-seg" id="skLebar"><button data-w="58">58 mm • 32 kolom</button><button data-w="80">80 mm • 48 kolom</button></div>' +
      '<div class="sk-f"><span>Model</span><select id="skModel"></select></div>' +
      '<div class="sk-grid">' + (jenis === 'STRUK' ? cek('skHemat', 'Ultra hemat kertas', st.hemat) : '') + cek('skRingkas', 'Header ringkas', st.headerRingkas) + cek('skLogo', 'Cetak logo', st.logo) + cek('skQr', 'Cetak QR', st.qr) + '</div>' +
      '<div class="sk-dev"><div class="sk-row" style="justify-content:space-between"><b id="skDevNm"></b><span class="sk-muted" id="skDevSub"></span></div>' +
      '<div class="sk-f"><span>Metode cetak</span><select id="skMetode"><option value="browser">Dialog cetak browser / driver printer</option><option value="bt">Bluetooth langsung (ESC/POS)</option><option value="rawbt">Aplikasi RawBT (Android)</option></select></div>' +
      '<button class="sk-btn" id="skHub">Hubungkan printer Bluetooth</button></div>' +
      '<div class="sk-grid"><div class="sk-f"><span>Rangkap</span><select id="skSalin"><option value="1">1 lembar</option><option value="2">2 lembar</option><option value="3">3 lembar</option></select></div>' +
      '<div class="sk-f"><span>Kepekatan logo</span><select id="skDens"><option value="pekat">Pekat</option><option value="normal">Normal</option></select></div></div>' +
      '<div class="sk-grid">' + cek('skCut', 'Potong otomatis', st.autoCut) + cek('skBeep', 'Bunyi beep', st.beep) + '</div>' +
      '<button class="sk-btn utama" id="skCetak">Cetak Sekarang (Enter)</button>' +
      '<div class="sk-grid"><button class="sk-btn" id="skTes">Tes printer</button><button class="sk-btn" id="skWa">Kirim WhatsApp</button><button class="sk-btn" id="skPng">Unduh PNG</button><button class="sk-btn" id="skTeks">Salin teks</button></div>' +
      (o.setelahSimpan ? '<button class="sk-btn" id="skBaru">+ Transaksi baru</button>' : '') + '</div></div></div></div>');
    var $ = function (s) { return ov.querySelector(s); };
    function status() {
      var m = st.metode || 'browser', bt = P.BT.terhubung(), siap = m !== 'bt' || bt;
      $('#skMetode').value = m;
      $('#skDevNm').textContent = m === 'bt' ? (bt ? P.BT.nama : 'Belum terhubung') : m === 'rawbt' ? 'RawBT Print Service' : 'Printer sistem';
      $('#skDevSub').textContent = m === 'bt' ? (P.BT.didukung() ? 'ESC/POS via Web Bluetooth' : 'Browser tidak mendukung Web Bluetooth') : m === 'rawbt' ? 'Android, ESC/POS' : 'Dialog cetak ' + (st.lebar === 80 ? 80 : 58) + ' mm';
      $('#skHub').hidden = m !== 'bt' || bt; $('#skSiap').className = 'sk-st' + (siap ? '' : ' warn'); $('#skSiap').textContent = siap ? 'Siap cetak' : 'Perlu dihubungkan';
    }
    function render() {
      hasil = P.siapkan(o.data, Object.assign({}, st, { jenis: jenis, kode: st.kodeManual || '' }));
      $('#skModel').innerHTML = P.daftar(jenis).map(function (t) { return '<option value="' + esc(t.kode) + '">' + esc(t.nama) + ' • ' + t.lebar + ' kolom</option>'; }).join('');
      $('#skModel').value = hasil.tpl.kode;
      $('#skKertas').innerHTML = E.html(hasil);
      var mm = hasil.kolom > 40 ? 80 : 58;
      $('#skMeta').textContent = mm + ' mm • ' + hasil.kolom + ' kolom • ±' + E.panjangCm(hasil) + ' cm kertas';
      ov.querySelectorAll('#skLebar button').forEach(function (b) { b.classList.toggle('on', +b.dataset.w === mm); });
      status();
    }
    function simpan() { P.simpanLokal(st); }
    function tutup() { ov.remove(); document.removeEventListener('keydown', kunci, true); P.S.onPutus = null; if (o.onTutup) o.onTutup(); }
    function cetak(btn, h) {
      btn = btn || $('#skCetak'); sibuk(btn, true, 'Mencetak…');
      return P.cetak(h || hasil, st).then(function (r) {
        sibuk(btn, false); status();
        if (r.cadangan) toast('Printer gagal', r.cadangan + ' — dialihkan ke dialog cetak browser.', 'err');
        else if (r.cara !== 'browser') toast('Terkirim ke printer', (st.salinan || 1) + ' lembar');
      }, function (e) { sibuk(btn, false); if (!/cancel/i.test(e.message)) toast('Gagal mencetak', e.message, 'err'); });
    }
    function kunci(e) {
      if (!document.body.contains(ov)) return;
      if (e.key === 'Escape') { e.preventDefault(); tutup(); }
      else if (e.key === 'Enter' && !/SELECT|TEXTAREA|INPUT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); cetak(); }
    }
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-x]')) tutup(); });
    $('#skLebar').onclick = function (e) { var b = e.target.closest('[data-w]'); if (!b) return; st.lebar = +b.dataset.w; st.kodeManual = ''; if (st.lebar === 80) st.hemat = false; if ($('#skHemat')) $('#skHemat').checked = st.hemat; simpan(); render(); };
    $('#skModel').onchange = function (e) { var t = P.template(e.target.value); st.kodeManual = t.kode; st.lebar = t.lebar > 40 ? 80 : 58; render(); };
    [['skHemat', 'hemat'], ['skRingkas', 'headerRingkas'], ['skLogo', 'logo'], ['skQr', 'qr'], ['skCut', 'autoCut'], ['skBeep', 'beep']].forEach(function (x) {
      var c = $('#' + x[0]); if (c) c.onchange = function () { st[x[1]] = c.checked; if (x[1] === 'hemat') st.kodeManual = ''; simpan(); render(); };
    });
    $('#skSalin').value = String(st.salinan || 1); $('#skSalin').onchange = function (e) { st.salinan = +e.target.value; simpan(); };
    $('#skDens').value = st.density || 'pekat'; $('#skDens').onchange = function (e) { st.density = e.target.value; simpan(); };
    $('#skMetode').onchange = function (e) { st.metode = e.target.value; simpan(); status(); };
    $('#skHub').onclick = function () { var b = this; sibuk(b, true, 'Mencari printer…'); P.BT.hubungkan().then(function (n) { sibuk(b, false); st.metode = 'bt'; simpan(); status(); toast('Printer terhubung', n); }, function (e) { sibuk(b, false); status(); if (!/cancel/i.test(e.message)) toast('Bluetooth', e.message, 'err'); }); };
    $('#skCetak').onclick = function () { cetak(this); };
    $('#skTes').onclick = function () { var b = this; sibuk(b, true, 'Mencetak…'); P.tes(st, (o.data || {}).TOKO_NAMA).then(function (r) { sibuk(b, false); if (r.cadangan) toast('Printer gagal', r.cadangan, 'err'); }, function (e) { sibuk(b, false); toast('Tes gagal', e.message, 'err'); }); };
    $('#skPng').onclick = function () { E.png(hasil).then(function (u) { unduh((jenis === 'RESI' ? 'Resi ' : 'Struk ') + (o.nomor || '') + '.png', u); }); };
    $('#skTeks').onclick = function () { salin(E.teks(hasil)).then(function () { toast('Teks disalin'); }); };
    $('#skWa').onclick = function () { if (o.wa) return o.wa(hasil); P.bukaWa(o.waNomor || '', P.waMonospace(hasil, (o.data || {}).TOKO_NAMA, o.waLink || (o.data || {}).URL_LACAK || (o.data || {}).URL_VERIFIKASI || '')); };
    if ($('#skBaru')) $('#skBaru').onclick = function () { tutup(); if (o.onBaru) o.onBaru(); };
    P.S.onPutus = status;
    document.addEventListener('keydown', kunci, true);
    document.body.appendChild(ov); render(); setTimeout(function () { $('.sk-box').focus(); }, 30);
    return { el: ov, tutup: tutup, cetak: cetak, hasil: function () { return hasil; } };
  }

  /* ================= 2) EDITOR MODEL (Owner) ================= */
  /** opsi: { aksi, segarkan() (muat ulang bootstrap → P.pasang), jenis (null = semua), kamus, contoh, toast, konfirmasi(teks)→Promise<bool> } */
  function editor(el, o) {
    pasangCss(); o = o || {};
    var toast = o.toast || toastBawaan, konfirmasi = o.konfirmasi || function (t) { return Promise.resolve(window.confirm(t)); };
    var semua = [], t = null, jenisAktif = (o.jenis || 'STRUK').toUpperCase(), contoh = null, ubah = false;
    function muat(pilih) {
      el.innerHTML = '<div class="sk-card sk-muted">Memuat model…</div>';
      return o.aksi('struk.semua', {}).then(function (r) {
        if (!r.success) { el.innerHTML = '<div class="sk-card">' + esc(r.message) + ' <button class="sk-btn kecil" id="skUlang">Coba lagi</button></div>'; el.querySelector('#skUlang').onclick = function () { muat(pilih); }; return; }
        semua = r.data; var x = semua.filter(function (m) { return m.kode === pilih; })[0]; if (x) jenisAktif = x.jenis; tampil(pilih);
      });
    }
    function segar(kode) { return Promise.resolve(o.segarkan && o.segarkan()).then(function () { return muat(kode || (t && t.kode)); }); }
    function hasilAksi(r, pesan) { if (!r.success) { toast('Gagal', r.message, 'err'); return false; } toast(pesan || r.message || 'Tersimpan'); return true; }
    function tampil(pilih) {
      var list = semua.filter(function (m) { return m.jenis === jenisAktif; });
      t = list.filter(function (m) { return m.kode === pilih; })[0] || list[0]; ubah = false;
      var km = (o.kamus || KAMUS)[jenisAktif] || KAMUS.STRUK, cth = (o.contoh || CONTOH)[jenisAktif] || CONTOH.STRUK; contoh = contoh && cth[contoh] ? contoh : Object.keys(cth)[0];
      var jenisList = o.jenis ? [] : Object.keys(semua.reduce(function (a, m) { a[m.jenis] = 1; return a; }, {}));
      el.innerHTML = (jenisList.length > 1 ? '<div class="sk-seg" id="skJenis" style="max-width:320px;margin-bottom:10px">' + jenisList.map(function (j) { return '<button data-j="' + j + '" class="' + (j === jenisAktif ? 'on' : '') + '">' + j + '</button>'; }).join('') + '</div>' : '') +
        '<div class="sk-chips" id="skList">' + list.map(function (m) { return '<button data-k="' + esc(m.kode) + '" class="' + (t && m.kode === t.kode ? 'on' : '') + '"' + (m.aktif ? '' : ' style="opacity:.55"') + '>' + esc(m.nama) + '</button>'; }).join('') + '</div>' +
        (!t ? '<div class="sk-card" style="margin-top:12px">Belum ada model ' + esc(jenisAktif) + '. Jalankan stSetup() di server.</div>' :
        '<div class="sk-ed" style="margin-top:12px"><div class="sk-card"><div class="sk-row" style="justify-content:space-between"><div><b>' + esc(t.nama) + '</b><div class="sk-muted">' + esc(t.kode) + ' • v' + t.versi + (t.standar ? ' • bawaan' : '') + (t.aktif ? '' : ' • NONAKTIF') + '</div></div>' +
        '<label class="sk-row sk-muted">Lebar <input class="sk-in" id="skKolom" type="number" min="24" max="64" value="' + t.lebar + '" style="width:70px"> kolom</label></div>' +
        '<div class="sk-row" style="margin:10px 0"><button class="sk-btn kecil" data-m="riwayat">Riwayat</button><button class="sk-btn kecil" data-m="duplikat">Duplikat</button><button class="sk-btn kecil" data-m="pakai">Pakai di printer ' + (t.lebar > 40 ? '80' : '58') + ' mm</button>' +
        (jenisAktif === 'STRUK' && t.lebar <= 40 ? '<button class="sk-btn kecil" data-m="hemat">Pakai utk hemat</button>' : '') + '<button class="sk-btn kecil" data-m="unduh">Unduh .txt</button><button class="sk-btn kecil" data-m="unggah">Unggah .txt</button>' +
        '<button class="sk-btn kecil" data-m="aktif">' + (t.aktif ? 'Nonaktifkan' : 'Aktifkan') + '</button>' + (t.standar ? '<button class="sk-btn kecil bahaya" data-m="reset">Reset bawaan</button>' : '<button class="sk-btn kecil bahaya" data-m="hapus">Hapus</button>') + '</div>' +
        '<textarea class="sk-kode" id="skIsi" spellcheck="false" wrap="off"></textarea>' +
        '<div class="sk-row" style="margin-top:10px"><input class="sk-in" id="skCat" maxlength="100" placeholder="Catatan perubahan (opsional)" style="flex:1;min-width:160px"><button class="sk-btn utama" id="skSimpan" style="padding:10px 16px">Simpan (Ctrl+S)</button></div>' +
        '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">Panduan perintah baris</summary><div class="sk-pand">' + DIREKTIF.map(function (d) { return '<div><code>' + esc(d[0]) + '</code><div class="sk-muted">' + esc(d[1]) + '</div></div>'; }).join('') + '</div></details></div>' +
        '<div><div class="sk-card"><div class="sk-row" style="justify-content:space-between"><b>Pratinjau langsung</b><div class="sk-seg" id="skCth">' + Object.keys(cth).map(function (k) { return '<button data-c="' + esc(k) + '" class="' + (k === contoh ? 'on' : '') + '">' + esc(k) + '</button>'; }).join('') + '</div></div>' +
        '<div class="sk-row" style="margin:8px 0"><label class="sk-cek"><input type="checkbox" id="skPQr" checked>QR</label><label class="sk-cek"><input type="checkbox" id="skPLogo" checked>Logo</label><label class="sk-cek"><input type="checkbox" id="skPRingkas">Header ringkas</label><span class="sk-muted" id="skPanjang" style="margin-left:auto"></span></div>' +
        '<div class="sk-pr" id="skPrev"></div><div class="sk-row" style="margin-top:10px"><button class="sk-btn kecil" id="skUji">Uji cetak</button><button class="sk-btn kecil" id="skSalinTeks">Salin teks</button></div></div>' +
        '<div class="sk-card" style="margin-top:12px"><b>Kamus penanda</b><div class="sk-muted">Klik untuk menyisipkan di posisi kursor</div><input class="sk-in" id="skCari" placeholder="Cari penanda…" style="margin:8px 0"><div class="sk-kamus" id="skKamus">' +
        km.kunci.map(function (k) { return '<button type="button" data-ins="{{' + k[0] + '}}"><code>{{' + esc(k[0]) + '}}</code><span class="grow">' + esc(k[1]) + '</span><span class="sk-muted">' + esc(k[2]) + '</span></button>'; }).join('') +
        Object.keys(km.blok || {}).map(function (b) { var f = km.blok[b]; return '<button type="button" data-ins="{{#' + b + '}}\n[LR]{{' + b + '.NAMA}} {{' + b + '.QTY}}||{{' + b + '.' + (f.SUB ? 'SUB|angka' : 'SATUAN') + '}}\n{{/' + b + '}}"><code>{{#' + b + '}}</code><span class="grow">Blok berulang</span></button>' +
          Object.keys(f).map(function (s) { return '<button type="button" data-ins="{{' + b + '.' + s + '}}"><code>{{' + b + '.' + s + '}}</code><span class="grow">' + esc(f[s]) + '</span></button>'; }).join(''); }).join('') + '</div></div></div></div>');
      var $ = function (s) { return el.querySelector(s); };
      if ($('#skJenis')) $('#skJenis').onclick = function (e) { var b = e.target.closest('[data-j]'); if (!b) return; var go = function () { jenisAktif = b.dataset.j; contoh = null; tampil(); }; if (ubah) konfirmasi('Buang perubahan yang belum disimpan?').then(function (ok) { if (ok) go(); }); else go(); };
      $('#skList').onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; var go = function () { tampil(b.dataset.k); }; if (ubah) konfirmasi('Buang perubahan yang belum disimpan?').then(function (ok) { if (ok) go(); }); else go(); };
      if (!t) return;
      var isi = $('#skIsi'); isi.value = t.isi;
      var render = function () {
        var kolom = Math.max(24, Math.min(64, +$('#skKolom').value || 32)), d = Object.assign({ HEADER_LENGKAP: $('#skPRingkas').checked ? '' : 'YA', HEADER_RINGKAS: $('#skPRingkas').checked ? 'YA' : '' }, cth[contoh]);
        try { var h = E.render(isi.value, d, kolom, { qr: $('#skPQr').checked, logo: $('#skPLogo').checked, logoUrl: P.S.logoUrl }); el.__hasil = h; $('#skPrev').innerHTML = E.html(h); $('#skPanjang').textContent = kolom + ' kolom • ±' + E.panjangCm(h) + ' cm'; }
        catch (err) { $('#skPrev').innerHTML = '<div style="color:#b91c1c">Galat template: ' + esc(err.message) + '</div>'; }
      };
      var tunda; isi.addEventListener('input', function () { ubah = true; clearTimeout(tunda); tunda = setTimeout(render, 150); });
      isi.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') { e.preventDefault(); var s = isi.selectionStart; isi.value = isi.value.slice(0, s) + '  ' + isi.value.slice(isi.selectionEnd); isi.selectionStart = isi.selectionEnd = s + 2; }
      });
      ['#skKolom', '#skPQr', '#skPLogo', '#skPRingkas'].forEach(function (s) { $(s).addEventListener('input', render); $(s).addEventListener('change', render); });
      $('#skKolom').addEventListener('input', function () { ubah = true; });
      $('#skCth').onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b) return; contoh = b.dataset.c; el.querySelectorAll('#skCth button').forEach(function (x) { x.classList.toggle('on', x === b); }); render(); };
      $('#skKamus').onclick = function (e) { var b = e.target.closest('[data-ins]'); if (!b) return; var s = isi.selectionStart, v = b.dataset.ins; isi.value = isi.value.slice(0, s) + v + isi.value.slice(isi.selectionEnd); isi.focus(); isi.selectionStart = isi.selectionEnd = s + v.length; ubah = true; render(); };
      $('#skCari').oninput = function (e) { var q = e.target.value.toLowerCase(); el.querySelectorAll('#skKamus button').forEach(function (b) { b.hidden = !!q && b.textContent.toLowerCase().indexOf(q) < 0; }); };
      $('#skUji').onclick = function () { if (el.__hasil) P.cetak(el.__hasil, P.pengaturan()); };
      $('#skSalinTeks').onclick = function () { if (el.__hasil) salin(E.teks(el.__hasil)).then(function () { toast('Teks disalin'); }); };
      $('#skSimpan').onclick = function () {
        var b = this; sibuk(b, true, 'Menyimpan…');
        o.aksi('struk.simpan', { kode: t.kode, isi: isi.value, lebar: +$('#skKolom').value, catatan: $('#skCat').value.trim() }).then(function (r) { sibuk(b, false); if (hasilAksi(r, 'Model tersimpan — kasir memakai model baru')) { ubah = false; segar(t.kode); } }, function (e) { sibuk(b, false); toast('Gagal', e.message, 'err'); });
      };
      el.querySelector('.sk-ed').addEventListener('click', function (e) {
        var b = e.target.closest('[data-m]'); if (!b) return; var m = b.dataset.m;
        if (m === 'unduh') return unduh(t.kode + '.txt', 'data:text/plain;charset=utf-8,' + encodeURIComponent(isi.value));
        if (m === 'unggah') { var f = document.createElement('input'); f.type = 'file'; f.accept = '.txt,text/plain'; f.onchange = function () { if (f.files[0]) f.files[0].text().then(function (s) { isi.value = s; ubah = true; render(); toast('Isi dimuat', 'Klik Simpan untuk menerapkan.'); }); }; f.click(); return; }
        if (m === 'riwayat') return riwayat();
        if (m === 'duplikat') return o.aksi('struk.duplikat', { kode: t.kode }).then(function (r) { if (hasilAksi(r)) segar(r.data.kode); });
        if (m === 'aktif') return o.aksi('struk.simpan', { kode: t.kode, aktif: !t.aktif }).then(function (r) { if (hasilAksi(r)) segar(t.kode); });
        if (m === 'pakai' || m === 'hemat') {
          var k = m === 'hemat' ? 'templateHemat' : jenisAktif === 'STRUK' ? (t.lebar > 40 ? 'template80' : 'template58') : jenisAktif.toLowerCase() + (t.lebar > 40 ? '80' : '58'), d = {}; d[k] = t.kode;
          return o.aksi('printer.simpan', d).then(function (r) { if (hasilAksi(r, 'Dipakai semua kasir')) { P.pasang({ server: r.data }); } });
        }
        if (m === 'reset') return konfirmasi('Kembalikan "' + t.nama + '" ke bawaan? Versi sekarang tetap tersimpan di riwayat.').then(function (ok) { if (ok) o.aksi('struk.reset', { kode: t.kode }).then(function (r) { if (hasilAksi(r)) segar(t.kode); }); });
        if (m === 'hapus') return konfirmasi('Hapus model "' + t.nama + '"?').then(function (ok) { if (ok) o.aksi('struk.hapus', { kode: t.kode }).then(function (r) { if (hasilAksi(r)) segar(); }); });
      });
      function riwayat() {
        o.aksi('struk.detail', { kode: t.kode }).then(function (r) {
          if (!r.success) return toast('Gagal', r.message, 'err');
          var rw = r.data.riwayat || [];
          var m = modalKecil('Riwayat ' + t.nama, rw.length ? rw.map(function (v) { return '<div class="sk-row" style="justify-content:space-between;border-bottom:1px solid #eee;padding:8px 0"><div><b>v' + v.versi + '</b> <span class="sk-muted">' + esc(v.tanggal) + ' • ' + esc(v.oleh) + (v.catatan ? ' • ' + esc(v.catatan) : '') + '</span></div><button class="sk-btn kecil" data-v="' + v.versi + '">Pulihkan</button></div>'; }).join('') : '<div class="sk-muted">Belum ada riwayat.</div>');
          m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; o.aksi('struk.pulihkan', { kode: t.kode, versi: +b.dataset.v }).then(function (x) { if (hasilAksi(x)) { m.tutup(); segar(t.kode); } }); });
        });
      }
      render();
    }
    el.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { var b = el.querySelector('#skSimpan'); if (b) { e.preventDefault(); b.click(); } } });   // Ctrl+S di mana pun dalam editor
    muat(o.pilih);
    return { muat: muat };
  }

  /* ================= 3) PENGATURAN PRINTER BAWAAN (Owner) ================= */
  /** opsi: { aksi, toast, contoh (data STRUK) } — default semua kasir; tiap perangkat tetap bisa menyesuaikan di jendela cetak. */
  function pengaturan(el, o) {
    pasangCss(); o = o || {};
    var toast = o.toast || toastBawaan, p = Object.assign({}, P.BAWAAN, P.S.server || {}), contoh = o.contoh || CONTOH.STRUK.Lunas;
    var pilihan = function (jenis, lebar) { return P.daftar(jenis).filter(function (t) { return lebar === 80 ? t.lebar > 40 : t.lebar <= 40; }); };
    var sel = function (k, jenis, lebar) { return '<div class="sk-f"><span>' + ({ template58: 'Struk 58 mm', template80: 'Struk 80 mm', templateHemat: 'Struk ultra hemat', resi58: 'Resi 58 mm', resi80: 'Resi 80 mm' })[k] + '</span><select data-p="' + k + '">' + pilihan(jenis, lebar).map(function (t) { return '<option value="' + esc(t.kode) + '"' + (t.kode === p[k] ? ' selected' : '') + '>' + esc(t.nama) + '</option>'; }).join('') + '</select></div>'; };
    var sw = function (k, label) { return '<label class="sk-cek"><input type="checkbox" data-p="' + k + '"' + (p[k] ? ' checked' : '') + '>' + label + '</label>'; };
    el.innerHTML = '<div class="sk-ed"><div class="sk-card" style="display:flex;flex-direction:column;gap:12px"><b>Printer thermal bawaan (semua kasir)</b>' +
      '<div class="sk-seg" id="spLebar"><button data-w="58" class="' + (p.lebar !== 80 ? 'on' : '') + '">58 mm</button><button data-w="80" class="' + (p.lebar === 80 ? 'on' : '') + '">80 mm</button></div>' +
      '<div class="sk-grid">' + sel('template58', 'STRUK', 58) + sel('template80', 'STRUK', 80) + sel('templateHemat', 'STRUK', 58) + (P.daftar('RESI').length ? sel('resi58', 'RESI', 58) + sel('resi80', 'RESI', 80) : '') +
      '<div class="sk-f"><span>Rangkap</span><select data-p="salinan"><option value="1">1 lembar</option><option value="2">2 lembar</option><option value="3">3 lembar</option></select></div>' +
      '<div class="sk-f"><span>Kepekatan</span><select data-p="density"><option value="pekat">Pekat (disarankan)</option><option value="normal">Normal</option></select></div></div>' +
      '<div class="sk-grid">' + sw('hemat', 'Ultra hemat (tanpa QR)') + sw('headerRingkas', 'Header ringkas') + sw('logo', 'Cetak logo') + sw('qr', 'Cetak QR verifikasi') + sw('beep', 'Bunyi beep') + sw('autoCut', 'Potong otomatis') + '</div>' +
      '<div class="sk-row"><button class="sk-btn" id="spUji">Uji cetak di perangkat ini</button><button class="sk-btn utama" id="spSimpan" style="padding:10px 16px">Simpan</button></div></div>' +
      '<div class="sk-card"><div class="sk-row" style="justify-content:space-between"><b>Pratinjau</b><span class="sk-muted" id="spLbl"></span></div><div class="sk-pr" id="spPrev" style="margin-top:10px"></div></div></div>';
    el.querySelector('[data-p="salinan"]').value = String(p.salinan || 1); el.querySelector('[data-p="density"]').value = p.density || 'pekat';
    var preview = function () { var h = P.siapkan(contoh, Object.assign({}, p, { kode: '', metode: '' })); el.querySelector('#spPrev').innerHTML = E.html(h); el.querySelector('#spLbl').textContent = p.lebar + ' mm • ' + h.tpl.kode + ' • ±' + E.panjangCm(h) + ' cm'; };
    el.querySelector('#spLebar').onclick = function (e) { var b = e.target.closest('[data-w]'); if (!b) return; p.lebar = +b.dataset.w; el.querySelectorAll('#spLebar button').forEach(function (x) { x.classList.toggle('on', x === b); }); preview(); };
    el.addEventListener('change', function (e) { var k = e.target.dataset.p; if (!k) return; p[k] = e.target.type === 'checkbox' ? e.target.checked : (k === 'salinan' ? +e.target.value : e.target.value); preview(); });
    el.querySelector('#spUji').onclick = function () { P.cetak(P.siapkan(contoh, Object.assign({}, p, { kode: '' })), Object.assign(P.pengaturan(), { salinan: 1 })); };
    el.querySelector('#spSimpan').onclick = function () { var b = this; sibuk(b, true, 'Menyimpan…'); o.aksi('printer.simpan', p).then(function (r) { sibuk(b, false); if (!r.success) return toast('Gagal', r.message, 'err'); P.pasang({ server: r.data }); toast('Pengaturan printer tersimpan'); }); };
    preview();
  }

  /* ================= 4) HALAMAN VERIFIKASI PUBLIK (#/v/ID-KODE) ================= */
  function verifikasi(el, r, toko) {
    pasangCss(); var d = r && r.data, sah = d && d.status === 'SAH';
    el.innerHTML = '<div class="sk-card" style="max-width:480px;margin:24px auto;font:14px system-ui">' + (!r || !r.success ? '<h3 style="color:#b91c1c;margin:0">✗ TIDAK TERCATAT</h3><p>' + esc(r ? r.message : 'Gagal memeriksa.') + '</p>' :
      '<h3 style="margin:0;color:' + (sah ? '#166534' : '#b91c1c') + '">' + (sah ? '✓ SAH — tercatat di sistem' : esc(d.status)) + '</h3><table style="width:100%;margin-top:12px;border-collapse:collapse">' +
      Object.keys(d).filter(function (k) { return k !== 'status' && k !== 'hash'; }).map(function (k) { return '<tr><td class="sk-muted" style="padding:6px 0;width:40%">' + esc(k) + '</td><td><b>' + esc(d[k]) + '</b></td></tr>'; }).join('') +
      '</table><div class="sk-muted" style="margin-top:10px;word-break:break-all">SHA-256: ' + esc(d.hash || '-') + '</div>') + (toko ? '<p class="sk-muted">Penerbit: ' + esc(toko) + '</p>' : '') + '</div>';
  }

  return { pratinjau: pratinjau, editor: editor, pengaturan: pengaturan, verifikasi: verifikasi, KAMUS: KAMUS, CONTOH: CONTOH, DIREKTIF: DIREKTIF, toast: toastBawaan };
})();
