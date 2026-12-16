# NutriQuest

## Acuan

- `docs/PROJECT_REQUIREMENTS.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/ARCHITECTURE.md`, dan `docs/DATABASE_SCHEMA.md`.
- `/home/alanmarkup/Downloads/NutriQuest-Development-Brief.md`. Ini acuan utama versi web: adaptasi digital dari proposal, bukan salinannya.
- `/home/alanmarkup/Downloads/PROPOSAL PJBL.pdf`, terutama Bab III dan Lampiran 2. Alur lima misi, papan permainan, profil balita fiktif, bahan pangan, tantangan, dan rencana menu menjadi acuan versi web.

## Status 13 Desember 2026

Pekerjaan dijeda atas permintaan pemilik setelah perbaikan error impor. Gunakan SQLite lokal saja. Catatan Supabase di dokumen lama sudah tidak berlaku untuk konfigurasi aplikasi. Lingkungan menggunakan Node.js 24, skema di `sqlite/schema.sql`, database default di `.data/nutriquest.sqlite` dan lokasi opsional melalui `NUTRIQUEST_DB_PATH`.

## Progres

- [x] Baca rancangan dan tinjau implementasi yang ada.
- [x] Hapus referensi `PREVIEW_ROLE_COOKIE` dan `isPreview` dari kode aktif. Sesi memakai cookie `nutriquest-session` dan tabel `sessions` serta `profiles`.
- [x] Alihkan aksi admin, permainan, menu, asesmen, laporan, dan penyimpanan ilustrasi ke SQLite.
- [x] Typecheck, lint, dan 16 tes unit lulus. Server dev merespons HTTP 200 untuk `/login` dan `/api/education`. Akses anonim ke `/admin` dialihkan.

- [x] Hasil kueri SQLite dikonversi ke objek biasa agar data peserta bisa dirender di dashboard admin. Build produksi di salinan sementara lulus sebelum perbaikan konversi ini. Uji akses di salinan tersebut menunjukkan peserta dialihkan dari `/admin` dan menerima 403 untuk ekspor laporan.
- [x] Buat tiga akun demo lokal dan hubungkan peserta dengan fasilitator. Login melalui formulir di Chrome berhasil untuk `admin@nutriquest.test` ke `/admin`, `fasilitator@nutriquest.test` ke `/facilitator`, dan `peserta@nutriquest.test` ke `/dashboard` sesudah perbaikan. Kata sandi diberikan di chat, tidak dicatat di sini.

## Cek kesesuaian dengan brief dan proposal (13 Des 2026)

Acuan utama adalah brief. Papan dengan dadu dan pion, mode 2–4 pemain, dan isian anggaran atau kesukaan anak di menu hanya ada di proposal fisik, jadi tidak wajib kecuali pemilik memintanya. Proposal menjadwalkan sesi di TPMB pada Senin, 14 Desember 2026 pukul 13.00.

Sudah sesuai: peta lima level dengan status terkunci atau selesai dan poin, mekanik kelima level, pre-test dan post-test, materi edukasi, checklist fasilitator, dashboard fasilitator dan admin, simpan menu dan unduh PDF, ekspor Excel/PDF/CSV, pemisahan akses, konten dummy berlabel DRAFT.

