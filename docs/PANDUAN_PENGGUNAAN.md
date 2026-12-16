# Panduan Penggunaan NutriQuest

Panduan ini untuk peserta (ibu) dan admin. Di dalam aplikasi, setiap halaman juga punya **Panduan cepat** di bagian atas. Ikon **?** di samping judul dan kolom memberi penjelasan singkat saat diarahkan kursor (atau diketuk di HP). Versi web panduan ini ada di halaman `/panduan`.

NutriQuest terbuka untuk siapa saja: ibu mendaftar sendiri tanpa perlu meminta kode ke petugas. Peran fasilitator sudah tidak dipakai; pemantauan dan penilaian keterampilan dilakukan admin.

---

## Alur peserta: 3 tahap

```mermaid
flowchart LR
    A[Daftar: nama + usia balita] --> B[Kartu Peserta: kode + QR]
    B --> C[Tahap 1: Pre-test]
    C --> D[Tahap 2: Rangkaian game<br/>5 misi × 2 putaran]
    D --> E{Sudah 2 putaran<br/>dan lewat 24 jam?}
    E -- belum --> D
    E -- ya --> F[Tahap 3: Post-test]
    F --> G[Hasil + unduh menu PDF]
```

Angka 2 putaran dan 24 jam adalah bawaan. Admin bisa mengubahnya di **Konfigurasi**.

---

## Peserta (ibu)

**Daftar:** buka halaman awal, tekan **Daftar & Mulai Bermain**, isi nama (atau nama panggilan) dan usia balita. Ibu langsung masuk dan mendapat **Kartu Peserta** berisi kode (contoh `NQ-7K2M9P`) dan QR.

**Simpan Kartu Peserta.** Tekan **Unduh Kartu** atau foto layarnya. Kartu ini bisa dibuka lagi kapan saja lewat tombol profil (ikon orang) di kanan atas.

**Masuk lagi**, pilih salah satu:
- **Scan QR** dengan kamera HP, lalu tekan **Ya, Masuk**.
- Buka halaman **Masuk**, tab **Peserta**, lalu ketik kodenya.

Siapa pun yang memegang kode atau QR bisa membuka akun Ibu. Jika kartu tersebar, buka profil dan tekan **Buat QR Baru**: QR lama langsung tidak berlaku. Kodenya tetap sama. Nama dan usia balita bisa diperbaiki di profil.

**Ikuti tombol hijau besar** di Beranda. Bagian **Perjalanan Ibu** menunjukkan ketiga tahap:

1. **Pre-test**: jawab sesuai pengetahuan Ibu saat ini. Hanya dikerjakan sekali. Setelah itu peta game terbuka.
2. **Rangkaian game**: lima misi terbuka satu per satu.
   - *Kenali Balitaku*: baca profil balita, pilih jawaban, baca penjelasannya.
   - *Food Hunter*: tarik kartu makanan ke kelompok yang tepat. Di HP: ketuk kartu, lalu ketuk kotaknya.
   - *Build My Plate*: isi piring dengan beberapa kelompok pangan, lalu tekan Periksa.
   - *Solve The Challenge*: pilih solusi terbaik untuk kasus masalah makan.
   - *My Nutrition Plan*: padukan makanan pokok, lauk, sayur, dan buah untuk lima waktu makan. Skor muncul di akhir (maksimal 100), lalu unduh PDF.

   Setelah kelima misi selesai, mainkan ulang semuanya sekali lagi (**putaran 2**). Misi yang perlu dimainkan diberi tanda oranye **Main Putaran 2** di peta. Koin Nutri hanya diberikan saat misi pertama kali selesai.
3. **Post-test**: terbuka jika kedua syarat terpenuhi: sudah **2 putaran penuh** dan sudah **24 jam** sejak putaran pertama selesai. Halaman post-test dan Beranda menunjukkan jam tepatnya. Hanya dikerjakan sekali.
4. **Hasil**: Koin Nutri, lencana, perubahan nilai pre-test ke post-test, dan tombol **Unduh Menu (PDF)**.

Menu **Edukasi** berisi materi gizi balita yang bisa dibaca kapan saja, termasuk saat menunggu post-test.

> NutriQuest adalah media edukasi. Jika anak memiliki masalah gizi atau kondisi khusus, konsultasikan dengan bidan, petugas gizi, atau tenaga kesehatan.

---

## Admin

