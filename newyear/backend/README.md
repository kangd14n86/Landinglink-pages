# New Year Reservation 2026–2027 — Web PWA

Aplikasi booking malam tahun baru Lotus Garden Hotel.
Database tetap spreadsheet **NEW YEAR RESERVATION 2026-2027**
(sheet RESERVASI baris 13–72, termasuk venue HAMPERS take away).
Formula sheet tidak pernah disentuh aplikasi — hanya kolom input yang ditulis.

## Isi paket
- `index.html` — aplikasi PWA (dashboard, daftar reservasi, form, laporan hampers)
- `manifest.webmanifest`, `sw.js`, `icon.svg` — kelengkapan PWA (bisa di-install)
- `Code.gs` — backend Google Apps Script

## Cara mengaktifkan (sekali saja, oleh owner)

### 1. Backend Apps Script
1. Buka spreadsheet NEW YEAR RESERVATION 2026-2027 → Extensions → Apps Script.
2. Hapus isi editor, tempel seluruh isi `Code.gs`.
3. Di fungsi `setupPin()`, ganti `GANTI_PIN_FO/FB/SALES/FOX` dengan PIN tim
   (jangan kirim PIN lewat chat).
4. Jalankan fungsi `setupPin` sekali (Run), izinkan akses bila diminta.
   PIN tersimpan sebagai hash SHA-256 di Script Properties.
5. Hapus PIN dari kode `setupPin()` (kembalikan ke teks `GANTI_PIN_...`), simpan.
6. Deploy → New deployment → Web app:
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Salin URL Web App yang berakhiran `/exec`.

### 2. Frontend
1. Buka `index.html`, ganti baris
   `const GAS_URL = "GANTI_DENGAN_URL_WEB_APP_APPS_SCRIPT";`
   dengan URL `/exec` dari langkah 1.7.
2. Upload `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`
   ke hosting statis (mis. repo GitHub Pages).
3. Buka URL-nya di HP → menu browser → **Install app / Tambahkan ke layar utama**.

Selama `GAS_URL` belum diganti, aplikasi berjalan **MODE DEMO**
(data contoh di perangkat, PIN bebas) untuk mencoba tampilan.

## Catatan keamanan
- Login PIN per departemen (FO/FB/SALES/FOX), dicek di backend setiap request.
- Backend memvalidasi venue/status/departemen/payment dan hanya menulis
  kolom input; kolom formula NO/CAPACITY/AMOUNT terkunci untuk semua orang
  selain owner (protected ranges di sheet).
- Ganti PIN: ubah di `setupPin()`, jalankan lagi, hapus lagi dari kode.
  Deployment tidak perlu dibuat ulang untuk ganti PIN.

## Langkah berikutnya (Android)
Sesudah web stabil, APK Android dibuat sebagai wrapper dari web yang sama
(model H.O.M.T) lewat GitHub Actions — satu kode untuk web dan Android.
