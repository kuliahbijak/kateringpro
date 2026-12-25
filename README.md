# KateringPro — frontend

Aplikasi web operasional katering: halaman publik, portal klien, dan aplikasi staf (Owner, Admin, Dapur, Kurir).
Berjalan di GitHub Pages dan berkomunikasi dengan backend Google Apps Script lewat REST API.

| Berkas | Isi |
|---|---|
| `index.html` | Halaman publik: meja putar 3D, paket menu, kalkulator, form penawaran, chat CS |
| `js/sajian.js` | Teks, warna, dan sajian pembuka meja putar di halaman publik. Boleh diubah |
| `portal.html` | Portal klien, dibuka lewat tautan privat |
| `app.html` | Aplikasi staf, bisa dipasang di HP (PWA) |
| `js/config.js` | **Satu-satunya berkas yang perlu diisi:** alamat `/exec` Apps Script |
| `demo/` | Mode demo (`?demo=1` atau saat alamat server belum diisi). Boleh dihapus |

Langkah pemasangan ada di `PANDUAN-INSTALASI.md`.

**Setelah mengubah berkas frontend**, naikkan `VERSI` di `sw.js` supaya perangkat yang sudah memasang aplikasi mengambil versi baru. Jangan menaruh token, kunci API, atau berkas `.gs` di repository ini.
