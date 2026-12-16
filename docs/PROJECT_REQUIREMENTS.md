# Kebutuhan Proyek NutriQuest

**Nama:** NutriQuest — Petualangan Piring Sehat
**Jenis:** game edukasi gizi berbasis web (PWA), adaptasi digital program PJBL NutriQuest
**Bahasa:** seluruh antarmuka dan konten berbahasa Indonesia
**Acuan:** *NutriQuest Development Brief* (acuan utama versi web) dan *Proposal PJBL* (terutama Bab III dan Lampiran 2)

> **Perubahan Desember 2026 (permintaan klien), menggantikan bagian di bawah yang bertentangan:**
> - **Akses terbuka.** Peserta mendaftar sendiri (nama + usia balita), langsung mendapat kode `NQ-XXXXXX` dan Kartu Peserta ber-QR untuk masuk lagi. Admin tetap bisa membuatkan kode.
> - **Peran fasilitator dihapus.** Pemantauan peserta dan penilaian keterampilan dipindah ke admin.
> - **Alur 3 tahap:** pre-test → rangkaian game → post-test. Post-test terbuka setelah kelima misi dimainkan **2 putaran** dan **24 jam** sejak putaran pertama selesai (kedua angka bisa diubah admin).

---

## 1. Tujuan

1. Meningkatkan pengetahuan ibu tentang gizi balita usia 1–5 tahun.
2. Melatih ibu mengenali kelompok bahan pangan.
3. Mengajarkan komposisi piring seimbang sesuai porsi balita.
4. Membantu ibu memecahkan masalah makan balita sehari-hari.
5. Melatih ibu menyusun menu harian yang bisa dibawa pulang.
6. Mengukur perubahan pengetahuan (pre-test vs post-test) dan keterampilan (observasi fasilitator).

## 2. Pengguna dan keputusan desain

| Peran | Kebutuhan |
|---|---|
| **Peserta (ibu)** | Masuk semudah mungkin di HP, mengikuti alur yang jelas, membawa pulang menu PDF |
| **Fasilitator** | Membuat akses peserta di lokasi, memantau progres, mengisi observasi keterampilan, mengekspor laporan |
| **Admin** | Mengelola akun, seluruh konten, dan laporan tanpa mengubah kode |

Keputusan bersama pemilik proyek (13 Des 2026):

- **Tiga peran dipertahankan.** Mode tamu tanpa akun ditolak karena hasil pre-test/post-test harus bisa dilacak per peserta untuk penelitian.
- **Peserta masuk dengan kode** `NQ-XXXXXX` yang dibuat fasilitator/admin. Tanpa email dan kata sandi, cukup inisial/nama panggilan dan kelompok usia balita.
- **Pendaftaran mandiri ditutup.**
- **Alur dikunci:** pre-test → Level 1–5 → post-test → hasil. Pre-test dan post-test masing-masing hanya sekali.

## 3. Kebutuhan fungsional

### Peserta
- [x] Masuk dengan kode peserta
- [x] Beranda dengan tombol "langkah berikutnya", progres, poin, lencana, status tes, materi
- [x] Pre-test dan post-test sekali, dinilai di server
- [x] Lima level berurutan, boleh diulang, poin hanya sekali per level
  - [x] Level 1 Kenali Balitaku: profil balita fiktif + kuis + penjelasan
  - [x] Level 2 Food Hunter: klasifikasi 5 kelompok pangan (seret-lepas dan ketuk)
  - [x] Level 3 Build My Plate: penilaian piring berdasarkan aturan dari admin
  - [x] Level 4 Solve The Challenge: kasus masalah makan (picky eater, menolak sayur, preferensi terbatas, anggaran terbatas, makanan baru, pola tidak teratur)
  - [x] Level 5 My Nutrition Plan: menu 5 waktu makan, simpan, ubah, ekspor PDF