Belum sesuai dengan brief:
- [x] Pre-test dan post-test hanya bisa dikerjakan sekali; server menolak percobaan kedua. Laporan dan snapshot memakai hasil pertama.
- [x] Alur dikunci: pre-test → level 1–5 → post-test → hasil. Penguncian ada di halaman (layout `/game` dan `/assessment/post-test`) dan di server action. Logikanya di `src/lib/db/flow.ts`.
- [x] Halaman `/hasil` berisi koin, lencana, progres, pre/post beserta selisih, menu, unduh PDF, dan pesan untuk konsultasi ke tenaga kesehatan. Ada di navigasi peserta. Ekspor PDF dipindah ke `src/lib/export/mealPlan.ts`.
- [x] Halaman pembuka punya tombol Mulai Bermain dan Panduan, serta urutan langkah. Halaman `/panduan` bersifat publik dan memuat langkah, privasi data, Buku KIA, dan pesan untuk konsultasi ke tenaga kesehatan. Beranda menampilkan tombol langkah berikutnya sesuai alur.
- [x] Peserta masuk dengan kode `NQ-XXXXXX` di tab Peserta pada `/login`. Fasilitator atau admin membuat kode di `/facilitator` dengan inisial dan usia balita. Akun kode memakai penanda password `kode-peserta`, sehingga tidak bisa masuk lewat email. `/register` dialihkan ke `/login` dan `registerAction` dihapus. Tiga peran tetap ada. Akun email lama tetap bisa masuk lewat tab Fasilitator/Admin.
- [x] Dokumentasi ditulis ulang untuk SQLite (13 Des 2026). Lihat bagian "Dokumentasi dan persiapan repo".
- [ ] Uji ujung ke ujung, tampilan di HP dan desktop, serta cek tombol mati dan halaman placeholder.

Tambahan dari proposal (opsional):
- [ ] Kuesioner evaluasi pengguna (Lampiran 4).
- [ ] Persetujuan penggunaan data.
- [x] Pesan untuk berkonsultasi ke tenaga kesehatan (`/panduan`, `/hasil`, footer, PDF).
- [ ] Tautan Buku KIA digital. Saat ini baru disebut di `/panduan`, belum ditautkan.
- [ ] Isian alasan di Build My Plate.
- [ ] Umpan balik fasilitator atas menu.

Menunggu pemilik: materi dan soal resmi tervalidasi (28 penanda DRAFT di `src/data/mock-data.ts`), rumus penilaian, kebutuhan offline, dan keputusan apakah aplikasi menggantikan atau mendampingi board game.

## Verifikasi 13 Des 2026 (setelah perubahan alur)

- Typecheck, lint, 16 tes unit, dan `npm run build` lulus.
- Uji HTTP ujung ke ujung lulus 17/17 dengan salinan database di scratchpad, bukan database asli. Yang diuji: login fasilitator, membuat kode, menolak kode salah, menolak akun kode lewat email, game terkunci sebelum pre-test, pre-test kedua ditolak, post-test ditolak sebelum 5 level, post-test tersimpan lalu yang kedua ditolak, dan laporan memakai pre-test pertama.
- Penyelesaian lima level dalam uji ditandai langsung di database karena gameplay level tidak diubah.
- Tampilan di browser belum dicek karena alat browser tidak tersedia.
- Redirect `/game` ke pre-test dikirim sebagai redirect streaming (`NEXT_REDIRECT`) dengan status 200. Ini perilaku normal Next.js.

## Layout staf (13 Des 2026)

- [x] `src/components/layout/StaffShell.tsx` dipakai admin dan fasilitator di semua halaman, termasuk `/education` dan `/assessment/skills`. Pengalihannya ada di `PlayerShell`.
- [x] Desktop memakai sidebar kiri yang dikelompokkan: Utama, Konten, Pendampingan, Sistem. Nama pengguna dan tombol Keluar ada di bawah.
- [x] Mobile memakai top bar dan bottom nav. Admin mendapat 4 menu ditambah "Lainnya" (lembar menu sisa dan Keluar). Fasilitator mendapat 3 menu ditambah Keluar.
- [x] Deretan tab di `AdminDashboard` dihapus karena navigasi pindah ke sidebar.
- [x] Typecheck dan lint lulus. Halaman `/admin`, `/admin/games`, `/facilitator`, dan `/education` merespons tanpa error saat diuji dengan sesi admin sementara yang sudah dihapus lagi. Tampilan belum dicek di browser.
- Server dev di port 3100 sudah dihentikan. Internal Server Error kemungkinan besar terjadi karena dua `next dev` berjalan dari folder yang sama (ada server lama di port 3000 yang dijalankan dari terminal `agy`), ditambah `npm run build` yang menimpa `.next`. Jalankan satu server saja. Atas izin pemilik, server lama sudah dihentikan, `.next` dihapus, dan `npm run dev -- --port 3000` dijalankan ulang. Halaman `/`, `/login`, `/panduan` membalas 200. Login admin ke `/admin` dan fasilitator ke `/facilitator` berhasil.
- [x] Atas permintaan pemilik, kata sandi akun admin dan fasilitator di database lokal diganti ke kata sandi standar demo, dan sesi lama mereka dihapus. Kata sandinya tidak dicatat di sini.

