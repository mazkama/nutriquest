# Skema Database NutriQuest (SQLite)

- **Sumber kebenaran:** [`sqlite/schema.sql`](../sqlite/schema.sql). Dokumen ini ringkasannya.
- **Mesin:** SQLite lewat `node:sqlite` (Node 22.5+). Semua tabel `STRICT`, foreign key aktif (`PRAGMA foreign_keys = ON`), mode jurnal WAL.
- **Lokasi file:** `.data/nutriquest.sqlite`, atau nilai `NUTRIQUEST_DB_PATH`.
- **Penerapan skema:** setiap kali aplikasi start, `schema.sql` dijalankan dalam satu transaksi. Semua perintah memakai `IF NOT EXISTS`, jadi aman untuk database yang sudah berisi data.
- **Konten awal:** `src/lib/db/seed.ts` mengisi level, lencana, skenario, soal, materi, bahan pangan, aturan piring, porsi, dan indikator dari `src/data/mock-data.ts` **sekali saja** (penanda `initial_catalog_v1` di `app_settings`). Semua konten awal berlabel DRAFT.
- **Format data:** ID berupa UUID (teks). Waktu berupa teks ISO-8601 UTC, kecuali `expires_at` (milidetik epoch). Boolean berupa `INTEGER` 0/1. Kolom JSON diperiksa dengan `json_valid`.

## Diagram relasi

```mermaid
erDiagram
    profiles ||--o{ sessions : "login"
    profiles ||--o| participants : "akun peserta"
    participants ||--o| participant_login_tokens : "QR masuk"
    levels ||--o{ game_scenarios : ""
    levels ||--o{ questions : ""
    game_scenarios ||--o{ questions : ""
    questions ||--o{ answer_options : ""
    participants ||--o{ game_sessions : "bermain"
    game_sessions ||--o{ game_answers : ""
    participants ||--o{ participant_progress : ""
    participants ||--o{ participant_badges : ""
    badges ||--o{ participant_badges : ""
    assessment_questions ||--o{ assessment_options : ""
    participants ||--o{ assessment_sessions : "tes"
    assessment_sessions ||--o{ assessment_answers : ""
    participants ||--o{ skill_assessments : "dinilai"
    profiles ||--o{ skill_assessments : "menilai"
    skill_assessments ||--o{ skill_assessment_items : ""
    skill_indicators ||--o{ skill_assessment_items : ""
    participants ||--o{ meal_plans : "menyusun"
    meal_plans ||--o{ meal_plan_items : ""
    food_items ||--o{ meal_plan_items : ""
```

## Tabel

### Akun dan akses

| Tabel | Isi | Catatan |
|---|---|---|
| `profiles` | Semua akun: `full_name`, `email` (unik, tanpa beda huruf besar/kecil), `password_hash`, `role` (`participant`/`facilitator`/`admin`; `facilitator` sudah tidak dipakai dan tidak bisa login) | Peserta memakai email buatan `<kode>@peserta.nutriquest.local` dan `password_hash = 'kode-peserta'` (penanda, bukan hash), sehingga tidak bisa login lewat form email. |
| `sessions` | `token_hash` (sha256 token cookie), `profile_id`, `expires_at` | Token asli tidak pernah disimpan. Sesi kedaluwarsa dibersihkan otomatis. |
| `password_resets` | Token pemulihan kata sandi | Sisa fitur lama; saat ini admin mengganti kata sandi langsung. |
| `participants` | `participant_code` (unik, `NQ-XXXXXX`), `toddler_age_group` (`1-2_tahun`/`2-3_tahun`/`3-5_tahun`) | Satu baris per akun peserta. Tidak ada data pribadi anak. |
| `participant_login_tokens` | `participant_id` (PK), `token` (unik, 43 karakter base64url), `created_at` | Token QR untuk `/masuk/<token>`. Terpisah dari kode agar bisa diganti tanpa mengubah kode. Dibuat saat daftar, atau saat profil pertama dibuka untuk akun lama. |
| `facilitator_participants` | Pasangan fasilitator–peserta | Sisa peran fasilitator; tidak dipakai lagi. Tabel dibiarkan agar database lama tetap cocok. |

### Game

