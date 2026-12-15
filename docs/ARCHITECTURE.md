# Arsitektur NutriQuest

## 1. Gambaran umum

NutriQuest adalah satu aplikasi **Next.js 15 (App Router)** yang berjalan sebagai satu proses Node.js. Data disimpan di **satu file SQLite** melalui modul bawaan `node:sqlite`. Tidak ada layanan eksternal: tidak ada database server, layanan auth, atau penyimpanan file terpisah.

```mermaid
flowchart TB
    subgraph Browser["Browser / PWA (HP & desktop)"]
        UI["Halaman React + Tailwind"]
        Game["State game sementara (zustand)"]
        SW["Service worker: aset statis + materi edukasi"]
        Export["Ekspor PDF (jsPDF) & Excel (xlsx) di browser"]
    end

    subgraph Node["Proses Node.js (next start)"]
        MW["Middleware: cek cookie sesi + peran per rute"]
        RSC["Server components & layout (kunci alur peserta)"]
        SA["Server actions: validasi Zod, cek peran, hitung skor"]
        API["Route /api: health, laporan CSV, unggah & tampil gambar"]
        DB["src/lib/db: node:sqlite"]
    end

    File[("nutriquest.sqlite\n(NUTRIQUEST_DB_PATH)")]

    UI --> MW --> RSC
    UI --> SA
    UI --> API
    SA --> DB
    API --> DB
    RSC --> DB
    DB --> File
```

### Prinsip

1. **Server adalah sumber kebenaran.** Skor game, skor tes, poin, lencana, dan status level dihitung di server action. State zustand di browser hanya untuk interaksi sementara (kartu yang sedang ditarik, langkah aktif).
2. **Setiap aksi memeriksa sesi dan peran di server**, bukan hanya middleware. Hanya admin yang bisa membaca laporan peserta dan mengisi penilaian keterampilan.
3. **Semua masukan divalidasi Zod** (`src/lib/validations/`).
4. **Poin tidak bisa diklaim dua kali.** Indeks unik `idx_game_first_reward` memastikan hanya satu sesi per peserta per level yang memberi poin.
5. **Tanpa data pribadi sensitif.** Peserta cukup dikenal lewat inisial/nama panggilan, kode, dan kelompok usia balita. Tidak ada NIK, alamat, atau tanggal lahir.

---

## 2. Autentikasi dan sesi

| Hal | Implementasi |
|---|---|
| Kata sandi staf | `scrypt` dengan salt acak, disimpan sebagai `salt:hash` (`src/lib/auth/password.ts`) |
| Pendaftaran peserta | Terbuka. `/register` meminta nama + usia balita, lalu `createParticipantAccount` (`src/lib/auth/participant-account.ts`) membuat profil, peserta, kode unik `NQ-XXXXXX`, dan token QR dalam satu transaksi, kemudian langsung membuat sesi dan membuka `/profil?baru=1`. |
| Login peserta | Kode `NQ-XXXXXX`, atau scan QR yang membuka `/masuk/<token>` (halaman konfirmasi "Masuk sebagai …?"). Token QR: 32 byte acak base64url di tabel `participant_login_tokens`, terpisah dari kode, dan bisa diganti peserta ("Buat QR Baru"). Akun peserta tidak punya kata sandi (`password_hash` berisi penanda), jadi tidak bisa masuk lewat form email. |
| Batas percobaan | `src/lib/auth/rate-limit.ts`, di memori per IP (cf-connecting-ip / x-forwarded-for): daftar 5/jam, login kode 10/10 menit, login admin 10/10 menit, QR 20/10 menit. |
| Peran fasilitator | Dihentikan. Login fasilitator ditolak, sesi lama diabaikan (`getServerAuthContext` menyaring `role <> 'facilitator'`), `/facilitator/*` dialihkan ke `/admin/monitor`. Akunnya tidak dihapus agar riwayat penilaian tetap utuh. |
| Sesi | Token acak di cookie `nutriquest-session` (httpOnly, SameSite=Lax, 7 hari, `Secure` jika `NUTRIQUEST_APP_URL` https). Tabel `sessions` hanya menyimpan sha256 token. |
| Logout / ganti peran / ganti kata sandi | Baris sesi dihapus, sehingga akun keluar dari semua perangkat. |
| Akun admin pertama | `scripts/create-admin.mjs` (juga untuk memulihkan kata sandi admin). |