## CRUD admin dan bantuan (13 Des 2026)

- [x] `deleteContentAction` menghapus artikel, bahan pangan, panduan porsi, skenario (Level 1/4), soal asesmen, dan indikator. Item yang sudah dipakai di riwayat peserta (relasi FK) dinonaktifkan, bukan dihapus. Skenario yang tidak lagi dipakai ikut terhapus.
- [x] Akun: `createStaffAccountAction` (fasilitator/admin), `setUserPasswordAction` (staf saja), `deleteUserAction` (tidak bisa menghapus diri sendiri; fasilitator yang sudah pernah menilai tidak bisa dihapus). Pesan `UserError` diteruskan ke admin.
- [x] UI: `src/features/admin/ContentManager.tsx` menyediakan daftar dengan pencarian, + Tambah, klik untuk ubah, dan ikon hapus dengan konfirmasi. Komponen ini dipakai untuk materi, bahan pangan, porsi, skenario, soal, dan indikator. Materi & Pangan memakai tab. `AdminAccountsPanel.tsx` berisi buat kode peserta, buat akun staf, daftar akun (ubah peran, ganti kata sandi, hapus), dan penugasan fasilitator.
- [x] Bantuan: `src/components/help/Tip.tsx` (`Tip`, `HelpTip` "?", `FieldLabel`) muncul saat kursor diarahkan, saat fokus, atau saat diketuk. `QuickGuide.tsx` dengan isi di `src/lib/help/guides.ts` ditampilkan per halaman dan per peran di atas konten. Panduan bisa ditutup (disimpan di localStorage) dan dibuka lagi lewat tombol Bantuan (ikon pelampung) di sidebar, top bar mobile, dan header peserta. Tooltip juga dipasang di menu sidebar, navigasi peserta, Koin Nutri, kolom formulir admin, dan tombol fasilitator.
- [x] Typecheck, lint, dan 16 tes unit lulus. Uji HTTP CRUD lulus 29/29 dengan salinan database di scratchpad. Database asli tidak tersentuh (14 bahan aktif, 4 akun).
- Port 3000 saat ini dilayani `next dev` yang dijalankan dari terminal `agy`, bukan dari Claude. Jangan jalankan server kedua.

## Rapikan tampilan responsif (13 Des 2026)

- [x] Audit memakai Chrome headless lewat CDP: skrip `audit.mjs` di scratchpad (sementara). 26 halaman × 3 lebar (375, 768, 1366) diperiksa dengan screenshot dan pendeteksi elemen yang keluar dari layar atau teks yang meluap. Audit memakai salinan database dan server terpisah (`NEXT_DIST_DIR=.next-uitest`, port 3100).
- [x] `next.config.ts`: `distDir` bisa diatur lewat `NEXT_DIST_DIR`, agar server uji tidak bentrok dengan `.next`. `.gitignore` mengabaikan `/.next-*/`.
- [x] Perbaikan:
  - Bubble tooltip `display:none` saat tersembunyi dan otomatis digeser masuk di dekat tepi layar.
  - Header peserta lebih ringkas: menu desktop baru muncul ≥1024px (lg), label peran dihapus, label koin di HP cukup angka.
  - Sidebar staf baru muncul ≥1024px.
  - Grid admin memakai `min-w-0`, dua kolom baru di xl.
  - Tabel peserta admin dan fasilitator tampil sebagai kartu di HP (`src/components/staff/ParticipantCardList.tsx`).
  - Pagination boleh turun baris.
  - Di HP, memilih item langsung menggulir ke formulir.
  - Lencana di dashboard 1 kolom sampai lg.
  - Menu di Hasil diurutkan per waktu makan.
  - Pengaman global `body { overflow-x: clip; overflow-wrap: break-word }`.