| Tabel | Isi | Catatan |
|---|---|---|
| `levels` | 5 misi: `slug`, `title`, `description`, `order_number`, `passing_score`, `is_active` | Diubah di Admin → Game. |
| `game_scenarios` | Profil balita fiktif (Level 1) dan kasus (Level 4); `profile_data` JSON | |
| `questions` | Soal per level/skenario, `explanation`, `points` | |
| `answer_options` | Pilihan jawaban, `is_correct` | Jawaban diperiksa di server action, bukan di browser. |
| `game_sessions` | Satu permainan: `score`, `max_score`, `status`, `points_awarded`, `metadata` JSON | **Indeks unik `idx_game_first_reward`**: hanya satu sesi per peserta per level boleh `points_awarded = 1`, jadi poin tidak bisa diklaim dua kali. |
| `game_answers` | Jawaban per soal dalam satu sesi | |
| `participant_progress` | `is_completed`, `best_score`, `attempts_count`, `first_completed_at` per peserta per level | Dasar pembukaan level berurutan. |
| `badges`, `participant_badges` | Lencana *Food Explorer*, *Healthy Plate*, *Nutrition Hero* dan perolehannya | |
| `plate_evaluation_rules` | Aturan Build My Plate: `required_categories` JSON, `min_categories_count`, umpan balik | Kriteria edukatif yang diatur admin, bukan perhitungan gizi individual. |
| `food_items` | Bahan pangan: `name`, `category` (5 kelompok), `image_url`, `description`, `default_portion_hint` | |
| `portion_guidelines` | Teks anjuran porsi per kelompok usia × kategori (unik per pasangan) | Dipakai Level 5. |
| `meal_plans`, `meal_plan_items` | Rencana menu dan isinya per `meal_time` (`sarapan`, `selingan_pagi`, `makan_siang`, `selingan_sore`, `makan_malam`) | |

### Asesmen

| Tabel | Isi | Catatan |
|---|---|---|
| `assessment_questions` | Bank soal: `assessment_type` (`pre_test`/`post_test`/`both`), `points` (bobot) | |
| `assessment_options` | Pilihan jawaban, `is_correct` | |
| `assessment_sessions` | Hasil satu tes: `total_score` (0–100), `correct_count`, `total_questions`, `completed_at` | Aplikasi hanya mengizinkan satu pre-test dan satu post-test per peserta. Jika data lama berisi lebih dari satu, laporan memakai yang **pertama**. |
| `assessment_answers` | Jawaban per soal | |
| `skill_indicators` | Indikator keterampilan: `max_scale` (2–10), `scale_labels` JSON | |
| `skill_assessments`, `skill_assessment_items` | Penilaian keterampilan dan skor per indikator. `facilitator_id` berisi id penilai (kini admin). | Nama dan skala indikator disalin ke item, agar riwayat tetap benar walau indikator diubah kemudian. |

### Konten dan sistem

| Tabel | Isi |
|---|---|
| `educational_materials` | Artikel: `slug`, `title`, `summary`, `content`, `category`, `source_reference`, `is_published` |
| `illustrations` | Gambar yang diunggah admin (PNG/JPEG/WebP, ≤ 2 MB) sebagai BLOB |
| `app_settings` | Pasangan kunci–nilai: penanda seed, serta `post_test_min_rounds` (bawaan 2) dan `post_test_delay_hours` (bawaan 24) untuk syarat post-test |

## Aturan hapus

- Menghapus **akun peserta** menghapus semua datanya secara berantai (sesi game, jawaban, progres, lencana, tes, penilaian, menu).
- Menghapus **konten** dari admin: jika konten masih dirujuk data peserta (misalnya soal yang sudah dijawab atau bahan pangan yang dipakai di menu), aplikasi tidak menghapusnya tetapi menonaktifkannya (`is_active = 0`, atau `is_published = 0` untuk materi).
- **Penilai** (admin atau fasilitator lama) yang sudah membuat penilaian keterampilan tidak bisa dihapus (`skill_assessments.facilitator_id` tanpa cascade).

## Mengubah skema

Belum ada sistem migrasi bernomor. Untuk perubahan:

- **Tabel atau indeks baru:** tambahkan ke `schema.sql` dengan `IF NOT EXISTS`. Akan diterapkan saat start berikutnya.
- **Kolom baru atau perubahan kolom:** `CREATE TABLE IF NOT EXISTS` tidak mengubah tabel yang sudah ada. Tulis `ALTER TABLE` terpisah yang dijalankan sekali (misalnya dicatat dengan penanda di `app_settings`), dan **backup database dulu** dengan `node scripts/backup-db.mjs`.
