# Panduan Instalasi KateringPro v1.1.0

Kerjakan di laptop. Waktu sekitar 45–60 menit. Yang diperlukan: akun Google, akun GitHub, berkas `kateringpro.zip`, dan 19 berkas backend.

## A. Backend (Google Apps Script)

1. Buka <https://script.google.com/home/projects/create> dengan akun Google yang akan menjadi pemilik aplikasi. Beri nama proyek **KateringPro Backend**.
2. **⚙ Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**.
3. Tempel 19 berkas backend:
   - `appsscript.json` sudah ada, cukup ganti isinya.
   - `Kode.gs` bawaan diganti namanya menjadi `Config`, lalu ganti isinya dengan `Config.gs`.
   - Berkas lain: klik **+** → **Skrip**, beri nama tanpa `.gs`, tempel isinya, simpan (Ctrl+S).
4. Buka `Setup.gs`, pilih fungsi **setup**, klik **Jalankan**. Izinkan akses (**Lanjutan** → **Buka KateringPro Backend** → **Izinkan**). Tunggu sampai log menulis **Setup selesai**.
5. Catat **email dan PIN Owner** dari log. PIN hanya tampil sekali.
6. **Deploy** → **Deployment baru** → jenis **Aplikasi web**. Jalankan sebagai **Saya**, akses **Siapa saja**. Salin URL yang berakhiran `/exec`.
7. Buka URL itu di tab baru. Berhasil bila muncul tulisan yang diawali `{"success":true`.

## B. Frontend (GitHub Pages)

1. Ekstrak `kateringpro.zip`. Masuk ke folder `kateringpro`. `index.html` harus langsung terlihat di sana.
2. Buka `js/config.js` dengan Notepad, ganti isinya:

   ```js
   window.KONFIG = {
     GAS_URL: 'https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT/exec'
   };
   ```

