/* data.js — lapisan data instan: cache SWR, gabung permintaan, epoch tulis, prefetch, simpan sesi (pola gas-scale-turbo2) */
(function (W) {
  'use strict';
  var API = KP.API, U = MR.U;
  function hash(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  API.aksiBaca('auth.boot pesanan.list pesanan.detail prospek.list klien.list menu.list alat.list dapur.data belanja.data kirim.tugas dash.owner laporan.data set.get pengguna.list log.list crm.list crm.detail notif.config notif.queue wa.blastList struk.list printer.get struk.semua struk.detail ai.list ai.katalog berkas.ambil dok.ambil impor.pindai notif.kuras wa.device ai.tanya ai.draf ai.model');
  var Data = KP.Data = {
    c: {}, jalan: {}, epoch: 0, pakai: {}, antre: null, SEGAR: 30000, uid: '',
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ada: function (a, p) { var e = this.c[this.kunci(a, p)]; return e ? e.d : null; },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k]; this.pakai[k] = 1;
      if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > (o.ttl == null ? this.SEGAR : o.ttl)) this._net(a, p, k, true); return Promise.resolve(e.d); }
      return this._net(a, p, k, false);
    },
    _net: function (a, p, k, latar) {
      var s = this, ep = this.epoch; if (this.jalan[k] && this.jalan[k].ep === ep) return this.jalan[k];
      var pr = this._gabung(a, p, latar).then(function (d) {
        if (s.jalan[k] === pr) delete s.jalan[k]; if (ep !== s.epoch) return latar ? d : s.ambil(a, p);                 // hasil dari sebelum tulis dibuang
        var l = s.c[k], h = hash(d); s.c[k] = { d: d, t: Date.now(), h: h }; s.simpan(); if (latar && l && l.h !== h && s.pakai[k]) MR.Router.segarkanDiam(); return d;
      }, function (er) { if (s.jalan[k] === pr) delete s.jalan[k]; if (latar) return null; throw er; });
      pr.ep = ep; return this.jalan[k] = pr;
    },
    _gabung: function (a, p, diam) { var s = this; return new Promise(function (ok, no) { if (!s.antre) { s.antre = []; setTimeout(function () { s._kirim(); }, 0); } s.antre.push({ a: a, p: p, ok: ok, no: no, diam: diam }); }); },
    _kirim: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) (function (b) {
        if (b.length === 1) return API.panggil(b[0].a, b[0].p, { diam: b[0].diam }).then(b[0].ok, b[0].no);
        API.panggil('batch', { calls: b.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: b.every(function (j) { return j.diam; }) }).then(function (h) { b.forEach(function (j, i) { var r = h[i] || {}; if (r.success) return j.ok(r.data); if (r.code === 'AUTH_REQUIRED' && API.saatHabis) API.saatHabis(r.message); j.no(new KP.ApiError(r.code, r.message)); }); }, function (er) { b.forEach(function (j) { j.no(er); }); });
      })(q.splice(0, 10));
    },
    isi: function (minta, hasil) { var s = this; (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.success && q && q[0] !== 'auth.boot') s.c[s.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hash(r.data) }; }); this.simpan(); },
    setelahTulis: function (minta, hasil) { this.epoch++; var c = this.c; Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; }); this.isi(minta, hasil); },
    /** Ubah salinan lokal seketika (optimistis). Mengembalikan fungsi untuk membatalkan. */
    ubah: function (a, p, fn) { var k = this.kunci(a, p), e = this.c[k]; if (!e) return function () { }; var lama = e.d, baru = JSON.parse(JSON.stringify(lama)); fn(baru); e.d = baru; e.h = hash(baru); e.t = Date.now(); var s = this; return function () { if (s.c[k]) { s.c[k].d = lama; s.c[k].h = hash(lama); s.c[k].basi = true; } }; },
    prefetch: function (daftar, segera) { var s = this, f = function () { daftar.forEach(function (x) { var k = s.kunci(x[0], x[1]), e = s.c[k]; if ((!e || e.tulis) && !s.jalan[k]) s._net(x[0], x[1] || {}, k, true); }); }; if (segera) f(); else if (W.requestIdleCallback) requestIdleCallback(f, { timeout: 2000 }); else setTimeout(f, 700); },
    hapus: function () { this.c = {}; this.jalan = {}; this.pakai = {}; this.epoch++; try { Object.keys(sessionStorage).forEach(function (k) { if (/kp_(swr|boot)_/.test(k)) sessionStorage.removeItem(k); }); } catch (x) { } },
    simpan: U.debounce(function () { if (!API.token) return; try { var o = {}, n = 0; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { var e = Data.c[k], s = JSON.stringify(e.d).length; if (n + s > 3e6) return; n += s; o[k] = e; }); sessionStorage.setItem('kp_swr_' + Data.uid, JSON.stringify(o)); } catch (x) { } }, 1200),
    pulih: function () { try { var o = JSON.parse(sessionStorage.getItem('kp_swr_' + this.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; o[k].tulis = false; Data.c[k] = o[k]; }); } catch (x) { } }
  };
  API.saatTulis = function (m, h) { Data.setelahTulis(m, h); };
  KP.hash = hash;
  W.Q = function (a, p, o) { return Data.ambil(a, p || {}, o); };                                                          // baca
  /** Tulis; data yang dibutuhkan halaman aktif ikut diambil dalam panggilan yang sama. */
  W.T = function (a, p, o) { o = o || {}; var r = MR.Router._ctx, d = r && KP.Hal[r.id], m = o.sesudah || (d && d.muat ? d.muat(r) : []); return API.panggil(a, p, Object.assign({}, o, { sesudah: m })); };
  /** Tulis dari tombol: berputar, toast hasil, lalu halaman disegarkan. */
  KP.simpan = function (tombol, a, p, o) { o = o || {}; return MR.UI.kerja(tombol, function () { return W.T(a, p, Object.assign({ lengkap: true }, o)); }, { form: o.form }).then(function (r) { if (r.message && !o.diamToast) MR.UI.toast(r.message, 'ok'); if (o.siap) o.siap(r.data); if (!o.tanpaSegar) MR.Router.muatUlang(); return r.data; }); };
  /** Tulis optimistis: layar berubah dulu, server menyusul, dibatalkan bila gagal. */
  KP.cepat = function (a, p, ubah) { var batal = ubah.map(function (u) { return Data.ubah(u[0], u[1], u[2]); }); MR.Router.tampilkan({ diam: true }); return W.T(a, p, { diam: true }).then(function () { MR.Router.segarkanDiam(); }, function (er) { batal.forEach(function (f) { f(); }); MR.Router.tampilkan({ diam: true }); MR.UI.galat(er, 'Perubahan dibatalkan'); throw er; }); };
  KP.Hal = {}; KP.hal = function (id, def) { KP.Hal[id] = def; MR.Router.daftar(id, def); };
})(window);
