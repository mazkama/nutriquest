# NutriQuest — Petualangan Piring Sehat

NutriQuest adalah game edukasi gizi berbasis web (PWA) untuk ibu yang memiliki balita usia 1–5 tahun. Aplikasi ini mengadaptasi program PJBL "NutriQuest" ke bentuk digital. Ibu mengerjakan pre-test, memainkan lima level petualangan, mengerjakan post-test, lalu membawa pulang rencana menu harian dalam bentuk PDF. Siapa pun bisa mendaftar sendiri dan langsung bermain. Admin memantau progres, mengisi penilaian keterampilan bila ada pendampingan, dan mengelola seluruh konten dan laporan.

Seluruh antarmuka dan konten berbahasa Indonesia.

> **Catatan konten:** Materi, soal, dan aturan bertanda `[DRAFT]` masih contoh dan harus diganti dengan materi resmi dari tim sebelum dipakai untuk penelitian. Semuanya bisa diubah dari dashboard admin tanpa mengubah kode.

---

## Peran dan alur

| Peran | Cara masuk | Yang dilakukan |
|---|---|---|
| **Peserta (ibu)** | Daftar sendiri (nama + usia balita), lalu masuk dengan kode `NQ-XXXXXX` atau scan QR di Kartu Peserta. Tanpa email dan kata sandi | Pre-test → rangkaian game (5 misi × 2 putaran) → post-test → halaman Hasil dan unduh menu PDF |
| **Admin** | Email dan kata sandi | Memantau peserta, penilaian keterampilan, mengatur syarat post-test, mengelola akun, konten game, materi, bahan pangan, porsi, bank soal, indikator, dan laporan |