3. Pasang Git (<https://git-scm.com>), lalu jalankan sekali di PowerShell:

   ```bash
   git config --global user.name "Nama Lengkap"
   git config --global user.email "email-akun-github@contoh.com"
   ```

4. Buat repository **Public** di <https://github.com/new> bernama `kateringpro`. Jangan centang README.
5. Di folder `kateringpro` (yang berisi `index.html`), ketik `powershell` di kolom alamat File Explorer, tekan Enter, lalu jalankan satu per satu:

   ```bash
   git init
   git add .
   git commit -m "KateringPro v1.1.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/kateringpro.git
   git push -u origin main
   ```

   Bila diminta password, pakai Personal Access Token (centang **repo**) dari <https://github.com/settings/tokens>, bukan password akun.
6. Di repository: **Settings** → **Pages** → **Deploy from a branch** → **main** dan **/ (root)** → **Save**. Tunggu 1–2 menit. Alamat situs: `https://USERNAME.github.io/kateringpro/`.

## C. Masuk pertama

1. Buka `https://USERNAME.github.io/kateringpro/app.html`. Isi email dan PIN Owner, lalu kode 6 digit dari email.
2. Klik nama Anda → **Ganti PIN**.
3. **Pengaturan → Usaha & Aturan**: nama usaha, nomor WhatsApp, **alamat situs**, kapasitas dapur, rekening, termin.
4. **Pengaturan → Impor & Data**: coba data contoh bila perlu, hapus lagi, lalu impor data asli dari template Excel.
5. **Pengaturan → Staf**: daftarkan Admin, Dapur, dan Kurir. Sampaikan PIN langsung ke orangnya.
6. **Pengaturan → Halaman Publik**: promo, area kirim, tanya jawab, testimoni asli. Bagian kosong tidak tampil.

## D. Opsional

- **WhatsApp otomatis**: daftar di fonnte.com, pindai QR, salin token. Di aplikasi: **WhatsApp → Konfigurasi** → tempel token → nyalakan → simpan → **Cek perangkat** → **Kirim tes WA**.
- **CS AI**: ambil kunci di <https://aistudio.google.com/apikey>. Di aplikasi: **Pengaturan → CS AI** → tempel → simpan → pilih model → **Uji**.
- **Printer thermal**: **Pengaturan → Kuitansi & Printer**. Bluetooth langsung di Chrome/Edge (Android, laptop); iPhone memakai dialog cetak.
- **Pasang di HP**: Android Chrome → ⋮ → **Instal aplikasi**. iPhone Safari → **Bagikan** → **Tambahkan ke Layar Utama**.

## Mengubah halaman depan (meja putar)

- **Judul, lencana, dan paragraf pembuka**: di aplikasi, **Pengaturan → Halaman Publik**.
- **Nama paket, harga, minimal porsi**: menu **Menu & Resep**. Sajian yang tidak punya menu aktif otomatis tidak tampil di meja.
- **Kalimat, warna latar, dan sajian yang terbuka pertama**: berkas `js/sajian.js`, lalu naikkan `VERSI` di `sw.js` dan push.
- **Gambar saat tautan dibagikan** (WhatsApp, Facebook): `img/bagikan.jpg`. Agar muncul, ganti `content="img/bagikan.jpg"` di `index.html` dengan alamat lengkap, mis. `https://USERNAME.github.io/kateringpro/img/bagikan.jpg`.
- Perangkat lama, mode hemat data, dan pengguna yang mematikan animasi mendapat versi gambar, bukan 3D.

## Mode demo

- Selama `js/config.js` belum berisi alamat server, situs berjalan dalam **mode demo**: ada pita kuning "Demo" di atas, dan pesanan yang masuk **tidak tersimpan** ke Google Sheets. Pita itu hilang setelah alamat `/exec` diisi dan di-push.
- Setelah aplikasi terpasang, tambahkan `?demo=1` di alamat untuk membuka demo kapan saja, misalnya saat melatih staf. Data asli dan sesi masuk staf tidak tersentuh.
- Folder `demo/` berisi salinan kode backend tanpa rahasia. Hapus folder itu bila Anda tidak ingin kode tersebut ada di repository publik. Aplikasi asli tetap berjalan normal.

## Rahasia dan tempat penyimpanannya

| Rahasia | Diisi oleh | Tersimpan di |
|---|---|---|
| Kunci sesi (`SESSION_SECRET`), pengaman PIN (`PIN_PEPPER`), ID database dan folder | Otomatis oleh `setup` | Script Properties |
| Token Fonnte (`FONNTE_TOKEN`) | Owner, menu WhatsApp → Konfigurasi | Script Properties |
| Kunci AI (`AI_KEY_…`) | Owner, menu Pengaturan → CS AI | Script Properties |

Tidak ada rahasia di kode, Google Sheets, atau GitHub. Jangan membagikan spreadsheet database dan jangan menambah editor proyek Apps Script sembarangan.

## Fungsi darurat (dijalankan dari editor Apps Script)

| Fungsi | Kegunaan |
|---|---|
| `resetPinOwner` | Lupa PIN Owner atau akun Owner terkunci |
| `kodeDarurat` | Kode email untuk Owner tidak sampai (jalankan setelah layar meminta kode) |
| `akhiriSemuaSesi` | Mengeluarkan semua pengguna, misalnya HP staf hilang |
| `pasangPemicu` | Notifikasi menumpuk dan tidak terkirim |
| `bersihkanCache` | Data di Sheets diubah langsung dan aplikasi belum berubah |

## Memperbarui aplikasi

- **Dari versi 1.0.x ke 1.1.0**: backend tidak berubah. Ekstrak ZIP baru, timpa isi folder proyek lama **kecuali `js/config.js`**, lalu `git add .` → `git commit -m "v1.1.0"` → `git push`.
- **Backend berubah**: tempel berkas baru → **Deploy** → **Kelola deployment** → ikon pensil → **Versi baru** → **Deploy**. URL `/exec` tetap sama.
- **Frontend berubah**: naikkan `VERSI` di `sw.js`, lalu `git add .` → `git commit -m "pembaruan"` → `git push`.

## Batas yang perlu diketahui

- Gmail biasa mengirim sekitar 100 email per hari, Google Workspace sekitar 1.500. Kode masuk perangkat baru ikut memakai kuota ini.
- Akun Google gratis memberi jatah pemicu sekitar 90 menit per hari. Notifikasi dikirim tiap menit, jadi bisa terlambat sampai satu menit.
- Foto menu disimpan di Google Drive dengan akses "siapa saja yang punya tautan" supaya tampil di halaman publik. Bukti transfer, foto serah terima, dan dokumen tetap privat.