- [x] Hasil akhir audit: 78/78 kombinasi tanpa masalah. Typecheck, lint, dan 16 tes lulus.
- Catatan: bulatan "N" di pojok bawah adalah indikator dev Next.js dan tidak ada di versi produksi.

## Dokumentasi dan persiapan repo (13 Des 2026)

- [x] Dokumen ditulis ulang untuk SQLite:
  - `README.md` dan `.env.example` (`NUTRIQUEST_DB_PATH`, `NUTRIQUEST_APP_URL`, `PORT`, `NEXT_DIST_DIR`).
  - `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/PROJECT_REQUIREMENTS.md`, dan `docs/IMPLEMENTATION_PLAN.md` (kini berisi status dan keputusan teknis).
  - `docs/SUPABASE_SETUP.md` diberi tanda usang (kemudian dihapus).
- [x] Dokumen baru: `docs/DEPLOYMENT.md` (VPS + pm2 + Caddy/Nginx, Railway/Render/Fly dengan volume, mode luring dari laptop, backup/pulihkan, checklist, masalah umum) dan `docs/PANDUAN_PENGGUNAAN.md` (peserta, fasilitator, admin).
- [x] Skrip baru:
  - `scripts/create-admin.mjs <email> "<Nama>" [admin|facilitator]` membuat admin pertama, atau mengganti kata sandi jika email sudah ada. Kata sandi ditanyakan, atau dibaca dari `NUTRIQUEST_ADMIN_PASSWORD`. Sebelumnya database baru tidak punya cara membuat admin.
  - `scripts/backup-db.mjs [folder]` membuat backup konsisten dengan `VACUUM INTO`.
  - Keduanya diuji pada database baru dan salinan.
- [x] `package.json` diberi `engines.node >=22.5.0`. `.gitignore` menambahkan `/backups/` dan `/.playwright-mcp/`.
- [x] Teks `/forgot-password` disesuaikan: staf menghubungi admin, peserta menghubungi fasilitator.
- [x] Typecheck, lint, 16 tes, dan `next build` (di `NEXT_DIST_DIR` terpisah) lulus.
- [x] Sisa Supabase dihapus atas permintaan pemilik: `supabase/`, `src/lib/supabase/`, `docs/SUPABASE_SETUP.md`, dan dependensi `@supabase/*`. Database `.data/` tidak disentuh (4 akun, 2 peserta, 14 bahan aktif). Typecheck, lint, tes, dan build lulus.
- [ ] Sebelum online: ganti kata sandi demo, HTTPS + `NUTRIQUEST_APP_URL`, backup terjadwal, dan pembatas login di proxy.

## Repo GitHub (13 Des 2026)

- [x] Folder proyek sekarang repo git (branch `main`) dengan remote `git@github.com:mazkama/nutriquest.git` (lewat SSH, karena HTTPS meminta login). Commit awal `472822c` berisi 128 file (tanpa co-author Claude, atas permintaan pemilik). `.data/`, `.env*`, `node_modules`, `.next`, dan backup tidak ikut.

## Deploy dan CI/CD (13 Des 2026)

- Server: VPS aaPanel. Aplikasi di port 2613 (127.0.0.1) di balik Cloudflare Tunnel ke `https://nutriquest.my.id`. Data di `/www/nutriquest-data` (database + `.env.production.local` + backups).
- [x] `.github/workflows/ci-cd.yml`: job `verify` (typecheck, lint, tes, build) untuk PR dan push ke main. Job `deploy` hanya setelah merge ke main: SSH ke server (secret di environment `production`), lalu menjalankan `scripts/deploy.sh` dari clone `/www/wwwroot/nutriquest`.
- [x] `scripts/deploy.sh`: backup DB, rilis baru di `/www/nutriquest/releases/<waktu>-<sha>`, `npm ci` + build, pm2 `nutriquest`, cek `/api/health`, rollback otomatis jika gagal, simpan 3 rilis. Diuji di laptop dengan pm2 tiruan: berhasil.
- [ ] Pemilik: siapkan server (pm2, pindahkan env ke folder data, hentikan Node project aaPanel), isi secret SSH, aturan proteksi branch main, lalu PR `setup-cicd` sebagai uji pertama.
- Catatan: GitHub tidak mengizinkan penulis PR meng-approve PR sendiri. Butuh akun kedua sebagai reviewer, atau jumlah approval 0.