Hak akses per rute ada di `src/lib/auth/routes.ts` dan diterapkan oleh `src/middleware.ts`:

| Awalan rute | Peran |
|---|---|
| `/admin` | admin |
| `/assessment/skills` | admin |
| `/game`, `/assessment/pre-test`, `/assessment/post-test`, `/hasil`, `/profil` | participant |
| `/dashboard`, `/education` | semua peran yang login |
| `/`, `/login`, `/register`, `/masuk/[token]`, `/panduan`, `/offline`, `/forgot-password` | publik |

---

## 3. Alur peserta yang dikunci

Alurnya tiga tahap: **pre-test → rangkaian game (5 misi × N putaran) → post-test**.

`src/lib/db/flow.ts` → `participantFlow(participantId)` mengembalikan `{ hasPreTest, hasPostTest, levelsDone, settings, gate, postTestOpen, completions }`. Syarat post-test dihitung fungsi murni `computePostTestGate` di `src/lib/game/flow-rules.ts` (ada unit test):

- **Putaran** = jumlah minimum sesi `game_sessions` berstatus `completed` (lulus) di antara misi aktif. 2 berarti setiap misi sudah lulus minimal dua kali.
- **Jeda** dihitung dari `first_completed_at` terakhir di antara misi aktif, yaitu saat putaran pertama selesai.
- `postTestOpen = hasPreTest && rounds >= minRounds && now >= firstAllDoneAt + delayHours`.
- `minRounds` (bawaan 2) dan `delayHours` (bawaan 24) disimpan di `app_settings` (`post_test_min_rounds`, `post_test_delay_hours`) dan diubah admin di Konfigurasi (`src/lib/db/settings.ts`).

Kuncinya diterapkan di dua lapis:

| Tahap | Lapis tampilan (layout) | Lapis server (action) |
|---|---|---|
| Game | `game/layout.tsx` mengalihkan ke pre-test jika belum ada | `saveOutcome` menolak jika belum pre-test |
| Pre-test | Tombol ulang dihapus | Ditolak jika sudah pernah |
| Post-test | `post-test/layout.tsx` menampilkan kartu terkunci dengan tiga langkah dan jam terbuka (WIB) | Ditolak jika `postTestOpen` belum benar, atau sudah pernah |
| Laporan | — | Nilai resmi = percobaan **pertama** (`ORDER BY completed_at, rowid`) |

Level terbuka berurutan berdasarkan `participant_progress`.

---

## 4. Peta rute

### Publik
| Rute | Isi |
|---|---|
| `/` | Halaman depan: Daftar & Mulai Bermain, Panduan, langkah singkat |
| `/register` | Daftar peserta: nama + usia balita |
| `/masuk/[token]` | Konfirmasi masuk lewat QR (`noindex`) |
| `/login` | Tab Peserta (kode) dan Admin (email + kata sandi) |
| `/panduan` | Panduan lengkap semua peran |
| `/forgot-password` | Petunjuk: admin menghubungi admin lain, peserta melihat Kartu Peserta |
| `/offline` | Halaman cadangan PWA |

### Peserta
| Rute | Isi |
|---|---|
| `/dashboard` | Sapaan, tombol langkah berikutnya, Perjalanan Ibu (3 tahap), lencana, materi |
| `/profil` | Kartu Peserta: kode, QR, unduh kartu PNG, buat QR baru, ubah nama/usia |
| `/assessment/pre-test`, `/assessment/post-test` | Tes pilihan ganda, satu kali |
| `/game` | Peta 5 misi, putaran ke berapa, misi berikutnya di putaran ini |
| `/game/kenali-balita`, `/food-hunter`, `/build-my-plate`, `/solve-challenge`, `/nutrition-plan` | Level 1–5 |
| `/hasil` | Hasil akhir dan unduh menu PDF |
| `/education`, `/education/[slug]` | Materi edukasi (semua peran) |