Pendaftaran peserta terbuka di `/register`; admin juga bisa membuatkan kode. Peran fasilitator sudah tidak dipakai: akun lama tidak bisa masuk dan `/facilitator` dialihkan ke `/admin/monitor`. Akun admin dibuat admin lain, atau dengan skrip (lihat [Akun admin pertama](#akun-admin-pertama)).

Alur peserta dikunci berurutan:

1. **Pre-test** wajib dikerjakan sebelum game, dan hanya bisa dikerjakan sekali.
2. **Rangkaian game**: misi 1–5 terbuka satu per satu dan dimainkan **2 putaran** (setiap misi lulus dua kali). Poin hanya diberikan pada penyelesaian pertama.
3. **Post-test** terbuka setelah pre-test, 2 putaran, dan **24 jam** sejak putaran pertama selesai. Hanya sekali. Angka 2 dan 24 bisa diubah admin di Konfigurasi.
4. **Hasil akhir** (`/hasil`) menampilkan Koin Nutri, lencana, perubahan nilai, dan tombol unduh menu PDF.

### Lima level

1. **Kenali Balitaku**: profil balita fiktif dan kuis kebutuhan makannya.
2. **Food Hunter**: mengelompokkan bahan pangan ke 5 kelompok (seret-lepas atau ketuk).
3. **Build My Plate**: menyusun piring sesuai aturan yang diatur admin.
4. **Solve The Challenge**: kasus masalah makan balita (picky eater, menolak sayur, anggaran terbatas, dan lain-lain).
5. **My Nutrition Plan**: menyusun menu 5 waktu makan, menyimpan, dan mengekspor PDF.

Lencana: *Food Explorer*, *Healthy Plate*, *Nutrition Hero*.

### Bantuan di dalam aplikasi

- Setiap halaman punya **Panduan cepat** yang bisa disembunyikan, dan dibuka lagi lewat tombol bantuan (ikon pelampung).
- Ikon **?** di samping judul dan kolom menampilkan penjelasan singkat saat kursor diarahkan (atau diketuk di HP).
- Panduan lengkap untuk semua peran ada di halaman publik `/panduan`. Versi tertulisnya ada di [`docs/PANDUAN_PENGGUNAAN.md`](docs/PANDUAN_PENGGUNAAN.md).

---

## Stack

- **Next.js 15** (App Router, Server Actions), **React 19**, TypeScript strict
- **Tailwind CSS v4**, lucide-react, Recharts
- **SQLite** lewat modul bawaan `node:sqlite`. Tidak butuh server database terpisah.
- Zod untuk validasi, zustand untuk state UI game, `@dnd-kit` untuk seret-lepas
- jsPDF dan xlsx untuk ekspor PDF dan Excel
- PWA: manifest, service worker, halaman `/offline`

Semua skor dihitung di server, dan setiap aksi memeriksa peran pengguna di server.

---

## Kebutuhan

- **Node.js 22.5 atau lebih baru** (disarankan **Node 24 LTS**). Versi lama tidak punya `node:sqlite`.
- npm
- Disk yang **permanen** untuk file database. Lihat [Deployment](#deployment).

---

## Menjalankan di komputer sendiri

```bash
npm install
cp .env.example .env.local          # opsional, nilai bawaan sudah cukup untuk lokal
node scripts/create-admin.mjs admin@contoh.id "Nama Admin"   # sekali saja, membuat admin pertama
npm run dev
```

Buka http://localhost:3000. Peserta: tekan **Daftar**. Admin: masuk lewat tab **Admin**.

Database dibuat otomatis di `.data/nutriquest.sqlite` saat aplikasi pertama kali berjalan. Skema diambil dari `sqlite/schema.sql`, dan konten awal (level, soal, materi, bahan pangan, semuanya berlabel DRAFT) diisi otomatis sekali.

> Jangan menjalankan dua `npm run dev` dari folder yang sama: keduanya memakai folder `.next` yang sama dan saling merusak (gejalanya "Internal Server Error"). Jika perlu server kedua, beri folder build sendiri: `NEXT_DIST_DIR=.next-kedua npx next dev -p 3100`.

### Akun admin pertama

```bash
node scripts/create-admin.mjs <email> "<Nama Lengkap>"
```

- Kata sandi ditanyakan (tidak tampil di layar), minimal 8 karakter. Untuk otomasi, isi lewat variabel `NUTRIQUEST_ADMIN_PASSWORD`.
- Jika email sudah ada, skrip mengganti kata sandi, nama, dan perannya, lalu mengeluarkan semua sesi lamanya. Ini juga cara memulihkan admin yang lupa kata sandi.
- Skrip memakai database yang sama dengan aplikasi (`NUTRIQUEST_DB_PATH` jika diatur). Jalankan dari folder proyek.

Setelah admin pertama ada, akun lain dibuat dari dashboard: **Admin → Peserta & Peran**.

---

## Variabel lingkungan

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NUTRIQUEST_DB_PATH` | Tidak | Lokasi file database. Bawaan `.data/nutriquest.sqlite`. Di server, arahkan ke disk permanen, misalnya `/var/lib/nutriquest/nutriquest.sqlite`. |
| `NUTRIQUEST_APP_URL` | Ya di produksi | URL publik, misalnya `https://nutriquest.contoh.id`. Jika diawali `https://`, cookie login diberi tanda `Secure`. |
| `PORT` | Tidak | Port untuk `npm start`. Bawaan 3000. |
| `NEXT_DIST_DIR` | Tidak | Folder build Next.js. Bawaan `.next`. Hanya untuk menjalankan server kedua. |
| `NUTRIQUEST_ADMIN_PASSWORD` | Tidak | Hanya dibaca oleh `scripts/create-admin.mjs`. |

---

## Perintah

```bash
npm run dev         # server pengembangan (Turbopack)
npm run build       # build produksi
npm start           # menjalankan hasil build
npm test            # unit test logika game, asesmen, dan validasi
npm run typecheck
npm run lint
```

---

## Deployment

Aplikasi ini menyimpan data di **satu file SQLite**, jadi butuh server dengan **disk permanen** dan proses Node yang terus berjalan. Platform serverless seperti **Vercel atau Netlify tidak cocok**: file database di sana tidak permanen, sehingga data bisa hilang.

Pilihan yang cocok: VPS (Ubuntu + Node 24 + pm2/systemd + Nginx/Caddy), atau Railway, Render, dan Fly.io dengan *persistent volume*. Untuk sesi tatap muka tanpa internet, aplikasi juga bisa dijalankan dari laptop dan diakses HP peserta lewat hotspot.

Langkah lengkap, checklist keamanan, dan cara backup: **[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)**.

---

## Struktur proyek

```text
sqlite/schema.sql          Skema database (dibuat otomatis saat start)
scripts/create-admin.mjs   Membuat atau memulihkan akun admin
src/app/                   Halaman (App Router) dan route API
src/features/              Logika per fitur: auth, game, assessment, education, admin
src/components/            Komponen UI, layout (PlayerShell, StaffShell), bantuan (Tip, QuickGuide)
src/lib/db/                Akses SQLite, seed konten awal, query peserta, kunci alur
src/lib/auth/              Sesi cookie, hash kata sandi (scrypt), aturan akses rute
src/lib/help/guides.ts     Isi panduan cepat per halaman
src/data/mock-data.ts      Konten awal berlabel DRAFT
public/                    Manifest PWA, service worker, ikon, gambar
docs/                      Dokumentasi
```

## Dokumentasi

- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md): deploy, keamanan, backup
- [`docs/PANDUAN_PENGGUNAAN.md`](docs/PANDUAN_PENGGUNAAN.md): panduan untuk admin dan peserta
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): arsitektur dan peta rute
- [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md): tabel dan aturan data
- [`docs/PROJECT_REQUIREMENTS.md`](docs/PROJECT_REQUIREMENTS.md): kebutuhan dan hal yang masih menunggu pemilik proyek
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md): status pengerjaan
- `memory.md`: catatan progres harian pengembangan

## Riwayat

Versi awal proyek memakai Supabase. Sejak Desember 2026 aplikasi **hanya memakai SQLite**, dan seluruh kode serta dependensi Supabase sudah dihapus.
