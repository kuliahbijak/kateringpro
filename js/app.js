/* app.js — sesi, login, kerangka per peran, pencarian, lonceng, prefetch, polling adaptif */
(function (W, D) {
  'use strict';
  var API = KP.API, Data = KP.Data, UI = MR.UI, R = MR.Router, F = KP.F, e = KP.e, ik = KP.ik, qs = MR.qs;
  var LS = { ambil: function (k) { try { return localStorage.getItem('kp_' + k) || ''; } catch (x) { return ''; } }, simpan: function (k, v) { try { v ? localStorage.setItem('kp_' + k, v) : localStorage.removeItem('kp_' + k); } catch (x) { } } };

  /* ---------- menu per peran ---------- */
  var MENU = {
    O: [['dashboard', 'Dashboard', 'layout-dashboard'], ['pesanan', 'Pesanan', 'clipboard-list', 'izin'], ['pembayaran', 'Pembayaran', 'credit-card', 'bukti'], ['kalender', 'Kalender', 'calendar-days'], ['prospek', 'Prospek & Klien', 'users', 'prospek'], ['menu', 'Menu & Resep', 'book-open'], ['alat', 'Aset Alat', 'package'], ['laporan', 'Laporan', 'chart-column'], ['kontak', 'CRM Kontak', 'contact'], ['notifikasi', 'WhatsApp', 'megaphone'], ['pengaturan', 'Pengaturan', 'settings']],
    A: [['dashboard', 'Dashboard', 'layout-dashboard'], ['pesanan', 'Pesanan', 'clipboard-list'], ['pembayaran', 'Pembayaran', 'credit-card', 'bukti'], ['kalender', 'Kalender', 'calendar-days'], ['prospek', 'Prospek & Klien', 'users', 'prospek'], ['pengiriman', 'Pengiriman', 'truck'], ['menu', 'Menu', 'book-open'], ['alat', 'Aset Alat', 'package'], ['laporan', 'Laporan', 'chart-column'], ['kontak', 'CRM Kontak', 'contact'], ['notifikasi', 'WhatsApp', 'megaphone']],
    D: [['dapur', 'Dapur Hari Ini', 'flame', 'revisi'], ['belanja', 'Daftar Belanja', 'shopping-basket']],
    K: [['tugas', 'Daftar Tugas', 'truck', 'tugas'], ['checklist', 'Checklist Kirim', 'clipboard-check']]
  };
  var INDUK = { 'pesanan-form': 'pesanan', 'pesanan-detail': 'pesanan', 'menu-form': 'menu' };

  /* ---------- sesi ---------- */
  var Sesi = KP.Sesi = {
    me: null, boot: null, habis: 0,
    isiToken: function (t) { try { var b = t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; return JSON.parse(atob(b)); } catch (x) { return {}; } },
    pakai: function (token) { API.token = token; var t = this.isiToken(token); this.habis = t.x || 0; Data.uid = t.u || ''; LS.simpan('token', token); },
    terapkan: function (b) { this.boot = b; this.me = b.me; KP.set = b.set || {}; try { sessionStorage.setItem('kp_boot_' + Data.uid, JSON.stringify(b)); } catch (x) { } },
    lama: function () { try { return JSON.parse(sessionStorage.getItem('kp_boot_' + Data.uid) || 'null'); } catch (x) { return null; } },
    akhiri: function (pesan) { if (!API.token && !this.me) return; Data.hapus(); R.lupakan(); API.token = ''; this.me = this.boot = null; LS.simpan('token', ''); UI.tutupSemua(); tampilMasuk(pesan); }
  };
  API.saatHabis = function (m) { Sesi.akhiri(m || 'Sesi berakhir. Silakan masuk lagi.'); };
  function perangkat() { var p = LS.ambil('alat'); if (!p) { p = Array.from(crypto.getRandomValues(new Uint8Array(18))).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); LS.simpan('alat', p); } return p; }
  function namaAlat() { var u = navigator.userAgent; return (/iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Perangkat') + ' · ' + (/Edg/.test(u) ? 'Edge' : /Chrome/.test(u) ? 'Chrome' : /Firefox/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : 'Browser'); }
  /** Data halaman awal tiap peran ikut diminta saat login, jadi masuk = satu panggilan. */
  function bekal(kode) { var a = MENU[kode][0][0], d = KP.Hal[a]; return d && d.muat ? d.muat({ q: {}, arg: [], st: {} }) : []; }

  /* ---------- login ---------- */
  function tampilMasuk(pesan) {
    qs('#kerangka').hidden = true; var m = qs('#masuk'); m.hidden = false; MR.Layar.sembunyikan(); var email = LS.ambil('email');
    m.innerHTML = '<div style="width:min(430px,100%)"><div class="baris" style="justify-content:center;margin-bottom:18px"><span class="merek terang"><i>' + ik('chef-hat') + '</i><span><b>KateringPro</b><small class="redup" style="display:block;font:500 12.5px var(--f-isi);letter-spacing:0;margin-top:3px">Portal Operasional Staf</small></span></span></div><div class="kartu angkat pad" style="padding:30px"></div><p class="redup kecil-t" style="text-align:center;margin-top:16px">Sesi aktif selama 6 jam sejak masuk. <a href="index.html" class="tebal">Ke halaman publik</a></p></div>';
    var k = m.querySelector('.kartu'); if (W.KP_AKUN) W.KP_AKUN(m); langkah1();
    function langkah1() {
      k.innerHTML = '<h1>Masuk Staf</h1><p class="redup" style="margin:4px 0 18px">Gunakan email terdaftar dan PIN 6 digit Anda.</p>' + (pesan ? '<div class="sub-kartu" style="background:#FFEDD5;margin-bottom:14px" role="alert">' + e(pesan) + '</div>' : '') + (KP.siap ? '' : '<div class="sub-kartu" style="background:#FEE2E2;margin-bottom:14px" role="alert"><b>Konfigurasi belum lengkap.</b> Isi alamat server di js/config.js.</div>') + '<form class="susun">' + F.teks('email', 'Email Staf', email, { tipe: 'email', ac: 'username', ph: 'nama@usaha.id' }) + F.teks('pin', 'PIN (6 digit)', '', { tipe: 'password', mode: 'numeric', ac: 'current-password', atr: ' maxlength="6" pattern="[0-9]*"', ph: '••••••' }) + '<button class="btn primer tinggi lebar">Lanjutkan</button></form>';
      var f = k.querySelector('form'), b = f.querySelector('button'); (email ? f.pin : f.email).focus();
      f.onsubmit = function (x) {
        x.preventDefault(); var d = F.baca(f); UI.kerja(b, function () { return masuk('auth.login', { email: d.email, pin: d.pin, perangkat: perangkat() }); }).then(function (r) { LS.simpan('email', d.email); if (r.data.otp) langkah2(d, r.data); }).catch(function () { f.pin.value = ''; f.pin.focus(); });
      };
    }
    function langkah2(d, r) {
      k.innerHTML = '<h1>Kode dari Email</h1><p class="redup" style="margin:4px 0 18px">Perangkat ini baru. Kami mengirim kode 6 digit ke <b>' + e(r.email) + '</b>. Berlaku ' + r.menit + ' menit. Periksa juga folder Spam.</p><form class="susun">' + F.teks('kode', 'Kode masuk', '', { mode: 'numeric', ac: 'one-time-code', atr: ' maxlength="6" style="font:800 24px var(--f-judul);letter-spacing:.3em;text-align:center;height:56px"' }) + '<button class="btn primer tinggi lebar">Masuk</button><button type="button" class="btn hantu lebar" data-k>Kembali</button></form>';
      var f = k.querySelector('form'), b = f.querySelector('button'); f.kode.focus(); f.querySelector('[data-k]').onclick = function () { pesan = ''; email = d.email; langkah1(); }; f.kode.oninput = function () { if (/^\d{6}$/.test(f.kode.value) && !b.classList.contains('memuat')) f.requestSubmit(); };
      f.onsubmit = function (x) { x.preventDefault(); UI.kerja(b, function () { return masuk('auth.otp', { email: d.email, kode: f.kode.value.trim(), perangkat: perangkat(), nama_perangkat: namaAlat() }); }).catch(function () { f.kode.value = ''; f.kode.focus(); }); };
    }
  }
  function masuk(aksi, p) {
    var tebak = LS.ambil('peran') || 'A', minta = [['auth.boot', {}]].concat(bekal(tebak));                              // peran terakhir di perangkat ini
    return API.panggil(aksi, p, { lengkap: true, sesudah: minta }).then(function (r) {
      if (!r.data.token) return r; Data.hapus(); R.lupakan(); Sesi.pakai(r.data.token); var b = r.sesudah && r.sesudah[0]; if (b && b.success) { Data.isi(minta, r.sesudah); Sesi.terapkan(b.data); mulai(true); return r; }
      return API.panggil('auth.boot').then(function (x) { Sesi.terapkan(x); mulai(true); return r; });
    });
  }

  /* ---------- kerangka ---------- */
  function jml(b, k) { var n = k && b.badge[k]; return n ? '<span class="jml">' + n + '</span>' : ''; }
  function gambarKerangka() {
    var b = Sesi.boot, me = b.me, menu = MENU[me.kode], lap = 'DK'.indexOf(me.kode) >= 0, k = qs('#kerangka'), kini = R.sekarang ? R.sekarang.id : ''; k.className = 'app' + (lap ? ' lapangan' : ''); qs('#masuk').hidden = true; k.hidden = false; LS.simpan('peran', me.kode); D.title = b.usaha.nama + ' — Staf';
    qs('.sidebar').innerHTML = '<div class="sb-kepala"><span class="merek"><i>' + ik('chef-hat') + '</i><b>' + e(b.usaha.nama) + '</b></span></div><nav class="sb-nav" aria-label="Menu utama">' + menu.map(function (m) { return '<a class="sb-item" data-menu="' + m[0] + '" href="#/' + m[0] + '">' + ik(m[2]) + '<span class="sb-lbl">' + e(m[1]) + '</span>' + jml(b, m[3]) + '</a>'; }).join('') + '</nav><div class="sb-kaki" data-sisa></div>';
    var n = notif().length; qs('.topbar').innerHTML = lap ? '<h1 class="baris" data-judul-lap></h1><div class="akhir"><button type="button" class="lencana kuning" style="min-height:44px;cursor:pointer" data-akun>' + ik('users') + e(me.nama) + '</button></div>' : '<button type="button" class="btn ikon hantu tb-menu" data-menu-hp aria-label="Buka menu">' + ik('menu') + '</button><div class="cari-atas">' + ik('search') + '<input class="inp" id="cari-atas" type="search" placeholder="Cari pesanan, klien, atau kode…" autocomplete="off" aria-label="Cari"><div class="cari-hasil" hidden></div></div><div class="akhir"><button type="button" class="btn ikon lonceng" data-lonceng aria-label="Pemberitahuan">' + ik('bell') + (n ? '<span class="titik">' + n + '</span>' : '') + '</button><button type="button" class="akun" data-akun><i>' + KP.inisial(me.nama) + '</i><span><b>' + e(me.nama) + '</b><small>' + (me.kode === 'A' ? 'Admin / CS' : e(me.role)) + '</small></span></button></div>';
    var bw = lap ? menu : me.kode === 'O' ? [menu[0], menu[1], menu[3], menu[7]] : [menu[0], menu[1], menu[2], menu[4]]; qs('.bawah-nav').innerHTML = bw.map(function (m) { var c = m[3] && b.badge[m[3]]; return '<a data-menu="' + m[0] + '" href="#/' + m[0] + '">' + ik(m[2]) + '<span>' + e(lap ? m[1] : m[1].split(' ')[0]) + '</span>' + (c ? '<span class="bn-jml">' + c + '</span>' : '') + '</a>'; }).join('') + (lap ? '' : '<a href="#" data-menu-hp role="button">' + ik('ellipsis') + '<span>Lainnya</span></a>');
    MR.Shell.pasang(); if (kini) { MR.Shell.aktifkan(INDUK[kini] || kini); judulLap(kini); } sisa();
  }
  function judulLap(id) { var h = qs('[data-judul-lap]'), m = Sesi.me && MENU[Sesi.me.kode].filter(function (x) { return x[0] === id; })[0]; if (h && m) h.innerHTML = ik(m[2], 'besar') + e(KP.Hal[id].judul); }
  function sisa() { var el = qs('[data-sisa]'), s = Sesi.habis - Date.now(); if (el && s > 0) el.textContent = 'Sesi aktif • ' + Math.floor(s / 36e5) + 'j ' + Math.floor(s % 36e5 / 6e4) + 'm'; if (s <= 0 && Sesi.me) Sesi.akhiri('Sesi 6 jam sudah habis. Silakan masuk lagi.'); }
  setInterval(sisa, 30000);

  /* ---------- lonceng ---------- */
  function notif() { var b = (Sesi.boot && Sesi.boot.badge) || {}, o = []; if (b.izin) o.push(['circle-alert', b.izin + ' pesanan menunggu persetujuan' + (Sesi.me.kode === 'O' ? ' Anda' : ' Owner'), Sesi.me.kode === 'O' ? '#/dashboard' : '#/pesanan?izin=1']); if (b.bukti) o.push(['receipt', b.bukti + ' bukti transfer menunggu verifikasi', '#/pembayaran']); if (b.prospek) o.push(['users', b.prospek + ' prospek baru belum dihubungi', '#/prospek']); if (b.telat) o.push(['clock', b.telat + ' termin lewat jatuh tempo', '#/pembayaran']); return o; }

  /* ---------- pencarian: langsung dari data di perangkat ---------- */
  function cari(q) {
    q = q.toLowerCase().trim(); var h = qs('.cari-hasil'); if (!h) return; if (q.length < 2) { h.hidden = true; return; } var p = ((Data.ada('pesanan.list', {}) || {}).pesanan || []).filter(function (x) { return (x.id + ' ' + x.klien + ' ' + x.acara + ' ' + x.lokasi).toLowerCase().indexOf(q) >= 0; }).slice(0, 7);
    h.innerHTML = p.map(function (x) { return '<a href="#/pesanan-detail/' + x.id + '"><span style="min-width:0"><b>' + e(x.id) + '</b><span class="redup kecil-t potong" style="display:block">' + e(x.acara) + ' · ' + KP.tgl(x.tanggal) + '</span></span>' + KP.lencana(x.status) + '</a>'; }).join('') || '<div style="padding:16px" class="redup">Tidak ada pesanan yang cocok.</div>'; h.hidden = false;
  }
  D.addEventListener('input', MR.U.debounce(function (x) { if (x.target.id === 'cari-atas') { if (!Data.ada('pesanan.list', {})) Q('pesanan.list').then(function () { cari(x.target.value); }); else cari(x.target.value); } }, 60));
  D.addEventListener('click', function (x) {
    var h = qs('.cari-hasil'); if (h && !x.target.closest('.cari-atas')) h.hidden = true; else if (h && x.target.closest('.cari-hasil a')) { h.hidden = true; qs('#cari-atas').value = ''; }
    if (x.target.closest('.bawah-nav [data-menu-hp]')) x.preventDefault();
    if (x.target.closest('[data-lonceng]')) { var n = notif(); UI.laci({ judul: 'Pemberitahuan', isi: n.length ? '<div class="susun">' + n.map(function (i) { return '<a class="sub-kartu" data-tutup href="' + i[2] + '"><span class="baris">' + ik(i[0]) + '<b>' + e(i[1]) + '</b></span></a>'; }).join('') + '</div>' : KP.kosong('bell', 'Semua beres', 'Tidak ada yang perlu ditindaklanjuti.') }); }
    if (x.target.closest('[data-akun]')) akun();
    var pasang = x.target.closest('[data-pasang]'); if (pasang && W._pasang) { W._pasang.prompt(); W._pasang.userChoice.then(function () { W._pasang = null; }); }
  });
  W.addEventListener('beforeinstallprompt', function (x) { x.preventDefault(); W._pasang = x; });
  function akun() {
    var me = Sesi.me, m = UI.modal({ judul: me.nama, sub: e(me.email) + ' · ' + e(me.role), sempit: true, isi: '<div class="susun">' + (W._pasang ? '<button type="button" class="btn kuning lebar" data-pasang>' + ik('smartphone') + 'Pasang aplikasi di perangkat ini</button>' : '') + '<button type="button" class="btn lebar" data-pin>' + ik('key-round') + 'Ganti PIN</button><button type="button" class="btn lebar" data-segar>' + ik('refresh-cw') + 'Muat ulang data</button><button type="button" class="btn bahaya lebar" data-keluar>' + ik('log-out') + 'Keluar</button></div>', kaki: false });
    m.on('click', '[data-keluar]', function () { m.tutup(); Sesi.akhiri('Anda sudah keluar.'); }); m.on('click', '[data-segar]', function () { m.tutup(); Object.keys(Data.c).forEach(function (k) { Data.c[k].tulis = true; }); R.muatUlang(); segarBoot(); });
    m.on('click', '[data-pin]', function () { m.tutup(); var p = UI.modal({ judul: 'Ganti PIN', sempit: true, isi: '<form class="susun">' + F.teks('lama', 'PIN lama', '', { tipe: 'password', mode: 'numeric', atr: ' maxlength="6"' }) + F.teks('baru', 'PIN baru (6 digit)', '', { tipe: 'password', mode: 'numeric', atr: ' maxlength="6"' }) + '</form>', kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn primer" data-ok>Simpan PIN</button>' }), f = p.isi.querySelector('form'); f.onsubmit = function (x) { x.preventDefault(); p.kaki.querySelector('[data-ok]').click(); }; p.on('click', '[data-ok]', function (b) { UI.kerja(b, function () { return API.panggil('auth.gantiPin', F.baca(f)); }, { form: f }).then(function () { p.tutup(); UI.toast('PIN diganti.', 'ok'); }).catch(function () { }); }); });
  }

  /* ---------- router ---------- */
  /* penyegaran latar tidak boleh mengganggu orang yang sedang mengisi form */
  var segarAsli = R.segarkanDiam, tunda = false; R.segarkanDiam = function () { var d = R._ctx && KP.Hal[R._ctx.id], a = D.activeElement; if (d && (typeof d.form === 'function' ? d.form(R._ctx) : d.form)) return; if (a && a.closest && a.closest('#isi') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { tunda = true; return; } segarAsli(); };
  D.addEventListener('focusout', function (x) { if (tunda && x.target.closest && x.target.closest('#isi')) setTimeout(function () { if (tunda) { tunda = false; R.segarkanDiam(); } }, 400); });
  R.penjaga = function (r, def) { if (!Sesi.me) return true; var ok = MENU[Sesi.me.kode].map(function (m) { return m[0]; }); if (def && ok.indexOf(INDUK[r.id] || r.id) < 0) { R.ke(ok[0], true); return true; } return false; };
  R.saatAktif = function (r) { MR.Shell.aktifkan(INDUK[r.id] || r.id); judulLap(r.id); };
  /* niat: kursor/jari mendekati tautan → data halamannya diambil lebih dulu */
  var niat = {}; ['pointerover', 'touchstart', 'focusin'].forEach(function (ev) { D.addEventListener(ev, function (x) { var a = x.target.closest && x.target.closest('a[href^="#/"],tr[data-href]'); if (!a || !Sesi.me) return; var h = (a.getAttribute('href') || a.dataset.href).slice(2), id = h.split(/[?\/]/)[0], d = KP.Hal[id]; if (!d || !d.muat || Date.now() - (niat[h] || 0) < 30000) return; niat[h] = Date.now(); Data.prefetch(d.muat({ q: {}, arg: h.split('?')[0].split('/').slice(1), st: {} }), true); }, { passive: true }); });

  /* ---------- mulai & polling ---------- */
  function segarBoot() { return API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (!Sesi.me || KP.hash(b) === KP.hash(Sesi.boot)) return false; var lama = JSON.stringify(Sesi.boot.badge); Sesi.terapkan(b); gambarKerangka(); if (lama !== JSON.stringify(b.badge)) { Object.keys(Data.c).forEach(function (k) { Data.c[k].basi = true; }); R.segarkanDiam(); } return true; }).catch(function () { }); }
  KP.segarBoot = segarBoot;
  function mulai(baru) {
    R.awal = MENU[Sesi.me.kode][0][0]; var id = (location.hash.match(/^#\/([\w-]+)/) || [])[1], ok = MENU[Sesi.me.kode].some(function (m) { return m[0] === (INDUK[id] || id); }); R.sekarang = null; gambarKerangka(); if (!ok) R.ke(R.awal, true); else R.tampilkan(); MR.Layar.sembunyikan();
    var semua = MENU[Sesi.me.kode].slice(0, 11).reduce(function (a, m) { var d = KP.Hal[m[0]]; return d && d.muat && !d.berat ? a.concat(d.muat({ q: {}, arg: [], st: {} })) : a; }, []); Data.prefetch(semua); if ('OA'.indexOf(Sesi.me.kode) >= 0) Data.prefetch([['struk.list', {}]]); if (!baru) segarBoot();
  }
  var aktif = Date.now(), akhir = Date.now(); ['pointerdown', 'keydown'].forEach(function (ev) { D.addEventListener(ev, function () { aktif = Date.now(); }, { passive: true }); });
  setInterval(function () { if (!Sesi.me || D.hidden || KP.demo) return; if (Date.now() - akhir >= (Date.now() - aktif > 120000 ? 180000 : 60000)) { akhir = Date.now(); segarBoot(); } }, 15000); D.addEventListener('visibilitychange', function () { if (!D.hidden && Sesi.me && Date.now() - akhir > 60000) { akhir = Date.now(); segarBoot(); } });

  KP.jalankan = function () { KP.mulai(jalankan); };
  function jalankan() {
    API.hangatkan('staf'); var t = LS.ambil('token'); if (!t) return tampilMasuk(); Sesi.pakai(t); if (Sesi.habis < Date.now() + 60000) { API.token = ''; LS.simpan('token', ''); return tampilMasuk('Sesi berakhir. Silakan masuk lagi.'); }
    var b = Sesi.lama(); if (b) { Sesi.terapkan(b); Data.pulih(); return mulai(false); }                                 // F5: tampil seketika dari simpanan, disegarkan di latar
    var kode = { Owner: 'O', Admin: 'A', Dapur: 'D', Kurir: 'K' }[Sesi.isiToken(t).r], minta = [{ action: 'auth.boot' }].concat(bekal(kode).map(function (x) { return { action: x[0], payload: x[1] }; }));
    API.panggil('batch', { calls: minta }).then(function (h) { if (!h[0].success) { if (h[0].code === 'AUTH_REQUIRED') { API.token = ''; LS.simpan('token', ''); return tampilMasuk('Sesi berakhir. Silakan masuk lagi.'); } throw new KP.ApiError(h[0].code, h[0].message); } Data.isi(minta.map(function (m) { return [m.action, m.payload || {}]; }), h); Sesi.terapkan(h[0].data); mulai(true); }).catch(function (er) { API.token = ''; tampilMasuk(er.message); });
  }
})(window, document);