### Admin (`/admin`, `/admin/[section]`, `/admin/monitor`)
| Rute | Isi |
|---|---|
| `/admin` | Ringkasan dan grafik |
| `/admin/participants` | Kode peserta, akun admin, peran, kata sandi, hapus |
| `/admin/reports` | Laporan dengan filter dan ekspor |
| `/admin/games` | Misi, aturan piring, skenario Level 1 dan 4 |
| `/admin/education` | Materi, bahan pangan, panduan porsi |
| `/admin/assessments` | Bank soal dan indikator keterampilan |
| `/admin/settings` | Syarat post-test (putaran, jeda jam) dan informasi konfigurasi |
| `/admin/monitor` | Pantau peserta, ekspor laporan |
| `/admin/monitor/[id]` | Detail peserta: level, tes, menu, riwayat penilaian |
| `/assessment/skills` | Checklist penilaian keterampilan (`?participant=<id>` memilih peserta) |
| `/facilitator/*` | Rute lama, dialihkan ke `/admin/monitor` |

### API
| Endpoint | Akses | Fungsi |
|---|---|---|
| `GET /api/health` | publik | Cek aplikasi dan database |
| `GET /api/education` | publik | Materi terbit, untuk cache PWA |
| `GET /api/reports/export` | admin | Data laporan (JSON, atau CSV dengan `?format=csv`) |
| `POST /api/upload` | admin | Unggah gambar PNG/JPEG/WebP ≤ 2 MB, disimpan di tabel `illustrations` |
| `GET /api/illustrations/[id]` | semua peran yang login | Menampilkan gambar yang diunggah |
| `GET /api/auth/callback` | publik | Sisa versi lama, hanya mengalihkan ke `/login` |

---

## 5. Tampilan dan bantuan

- **PlayerShell** (`src/components/layout/PlayerShell.tsx`): header + bottom nav untuk peserta. Staf yang membuka halaman bersama (misalnya Edukasi) otomatis mendapat StaffShell.
- **StaffShell**: sidebar di layar ≥1024px, top bar + bottom nav di bawahnya. Admin punya sheet **Lainnya** untuk menu tambahan.
- **QuickGuide** + `src/lib/help/guides.ts`: panduan cepat per halaman dan peran. Status sembunyi disimpan di `localStorage`.
- **Tip / HelpTip / FieldLabel** (`src/components/help/Tip.tsx`): tooltip saat hover/fokus, otomatis bergeser agar tidak keluar layar.
- **ContentManager** (`src/features/admin/ContentManager.tsx`): pola daftar + formulir yang dipakai semua halaman konten admin.
- Responsif diuji di lebar 375, 768, dan 1366 px tanpa elemen yang keluar dari wadahnya.

---

## 6. Struktur folder

```text
sqlite/schema.sql              Skema (diterapkan setiap start, idempoten)
scripts/
  create-admin.mjs             Buat/pulihkan akun admin
  backup-db.mjs                Backup konsisten saat aplikasi berjalan
src/
  middleware.ts                Cek sesi + peran per rute
  app/                         Halaman dan route API (lihat peta rute)
  features/
    auth/                      Login, kode peserta, logout
    game/                      Komponen dan action 5 level
    assessment/                Pre/post-test, penilaian keterampilan
    education/                 Daftar dan detail materi
    admin/                     Dashboard, ContentManager, panel akun/konten
  components/
    layout/                    PlayerShell, StaffShell
    help/                      Tip, QuickGuide
    staff/                     Kartu peserta untuk HP
    ui/, game/, illustrations/, pwa/, providers/
  lib/
    db/                        core (koneksi), seed (konten awal), participants, flow
    auth/                      sesi, password, aturan rute
    validations/               Skema Zod
    export/                    PDF menu dan laporan
    help/guides.ts             Isi panduan cepat
  data/mock-data.ts            Konten awal berlabel DRAFT
  stores/useGameStore.ts       State game sementara
public/                        manifest, sw.js, ikon, gambar
```