## Kontras warna (13 Des 2026, branch `perbaiki-kontras-warna`, merged PR #3, sudah live)

- Komplain customer: latar kuning membuat cepat lelah, dan elemen oranye kurang kontras.
- [x] Latar `#FFF9ED` diganti `#F4F6F3` (43 tempat, plus globals dan manifest). Teks/ikon oranye `#FFA94D` diganti `#C2410C` (kontras 1.9 → 5.2). Teks abu `#8A9C90` diganti `#687A6E` (2.9 → 4.6). Teks hijau `#55A66F` diganti `#2F7A48` (3.0 → 5.3). Latar hijau dengan teks putih (tombol utama + 12 elemen) diganti `#2F7A48`. Tombol danger diganti `#C93B3B`. Panduan cepat dari kuning ke hijau muda.
- [x] Typecheck dan lint lulus. Sedang dicoba pemilik di lokal (port 3000), belum commit.
- [x] Sidebar admin: tooltip dipindah ke portal `position: fixed` (`Tip.tsx`) sehingga sidebar tidak lagi mendapat scroll horizontal atau bergeser saat hover. Tooltip muncul setelah jeda (500 ms di sidebar, 80 ms untuk ikon ?) dengan fade, dan hilang saat scroll. Scrollbar sidebar dibuat tipis (`.nq-scroll`), dan hover diperhalus. Diuji otomatis di Chrome: lebar konten nav tetap 244/244, tidak ada tooltip yang berkedip saat kursor menyapu cepat.
- [x] Loading: `LoadingScreen` (logo + bar) menggantikan teks polos di PlayerShell. `PageSkeleton` + `loading.tsx` di setiap folder halaman (player, admin, fasilitator). `NavigationProgress` adalah bar hijau tipis di atas layar sejak link diklik. Diuji di build produksi: bar dan skeleton muncul sekitar 50 ms setelah klik. Di `next dev` skeleton jarang terlihat karena tidak ada prefetch.

## Saat dilanjutkan

- [ ] Cek tampilan `/`, `/panduan`, `/login` (dua tab), `/facilitator` (Buat Kode), `/hasil` di HP dan desktop. Server berjalan di port 3000.
- [ ] Cek server di `http://127.0.0.1:3000/login`. Jika sudah berhenti, jalankan `npm run dev -- --hostname 127.0.0.1 --port 3000`. Jangan hapus database karena akun demo dibuat langsung di SQLite lokal.
- [ ] Uji pendaftaran peserta, logout, kedaluwarsa sesi, dan pemulihan kata sandi. Ulangi build produksi setelah perubahan terakhir.
- [ ] Uji perubahan konten dari admin hingga tampil di sisi peserta, progres lima misi, simpan menu, pre-test, post-test, penilaian fasilitator, serta isi ekspor laporan.
- [ ] Cocokkan alur dan tampilan dengan rancangan MD dan PDF. Tinjau sisa data statis dan perbarui dokumentasi lama.

## Peta petualangan /game (13 Des 2026, branch `peta-petualangan`)
- Garis pendek antar kartu diganti jalur vertikal menyambung di kiri: hijau = sudah dilewati, putus-putus (`.nq-path-dashed`) = belum.
- Node per misi: ✓ selesai, angka oranye berdenyut = misi berikutnya, 🔒 terkunci. Kartu tidak lagi zig-zag; badge "Lanjutkan di sini".
- Dicek desktop 1366 + HP 375: tanpa overflow, console bersih; tsc + lint OK.

