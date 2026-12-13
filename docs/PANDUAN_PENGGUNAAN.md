# Panduan Penggunaan NutriQuest

Panduan ini untuk admin, fasilitator, dan peserta. Di dalam aplikasi, setiap halaman juga punya **Panduan cepat** di bagian atas. Ikon **?** di samping judul dan kolom memberi penjelasan singkat saat diarahkan kursor (atau diketuk di HP). Versi web panduan ini ada di halaman `/panduan`.

---

## Alur satu sesi

```mermaid
flowchart LR
    A[Fasilitator membuat kode peserta] --> B[Ibu masuk dengan kode]
    B --> C[Pre-test]
    C --> D[Level 1–5]
    D --> E[Post-test]
    E --> F[Hasil + unduh menu PDF]
    F --> G[Fasilitator mengisi penilaian keterampilan]
    G --> H[Ekspor laporan]
```

---

## Peserta (ibu)

**Masuk:** di halaman Masuk, pilih tab **Peserta**, lalu ketik kode dari fasilitator (contoh `NQ-7K2M9P`). Tidak perlu email atau kata sandi. Simpan kode ini untuk melanjutkan di lain waktu atau dari HP lain.

**Ikuti tombol hijau besar** di Beranda. Tombol itu selalu menunjukkan langkah berikutnya:

1. **Pre-test**: jawab sesuai pengetahuan Ibu saat ini. Hanya dikerjakan sekali.
2. **Peta Game**: level terbuka satu per satu.
   - *Kenali Balitaku*: baca profil balita, pilih jawaban, baca penjelasannya.
   - *Food Hunter*: tarik kartu makanan ke kelompok yang tepat. Di HP: ketuk kartu, lalu ketuk kotaknya.
   - *Build My Plate*: isi piring dengan beberapa kelompok pangan, lalu tekan Periksa.
   - *Solve The Challenge*: pilih solusi terbaik untuk kasus masalah makan.
   - *My Nutrition Plan*: isi lima waktu makan, simpan, lalu unduh PDF.
3. **Post-test**: terbuka setelah kelima level selesai. Hanya sekali.
4. **Hasil**: Koin Nutri, lencana, perubahan nilai, dan tombol **Unduh Menu (PDF)**.

Level yang sudah selesai boleh dimainkan ulang untuk latihan. Koin hanya diberikan pada penyelesaian pertama. Menu **Edukasi** berisi materi gizi balita yang bisa dibaca kapan saja.

> NutriQuest adalah media edukasi. Jika anak memiliki masalah gizi atau kondisi khusus, konsultasikan dengan bidan, petugas gizi, atau tenaga kesehatan.

---

## Fasilitator

**Masuk:** tab **Fasilitator/Admin**, dengan email dan kata sandi dari admin.

**Sebelum sesi**
1. Di **Portal Fasilitator**, bagian **Buat Kode Peserta**, isi inisial atau nama panggilan ibu (tanpa nama lengkap atau data pribadi lain) dan usia balita, lalu klik **Buat Kode**.
2. Catat kodenya dan berikan kepada ibu. Peserta yang dibuat fasilitator otomatis menjadi peserta binaannya.

**Selama sesi**
- Tabel/kartu peserta menampilkan level yang selesai, nilai pre-test, dan nilai post-test. Klik **Detail** untuk melihat menu dan riwayat.
- Bantu ibu yang kesulitan, dan diskusikan pembahasan Level 4 bersama.

**Setelah sesi**
1. Klik **Nilai Keterampilan**, pilih peserta, beri skor tiap indikator, tambahkan catatan, lalu simpan. Penilaian boleh diisi lebih dari sekali.
2. Unduh laporan dengan tombol **PDF** atau **Excel**.

Lupa kata sandi? Hubungi admin. Admin dapat membuat kata sandi baru.

---

## Admin

Menu ada di sidebar (desktop) atau bottom nav + **Lainnya** (HP).

| Menu | Isi |
|---|---|
| **Ringkasan** | Jumlah peserta, rata-rata nilai, grafik pre-test dan post-test, ekspor PDF/Excel |
| **Peserta & Peran** | Buat kode peserta, buat akun staf, ubah peran, ganti kata sandi staf, hapus akun, tugaskan peserta ke fasilitator |
| **Laporan** | Tabel semua peserta dengan pencarian dan filter usia, ekspor PDF, Excel, dan CSV |
| **Game & Aturan** | Judul, deskripsi, dan ambang lulus lima misi; aturan Build My Plate; skenario Level 1 dan Level 4 |
| **Materi & Pangan** | Artikel edukasi, bahan pangan (dengan gambar), dan panduan porsi per usia |
| **Instrumen Asesmen** | Bank soal pre-test/post-test dan indikator keterampilan |
| **Konfigurasi** | Informasi konfigurasi dan keamanan |

**Pola mengelola konten** (sama di semua halaman konten):
- Daftar di kiri (atau di atas pada HP) bisa dicari. Klik item untuk mengubahnya di formulir.
- **+ Tambah** membuat item baru.
- Ikon **tempat sampah** menghapus item setelah konfirmasi. Item yang sudah dipakai peserta (misalnya soal yang sudah dijawab) tidak dihapus, hanya **dinonaktifkan**, agar laporan lama tetap utuh.
- Soal dan skenario wajib punya satu jawaban yang ditandai benar.
- Materi baru tampil ke peserta jika **Terbitkan** dicentang.
- Gambar: PNG, JPEG, atau WebP, maksimal 2 MB.

**Akun**
- Admin tidak bisa menghapus atau menurunkan peran akunnya sendiri. Gunakan akun admin lain.
- Fasilitator yang sudah mengisi penilaian keterampilan tidak bisa dihapus, agar riwayat penilaian tetap utuh. Ubah perannya atau ganti kata sandinya jika akses perlu dicabut.
- Menghapus peserta juga menghapus seluruh nilai dan menunya. **Ekspor laporan dulu.**
- Mengubah peran atau kata sandi mengeluarkan akun itu dari semua perangkat.

**Saran sebelum penelitian dimulai**
- Ganti semua konten bertanda `[DRAFT]` dengan materi resmi yang sudah divalidasi pembimbing.
- Jangan mengubah bank soal setelah sesi berjalan, agar nilai pre-test dan post-test tetap sebanding.
- Ganti kata sandi akun demo, atau hapus akunnya.
