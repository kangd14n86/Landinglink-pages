# Lotus Link — Scaffold Fase 1 (Vanilla)

Clone Taplink milik sendiri, 2 repo terpisah. Tanpa Bootstrap, tanpa build step.

## Struktur

- `taplink-builder/` — editor admin (1 file `index.html`). Buka di browser, buat PIN pertama kali, edit halaman & block (drag-drop), ekspor JSON / publish via GitHub API.
- `taplink-pages/` — renderer publik (GitHub Pages). Membaca `pages/<slug>.json` dan menggambar landing page mobile-first + PWA.

## Cara pakai

1. Buat 2 repo GitHub: `taplink-builder` dan `taplink-pages` (bisa lewat GHDev).
2. Upload isi folder masing-masing ke repo-nya. Aktifkan GitHub Pages (branch `main`, folder root) untuk keduanya.
3. Buka Builder → edit halaman `lghreport-management` (sudah dimigrasi 1:1 dari Taplink: 5 link Report, tema teal + efek hujan).
4. Publish: tombol **Ekspor JSON** → upload file ke `taplink-pages/pages/<slug>.json`, atau isi PAT fine-grained di panel Publish untuk publish otomatis via GitHub API.
5. Halaman publik: `https://<user>.github.io/taplink-pages/?p=lghreport-management`
6. LGH Link APK: arahkan link bawaan dari `lghreport-management.taplink.site` ke URL baru di atas.

## Block Fase 1

Link, Teks, Judul Seksi, Ikon Sosial, Gambar, Video YouTube, Daftar Harga, FAQ, Hitung Mundur, Peta, HTML Kustom, Garis Pemisah. Semua block mendukung sembunyi/tampil + jadwal tampil.

## Tema Fase 1

Lotus Dark Teal (+efek hujan), Lotus Dark, AMOLED, Terang, Kontras Tinggi — via CSS Variables, gampang ditambah.

## Belum termasuk (Fase 2/3)

Click analytics + grafik, pixel manager, carousel/musik, form lead capture + CRM, multibahasa, custom domain per halaman. Lihat `../ANALISA-TAPLINK-PRO-DAN-BLUEPRINT.md`.

## Catatan keamanan

- PIN builder disimpan sebagai hash SHA-256 di localStorage browser saja.
- PAT GitHub tidak pernah di-hardcode; hanya diisi manual di Builder dan disimpan di browser. Gunakan fine-grained PAT dengan izin Contents: write untuk repo `taplink-pages` saja.
- Block HTML Kustom menjalankan HTML apa adanya — hanya pakai untuk halaman milik sendiri.