## Misi 5 menu harian + lebar halaman (13 Des 2026, branch `menu-harian-kombinasi`)
- Misi 5 (`/game/nutrition-plan`): pilih kombinasi per waktu makan (pokok 1, lauk 1–2, sayur 1–2, buah 1; selingan: buah/kudapan), porsi otomatis dari `defaultPortionHint`. Skor muncul di akhir, maks 100.
- Penilaian `evaluateDailyMenu` (engine.ts): makan utama 4×5 poin (pokok/lauk/sayur/buah), selingan 20 jika ada buah/protein, 10 jika hanya pokok. Lulus 60. Server menghitung ulang dari kategori di DB; cek pre-test ditambahkan.
- 21 makanan lokal baru (`EXTRA_FOOD_ITEMS`, ilustrasi `emoji:`), seed sekali lewat key `extra_foods_v1`; deskripsi [DRAFT] perlu ditinjau ahli gizi. Food Hunter tetap pakai makanan awal.
- Hasil, pre-test, dan post-test sekarang lebar penuh; state terkunci memakai `LockedPanel` (3 langkah). Warna selisih nilai: hijau naik, oranye turun.

## Rilis
- Tag `v1.0.0` = commit `2c7f1c6` (main setelah PR #5), di-push 15 Des 2026. Titik rollback sebelum refaktor akses terbuka.

## Akses terbuka + alur 3 tahap (15 Des 2026, branch `feature/open-access`, LOKAL saja, belum di-push)
Keputusan pemilik:
- Peserta daftar sendiri (nama + usia balita) dan langsung dapat kode login + Kartu Peserta ber-QR. Tanpa PIN.
- QR berisi link dengan token panjang terpisah dari kode; bisa dibuat ulang di Profil. Peserta lama tetap masuk dengan kodenya.
- Peran fasilitator dihapus (akun lama dinonaktifkan, data tetap). Penilaian keterampilan pindah ke admin.
- Alur: pre-test -> rangkaian game (5 misi) -> post-test -> hasil.
- Post-test terbuka jika 2 putaran penuh (tiap misi selesai >= 2x) DAN 24 jam setelah pertama kali menamatkan kelima misi. Angka bisa diubah admin.
Task:
- [x] A1 Daftar sendiri + kode otomatis + batas percobaan (daftar & login kode)
- [x] A2 Kartu Peserta: QR login (`/masuk/<token>`), unduh kartu, buat QR baru; halaman Profil
- [x] A3 Halaman login/landing: ajakan daftar, petunjuk scan QR
- [x] B1 Syarat post-test di server (putaran + jeda); pengaturan admin dikerjakan di C2
- [x] B2 Beranda 3 tahap + info putaran di peta game + kartu post-test terkunci dengan jadwal
- [x] C1 Hapus peran fasilitator (rute, menu, login, akun admin), nonaktifkan akun lama
- [x] C2 Detail peserta + penilaian keterampilan di admin + form Syarat Post-Test di Konfigurasi
- [x] D  Uji lengkap di lokal (desktop + HP), docs/panduan diperbarui
Status: SIAP UJI COBA di localhost:3000 (sudah commit lokal, belum push). Push/PR hanya jika pemilik minta.
Catatan teknis:
- Tabel baru `participant_login_tokens` (dibuat otomatis saat DB dibuka). Kunci `app_settings`: `post_test_min_rounds`, `post_test_delay_hours`.
- Fasilitator: login ditolak, sesi lama diabaikan (filter di `session.ts`), `/facilitator/*` -> `/admin/monitor`. Halaman fasilitator dipindah ke `/admin/monitor` dan `/admin/monitor/[id]`.
- `/assessment/skills` khusus admin; `skill_assessments.facilitator_id` kini berisi id admin.
- Batas percobaan di memori per IP (`src/lib/auth/rate-limit.ts`): daftar 5/jam, login kode 10/10 mnt, admin 10/10 mnt, QR 20/10 mnt. Reset saat server restart.
- `NUTRIQUEST_APP_URL` dipakai untuk link QR; kalau kosong pakai header host. Di produksi pastikan diisi `https://nutriquest.my.id`.
- `create-admin.mjs` kini hanya membuat admin.
Hasil uji (salinan DB, server 3100, Chrome headless):
- Daftar -> /profil?baru=1, kartu + QR tampil; login QR (konfirmasi), token salah ditolak, Buat QR Baru membatalkan QR lama; login kode; /register saat login -> /dashboard.
- Pre-test belum -> /game dialihkan; putaran 1 -> peta menandai "Main Putaran 2"; putaran 2 -> post-test masih terkunci dengan jam WIB; geser waktu 25 jam -> terbuka; post-test dikerjakan -> Hasil.
- Admin: login fasilitator ditolak, sesi fasilitator lama -> /login; /facilitator -> /admin/monitor; penilaian keterampilan tersimpan; ubah jeda 48 jam -> post-test terkunci lagi; nilai di luar batas ditolak.
- Overflow 0 di HP (390px) untuk semua halaman yang diuji; konsol bersih (selain favicon 404 lama). Perbaikan selama uji: peringatan React di form login (tambah key), kartu profil desktop, teks "ditugaskan".
- tsc bersih (selain tipe `.next` lama yang hilang saat dev jalan ulang), lint bersih, npm test 19 lulus.
Sisa sebelum rilis: pemilik uji coba manual; isi NUTRIQUEST_APP_URL di server; ganti password admin123 produksi.


## Alur branch dan rilis (sejak 15 Des 2026)
- `feature/<nama>` (atau `fix/<nama>`) dari `staging` -> PR ke `staging` -> auto deploy ke server uji coba `uji.nutriquest.my.id` (port 2614, pm2 `nutriquest-uji`, data `/www/nutriquest-uji-data`, DB terpisah dan mulai kosong).
- Klien setuju -> PR `staging` -> `main` -> auto deploy produksi `nutriquest.my.id` (port 2613). Beri tag versi (`v1.1.0`, dst.) setelah rilis.
- Job `deploy-staging` di `.github/workflows/ci-cd.yml` memakai GitHub environment `staging` (secret SSH sama, dibatasi ke branch `staging`).
- Persiapan server uji coba (sekali): Cloudflare hostname, folder + `.env.production.local`, checkout `/www/wwwroot/nutriquest-uji`, admin pertama. Panduan server tidak disimpan di repo.
- [x] Push `feature/open-access` + `staging` (15 Des 2026)
- [x] Server uji coba `uji.nutriquest.my.id` jalan; klien setuju (16 Des 2026). Belum dipastikan apakah DB uji coba sudah salinan produksi.
- [x] PR #6 `feature/open-access` -> `main` di-merge, deploy produksi sukses (16 Des 2026, commit 70435cd)
- [ ] Setelah rilis: cek NUTRIQUEST_APP_URL produksi, ganti password admin bawaan, tag `v1.1.0`


## Impor soal pre-test/post-test dari Excel (16 Des 2026, branch `feature/import-soal-excel`)
- [x] Parser murni `src/lib/assessment/import.ts` (kolom: Pertanyaan, Jenis, Bobot, Pilihan A-F, Jawaban Benar) + test `import.test.ts`
- [x] Server action `importAssessmentQuestionsAction` (validasi ulang zod, semua atau tidak sama sekali, tolak soal yang sudah ada)
- [x] Kartu "Impor soal dari Excel" di Instrumen Asesmen: Unduh template, Impor dari Excel (.xlsx/.csv, maks 2 MB, maks 200 soal), pratinjau + baris bermasalah, Simpan / Batal
- [x] Uji UI (salinan DB, port 3100): template terunduh, 3 soal valid + 1 baris salah terdeteksi, tersimpan benar di DB, impor ulang -> semua ditolak sebagai duplikat, overflow HP 0, konsol bersih. npm test 23 lulus, tsc + lint bersih.
- [ ] Pemilik coba di lokal -> push branch -> PR ke `main`
Catatan: file dibaca di browser admin (library `xlsx` 0.18.5 punya celah keamanan yang diketahui saat membaca file tak tepercaya; risikonya kecil karena hanya admin yang mengunggah dan server hanya menerima JSON tervalidasi).