- [x] Lencana Food Explorer, Healthy Plate, Nutrition Hero
- [x] Halaman Hasil: koin, lencana, perubahan nilai, menu, unduh PDF, pesan konsultasi ke tenaga kesehatan
- [x] Materi edukasi dengan pencarian dan kategori

### Fasilitator
- [x] Membuat kode peserta (otomatis menjadi binaannya)
- [x] Melihat hanya peserta binaan: level, nilai pre/post, menu, riwayat
- [x] Penilaian keterampilan dengan indikator dan skala yang diatur admin, plus catatan
- [x] Ekspor laporan PDF dan Excel

### Admin
- [x] Akun: buat kode peserta, buat akun staf, ubah peran, ganti kata sandi staf, hapus akun, tugaskan peserta ke fasilitator
- [x] Game: judul, deskripsi, ambang lulus, status aktif lima misi; aturan piring; skenario dan soal Level 1 dan 4
- [x] Konten: materi edukasi, bahan pangan (dengan unggah gambar), panduan porsi
- [x] Asesmen: bank soal pre/post-test dengan bobot, indikator keterampilan
- [x] Ringkasan dengan grafik, laporan dengan filter, ekspor PDF/Excel/CSV
- [x] Hapus konten aman: konten yang sudah dipakai peserta dinonaktifkan, bukan dihapus

### Bantuan
- [x] Panduan cepat per halaman dan per peran, bisa disembunyikan dan dibuka lagi
- [x] Tooltip "?" pada judul, kolom, dan tombol penting
- [x] Halaman publik `/panduan`

## 4. Kebutuhan non-fungsional

- [x] **Keamanan:** peran diperiksa di server pada setiap aksi; validasi Zod; skor dihitung di server; kata sandi di-hash scrypt; cookie sesi httpOnly; token sesi disimpan sebagai hash.
- [x] **Privasi:** tidak mengumpulkan NIK, alamat, tanggal lahir, atau nama lengkap anak.
- [x] **Responsif:** diuji di lebar 375, 768, dan 1366 px tanpa elemen yang keluar dari wadahnya.
- [x] **PWA:** manifest, ikon, service worker untuk aset statis dan materi edukasi, halaman offline. Game dan tes tetap butuh koneksi ke server.
- [x] **Data:** SQLite satu file; dapat dicadangkan saat berjalan (`scripts/backup-db.mjs`).
- [ ] **Pembatas percobaan login.** Belum ada; disarankan di reverse proxy (lihat `DEPLOYMENT.md`).

## 5. Menunggu pemilik proyek

Aplikasi tidak mengarang klaim gizi, sitasi, atau instrumen tervalidasi. Hal berikut menunggu keputusan atau materi dari pemilik:

1. **Materi dan soal resmi.** Konten awal di `src/data/mock-data.ts` berlabel `[DRAFT]` dan harus diganti lewat dashboard admin, terutama bank soal pre-test/post-test.
2. **Kriteria Build My Plate dan panduan porsi Level 5** berdasarkan acuan resmi (misalnya Isi Piringku / AKG per kelompok usia).
3. **Rumus penilaian**: bobot soal, ambang lulus level, dan skala indikator keterampilan.
4. **Kebutuhan offline**: apakah sesi butuh mode tanpa internet penuh (saat ini bisa dijalankan dari laptop di jaringan lokal).
5. **Hubungan dengan board game fisik**: apakah aplikasi menggantikan atau mendampingi papan permainan (dadu, pion, 2–4 pemain hanya ada di proposal fisik).

## 6. Tambahan opsional dari proposal

- [ ] Kuesioner evaluasi pengguna (Lampiran 4)
- [ ] Persetujuan penggunaan data sebelum mulai
- [ ] Tautan Buku KIA digital (saat ini baru disebut di `/panduan`)
- [ ] Isian alasan pemilihan di Build My Plate
- [ ] Umpan balik tertulis fasilitator atas menu peserta
- [x] Pesan konsultasi ke tenaga kesehatan (`/panduan`, `/hasil`, footer, PDF)
