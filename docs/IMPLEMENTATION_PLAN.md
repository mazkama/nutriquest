# Status Pengerjaan NutriQuest

Dokumen ini merangkum fase pengerjaan dan statusnya. Catatan harian yang lebih rinci ada di `memory.md` di root proyek.

## Ringkasan fase

| Fase | Isi | Status |
|---|---|---|
| 1. Analisis | Kebutuhan, peran, rute, skema | Selesai |
| 2. Kerangka UI | Layout, halaman, komponen dasar, ilustrasi | Selesai |
| 3. Data dan auth | Awalnya Supabase, **diganti SQLite lokal** (`node:sqlite`) dengan sesi cookie sendiri | Selesai |
| 4. Game | Lima level, skor di server, poin sekali per level, lencana, menu + PDF | Selesai |
| 5. Asesmen | Pre/post-test sekali, penilaian keterampilan fasilitator | Selesai |
| 6. Admin dan laporan | Dashboard, CRUD semua konten dan akun, ekspor PDF/Excel/CSV | Selesai |
| 7. Alur dan akses peserta | Login dengan kode, alur terkunci, halaman Hasil, halaman depan dan `/panduan` | Selesai |
| 8. Bantuan dan tampilan | Panduan cepat, tooltip, layout staf (sidebar/bottom nav), audit responsif | Selesai |
| 9. Deployment | Skrip admin pertama dan backup, dokumentasi deploy | Dokumen dan skrip selesai; deploy menunggu pemilik |

## Keputusan teknis penting

| Keputusan | Alasan |
|---|---|
| SQLite satu file, bukan Supabase | Tanpa layanan eksternal dan biaya; cukup untuk skala sesi posyandu/TPMB; mudah dicadangkan dan dijalankan dari laptop |
| Peserta login dengan kode | Ibu tidak perlu email atau kata sandi; data pribadi minimal |
| Alur dikunci dan tes hanya sekali | Agar perbandingan pre-test dan post-test valid untuk penelitian |
| Konten dinonaktifkan, bukan dihapus, jika sudah dipakai | Laporan dan riwayat lama tetap utuh |
| Tidak cocok untuk Vercel/serverless | Butuh disk permanen untuk file database |

## Verifikasi terakhir (13 Des 2026)

- `npm run typecheck`, `npm run lint`, dan `npm test` (16 tes) lulus.
- Uji HTTP ujung ke ujung alur peserta: 17/17 lulus (salinan database).
- Uji HTTP CRUD admin dan akun: 29/29 lulus (salinan database).
- Audit responsif dengan Chrome headless: 26 halaman × 3 lebar (375, 768, 1366 px), 78/78 tanpa elemen keluar wadah.
- `scripts/create-admin.mjs` dan `scripts/backup-db.mjs` diuji pada database baru dan salinan.

## Belum dikerjakan

- Pembatas percobaan login di aplikasi (sementara lewat reverse proxy).
- Tambahan opsional dari proposal: kuesioner Lampiran 4, persetujuan data, tautan Buku KIA, alasan di Build My Plate, umpan balik fasilitator atas menu.
- Sistem migrasi skema bernomor (saat ini hanya `CREATE ... IF NOT EXISTS`).
- Penggantian konten `[DRAFT]` dengan materi resmi (menunggu pemilik).
