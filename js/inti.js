/* inti.js — klien API, format Indonesia, dan alat kecil yang dipakai semua halaman */
(function (W, D) {
  'use strict';
  var CFG = W.KONFIG || {}, U = MR.U, UI = MR.UI, KP = W.KP = { versi: '1.0.1' };
  MR.Pref.awalan = 'kp_'; MR.logo = 'img/logo.svg'; MR.garisPemuat = 'M0 24h40c10 0 10-14 22-14s12 14 24 14 12-14 24-14 12 14 24 14h46';
  var e = KP.e = U.e, ik = KP.ik = function (n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  UI.ikon = function (n) { return ik(n); }; MR.ikonTutup = ik('x');
  /* Mode demo: ?demo=1, DEMO:true, atau alamat server masih contoh. Skrip di folder demo/ hanya dimuat saat itu. */
  KP.demo = /[?&]demo=1\b/.test(location.search) || CFG.DEMO === true || (CFG.DEMO !== false && !CFG.UJI && /^$|GANTI_/.test(CFG.GAS_URL || ''));
  KP.siap = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(CFG.GAS_URL || '') || KP.demo || !!CFG.UJI;

  /* ---------- format ---------- */
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BLNP = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  KP.angka = function (n, d) { return Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: d == null ? 2 : d }); };
  KP.rp = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '−' : '') + 'Rp\u00a0' + KP.angka(Math.abs(n), 0); };
  KP.rpRingkas = function (n) { var a = Math.abs(n); return a >= 1e9 ? KP.angka(n / 1e9, 1) + ' M' : a >= 1e6 ? KP.angka(n / 1e6, a >= 1e8 ? 0 : 1) + ' jt' : a >= 1e3 ? KP.angka(n / 1e3, 0) + ' rb' : KP.angka(n, 0); };
  KP.tgl = function (s) { s = String(s || ''); return /^\d{4}-\d{2}-\d{2}/.test(s) ? +s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4) : s || '-'; };
  KP.tglPendek = function (s) { return +s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1]; };
  KP.hari = function (s) { return HARI[new Date(s.slice(0, 10) + 'T00:00:00Z').getUTCDay()]; };
  KP.tglHari = function (s) { return s ? KP.hari(s) + ', ' + KP.tgl(s) : '-'; };
  KP.bulan = function (s, p) { return (p ? BLNP : BLN)[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4); };
  KP.waktu = function (s) { return s ? KP.tgl(s) + ' ' + String(s).slice(11, 16) : '-'; };
  KP.kini = function () { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); };                    // WIB, sama dengan server
  KP.geser = function (s, n) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  KP.selisih = function (a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); };
  KP.hp62 = function (v) { v = String(v || '').replace(/\D/g, ''); return v[0] === '0' ? '62' + v.slice(1) : v; };
  KP.hp = function (v) { return String(v || '').replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3'); };
  KP.wa = function (no, teks) { return 'https://wa.me/' + KP.hp62(no) + (teks ? '?text=' + encodeURIComponent(teks) : ''); };
  KP.inisial = function (n) { return e(String(n || '?').replace(/^(Bpk\.|Ibu|Bu|Pak)\s+/i, '').charAt(0).toUpperCase()); };
  KP.lencana = function (s, teks) { return '<span class="lencana st-' + e(String(s).split(' ')[0]) + '">' + e(teks || s) + '</span>'; };
  KP.kosong = function (ikon, judul, sub, aksi) { return '<div class="kosong"><span class="bulat-kosong">' + ik(ikon, 'besar') + '</span><b>' + e(judul) + '</b>' + (sub ? '<p>' + e(sub) + '</p>' : '') + (aksi || '') + '</div>'; };
  UI.kosong = function (j, s, a) { return KP.kosong('search', j, s, a); };
  KP.fotoMenu = function (m) { return m.foto ? 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(m.foto) + '=w640' : KP.fotoKategori(m.kategori); };
  KP.fotoKategori = function (k) { return 'img/' + ({ 'Nasi Box': 'nasi-box', Tumpeng: 'tumpeng', 'Snack Box': 'snack-box', Prasmanan: 'prasmanan', Aqiqah: 'aqiqah', Gubukan: 'prasmanan' }[k] || 'nasi-box') + '.webp'; };

  /* ---------- API ---------- */
  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
  ApiError.prototype = Object.create(Error.prototype); KP.ApiError = ApiError;
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  var API = KP.API = {
    token: '', baca: {}, saatHabis: null, saatTulis: null, lastMs: 0, putus: false,
    aksiBaca: function (d) { d.split(/\s+/).forEach(function (a) { API.baca[a] = 1; }); },
    panggil: function (aksi, payload, o) {
      o = o || {}; var req = { action: aksi, token: this.token, payload: Object.assign({}, payload || {}) }; if (o.sesudah && o.sesudah.length) req.payload._sesudah = o.sesudah;
      if (!o.diam) MR.Muat.mulai();
      return this._kirim(req, o, 0).then(function (r) {
        if (!o.diam) MR.Muat.selesai(); if (r.ms != null) API.lastMs = r.ms; if (r.nq > 0) kuras();
        if (!r.success) { if (r.code === 'AUTH_REQUIRED' && API.saatHabis && !/^auth\.(login|otp)$/.test(aksi)) API.saatHabis(r.message); throw new ApiError(r.code, r.message, r.fields); }
        if (!API.baca[aksi] && aksi !== 'batch' && API.saatTulis) API.saatTulis(o.sesudah, r.sesudah);
        return o.lengkap ? r : r.data;
      }, function (er) { if (!o.diam) MR.Muat.selesai(); throw er instanceof ApiError ? er : new ApiError('JARINGAN', (er && er.message) || 'Koneksi gagal.'); });
    },
    _kirim: function (req, o, coba) {
      if (KP.demo) return W.KP_DEMO(req);                                                                            // mode demo: backend tiruan di peramban
      if (!KP.siap) return Promise.reject(new ApiError('KONFIG', 'Alamat server belum diisi di js/config.js.'));
      var ctrl = W.AbortController ? new AbortController() : null, batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batas || 60000), ulang = API.baca[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) { try { return JSON.parse(t); } catch (x) { throw new Error('Respons server tidak dikenali. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (r) { API.putus = false; if (!r.success && r.code === 'SERVER_BUSY' && coba < 3) return jeda(700 * (coba + 1)).then(function () { return API._kirim(req, o, coba + 1); }); return r; }, function (er) {
          clearTimeout(batas); if (ulang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return API._kirim(req, o, coba + 1); });
          API.putus = true; throw new ApiError('JARINGAN', er && er.name === 'AbortError' ? 'Server terlalu lama merespons. Periksa datanya sebelum mengulang.' : navigator.onLine === false ? 'Anda sedang offline. Sambungkan internet lalu coba lagi.' : (er && /Respons|HTTP/.test(er.message) ? er.message : 'Tidak dapat terhubung ke server.'));
        });
    },
    hangatkan: function (l) { if (KP.demo || !KP.siap) return; try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (x) { } }
  };
  var kuras = U.debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 800);

  /* ---------- skrip & berkas ---------- */
  var muatan = {};
  KP.skrip = function (daftar) { return [].concat(daftar).reduce(function (p, s) { return p.then(function () { return muatan[s] = muatan[s] || new Promise(function (ok, no) { var x = D.createElement('script'); x.src = s + '?v=' + KP.versi; x.onload = ok; x.onerror = function () { delete muatan[s]; no(new Error('Gagal memuat ' + s)); }; D.head.appendChild(x); }); }); }, Promise.resolve()); };
  /** Mulai halaman. Aplikasi asli: langsung. Mode demo: setelah server tiruan siap. */
  KP.mulai = function (f) { if (!KP.demo) return f(); KP.skrip(['demo/gas-sim.js', 'demo/backend.js', 'demo/demo.js']).then(f, function (er) { MR.Layar.sembunyikan(); UI.toast('Mode demo tidak bisa dibuka: ' + er.message, 'bad'); }); };
  KP.keBlob = function (b) { var s = atob(b.data), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: b.mime }); };
  KP.unduh = function (blob, nama) { var u = URL.createObjectURL(blob), a = D.createElement('a'); a.href = u; a.download = nama; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); };
  KP.lihatBerkas = function (judul, janji) {
    var m = UI.modal({ judul: judul, lebar: true, isi: '<div class="kerangka blok" style="height:260px"></div>' });
    janji.then(function (b) { var u = URL.createObjectURL(KP.keBlob(b)); m.isi.innerHTML = b.mime === 'application/pdf' ? '<iframe title="' + e(b.nama) + '" src="' + u + '" style="width:100%;height:65vh;border:0"></iframe>' : '<img class="pratinjau-foto" style="max-height:68vh" alt="' + e(judul) + '" src="' + u + '">'; m.kaki.innerHTML = '<button type="button" class="btn" data-u>' + ik('download') + 'Unduh</button><button type="button" class="btn" data-tutup>Tutup</button>'; m.kaki.querySelector('[data-u]').onclick = function () { KP.unduh(KP.keBlob(b), b.nama); }; }, function (er) { m.isi.innerHTML = KP.kosong('image', 'Berkas tidak bisa dibuka', er.message); });
  };
  /** Foto diperkecil di perangkat sebelum diunggah; PDF dikirim apa adanya (maks. 5 MB). */
  KP.berkas = function (f, hanyaGambar) {
    return new Promise(function (ok, no) {
      if (!f) return no(new ApiError('VALIDATION', 'Pilih berkas dulu.')); var pdf = f.type === 'application/pdf', gbr = /^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name);
      if (!gbr && (!pdf || hanyaGambar)) return no(new ApiError('VALIDATION', 'Format harus JPG atau PNG' + (hanyaGambar ? '.' : ', atau PDF.'))); if (pdf && f.size > 5 * 1048576) return no(new ApiError('VALIDATION', 'Ukuran PDF maksimal 5 MB.'));
      if (pdf) { var r = new FileReader(); r.onload = function () { ok({ mime: 'application/pdf', data: String(r.result).split(',')[1], nama: f.name }); }; r.onerror = function () { no(new ApiError('VALIDATION', 'Berkas tidak terbaca.')); }; r.readAsDataURL(f); return; }
      var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = D.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s)); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var q = c.toDataURL('image/jpeg', .8); ok({ mime: 'image/jpeg', data: q.split(',')[1], url: q, nama: f.name }); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new ApiError('VALIDATION', 'Gambar tidak terbaca. Coba format JPG.')); }; im.src = u;
    });
  };
  KP.salin = function (t, pesan) { var ok = function () { UI.toast(pesan || 'Tersalin.', 'ok'); }, cad = function () { var m = UI.modal({ judul: 'Salin teks', isi: '<textarea class="inp" rows="8" readonly>' + e(t) + '</textarea>' }), x = m.isi.querySelector('textarea'); x.focus(); x.select(); }; try { navigator.clipboard.writeText(t).then(ok, cad); } catch (x) { cad(); } };

  /* ---------- form ---------- */
  var F = KP.F = {
    fld: function (k, l, isi, o) { o = o || {}; return '<div class="fld ' + (o.l || '') + '" data-k="' + k + '"><label for="f-' + k + '">' + e(l) + (o.wajib ? ' *' : '') + '</label>' + isi + (o.bantu ? '<span class="bantu">' + e(o.bantu) + '</span>' : '') + '<span class="galat" role="alert"></span></div>'; },
    teks: function (k, l, v, o) { o = o || {}; return F.fld(k, l, '<input class="inp" id="f-' + k + '" name="' + k + '" type="' + (o.tipe || 'text') + '" value="' + e(v == null ? '' : v) + '"' + (o.ph ? ' placeholder="' + e(o.ph) + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') + ' autocomplete="' + (o.ac || 'off') + '"' + (o.atr || '') + '>', o); },
    area: function (k, l, v, o) { o = o || {}; return F.fld(k, l, '<textarea class="inp" id="f-' + k + '" name="' + k + '" rows="' + (o.baris || 3) + '"' + (o.ph ? ' placeholder="' + e(o.ph) + '"' : '') + '>' + e(v == null ? '' : v) + '</textarea>', o); },
    pilih: function (k, l, v, op, o) { return F.fld(k, l, '<select class="inp" id="f-' + k + '" name="' + k + '">' + F.opsi(op, v) + '</select>', o); },
    opsi: function (op, v) { return op.map(function (x) { var a = Array.isArray(x) ? x : [x, x]; return '<option value="' + e(a[0]) + '"' + (String(a[0]) === String(v) ? ' selected' : '') + '>' + e(a[1]) + '</option>'; }).join(''); },
    saklar: function (k, l, v) { return '<label class="saklar"><input type="checkbox" name="' + k + '"' + (v ? ' checked' : '') + '><i></i><span>' + e(l) + '</span></label>'; },
    baca: function (f) { var o = {}; f.querySelectorAll('[name]').forEach(function (x) { if (x.type === 'radio' && !x.checked) return; o[x.name] = x.type === 'checkbox' ? x.checked : x.value.trim(); }); return o; }
  };
  /** Kirim form: tombol berputar, galat per kolom ditandai. */
  KP.kirim = function (tombol, form, fn) { return UI.kerja(tombol, fn, { form: form }); };
  MR.qsa('[data-usaha]').forEach(function (x) { x.textContent = 'KateringPro'; });

  /* ---------- PWA ---------- */
  if ('serviceWorker' in navigator && !KP.demo && !CFG.UJI && location.protocol === 'https:') W.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  W.addEventListener('offline', function () { UI.toast('Koneksi terputus. Data yang sudah terbuka tetap bisa dilihat.', 'warn'); }); W.addEventListener('online', function () { UI.toast('Kembali online.', 'ok'); });
})(window, document);