**Masuk:** tab **Admin** di halaman Masuk, dengan email dan kata sandi.

Menu ada di sidebar (desktop) atau bottom nav + **Lainnya** (HP).

| Menu | Isi |
|---|---|
| **Ringkasan** | Jumlah peserta, rata-rata nilai, grafik pre-test dan post-test, ekspor PDF/Excel |
| **Peserta & Peran** | Buat kode untuk ibu yang perlu dibantu, buat akun admin, ubah peran, ganti kata sandi admin, hapus akun |
| **Laporan** | Tabel semua peserta dengan pencarian dan filter usia, ekspor PDF, Excel, dan CSV |
| **Game & Aturan** | Judul, deskripsi, dan ambang lulus lima misi; aturan Build My Plate; skenario Level 1 dan Level 4 |
| **Materi & Pangan** | Artikel edukasi, bahan pangan (dengan gambar), dan panduan porsi per usia |
| **Instrumen Asesmen** | Bank soal pre-test/post-test (tambah satu per satu atau impor dari Excel) dan indikator keterampilan |
| **Pantau Peserta** | Progres tiap peserta, detail (menu dan riwayat), ekspor laporan |
| **Nilai Keterampilan** | Checklist observasi keterampilan, untuk sesi dengan pendampingan langsung |
| **Konfigurasi** | **Syarat post-test** (jumlah putaran, jeda jam) dan informasi keamanan |

**Syarat post-test** (menu Konfigurasi)
- **Jumlah putaran** 1–5. Satu putaran = kelima misi selesai.
- **Jeda (jam)** 0–168, dihitung dari saat kelima misi pertama kali selesai. 0 berarti tanpa jeda.
- Perubahan langsung berlaku untuk semua peserta yang belum mengerjakan post-test.

**Pola mengelola konten** (sama di semua halaman konten):
- Daftar di kiri (atau di atas pada HP) bisa dicari. Klik item untuk mengubahnya di formulir.
- **+ Tambah** membuat item baru.
- Ikon **tempat sampah** menghapus item setelah konfirmasi. Item yang sudah dipakai peserta (misalnya soal yang sudah dijawab) tidak dihapus, hanya **dinonaktifkan**, agar laporan lama tetap utuh.
- Soal dan skenario wajib punya satu jawaban yang ditandai benar.
- Materi baru tampil ke peserta jika **Terbitkan** dicentang.
- Gambar: PNG, JPEG, atau WebP, maksimal 2 MB.

**Akun**
- Admin tidak bisa menghapus atau menurunkan peran akunnya sendiri. Gunakan akun admin lain.
- Akun fasilitator lama tidak bisa masuk lagi dan ditandai **Fasilitator (nonaktif)**. Akun ini tidak dihapus agar riwayat penilaian keterampilannya tetap utuh. Jika perlu, ubah perannya menjadi Admin.
- Menghapus peserta juga menghapus seluruh nilai dan menunya. **Ekspor laporan dulu.**
- Mengubah peran atau kata sandi mengeluarkan akun itu dari semua perangkat.
- Pendaftaran dibatasi 5 akun per jam per jaringan, dan percobaan masuk 10 kali per 10 menit, untuk mencegah penyalahgunaan.

**Menambah banyak soal sekaligus (Impor dari Excel)**
1. Buka **Instrumen Asesmen**, klik **Unduh template**.
2. Isi sheet **Soal**, satu soal per baris: pertanyaan, jenis (`keduanya`, `pre`, atau `post`; kosong = keduanya), bobot 1-100 (kosong = 10), Pilihan A-F (minimal 2), dan huruf jawaban benar. Contoh ada di sheet **Petunjuk**.
3. Klik **Impor dari Excel** dan pilih file (.xlsx atau .csv, maksimal 200 soal).
4. Periksa pratinjau. Baris bermasalah ditampilkan beserta alasannya dan tidak ikut disimpan. Soal yang sudah ada di bank soal ditolak.
5. Klik **Simpan**. Soal langsung aktif dan bisa diedit satu per satu seperti biasa.

**Saran sebelum penelitian dimulai**
- Ganti semua konten bertanda `[DRAFT]` dengan materi resmi yang sudah divalidasi pembimbing.
- Jangan mengubah bank soal setelah sesi berjalan, agar nilai pre-test dan post-test tetap sebanding.
- Ganti kata sandi akun demo, atau hapus akunnya.
