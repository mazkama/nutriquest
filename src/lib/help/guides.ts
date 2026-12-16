import type { UserRole } from "@/types";

export interface Guide {
  id: string;
  title: string;
  steps: string[];
}

type GuideRule = { match: (path: string) => boolean; roles?: UserRole[]; guide: Guide };

const is = (target: string) => (path: string) => path === target;
const under = (prefix: string) => (path: string) => path === prefix || path.startsWith(`${prefix}/`);

/** Quick guides per page. The first matching rule wins, so specific paths come first. */
const RULES: GuideRule[] = [
  // Administrator
  { match: is("/admin"), roles: ["admin"], guide: { id: "admin-overview", title: "Ringkasan admin", steps: [
    "Lihat jumlah peserta, rata-rata nilai, dan grafik pre-test dan post-test di halaman ini.",
    "Gunakan menu di samping (atau di bawah pada HP) untuk mengelola konten dan akun.",
    "Tombol Ekspor PDF dan Ekspor Excel di kanan atas mengunduh rekap semua peserta.",
    "Arahkan kursor ke ikon ? untuk membaca penjelasan sebuah tombol atau kolom.",
  ] } },
  { match: is("/admin/participants"), roles: ["admin"], guide: { id: "admin-participants", title: "Mengelola peserta dan akun", steps: [
    "Peserta kini mendaftar sendiri. Buat kode di sini hanya untuk ibu yang perlu dibantu.",
    "Buat akun admin baru di bagian Buat Akun Admin, lengkap dengan email dan kata sandi awal.",
    "Pilih akun di daftar untuk mengubah peran, mengganti kata sandi admin, atau menghapus akun.",
    "Menghapus peserta juga menghapus seluruh nilai dan menunya. Pastikan laporan sudah diekspor.",
  ] } },
  { match: is("/admin/reports"), roles: ["admin"], guide: { id: "admin-reports", title: "Laporan", steps: [
    "Cari peserta atau filter usia balita untuk mempersempit tabel.",
    "Klik Detail untuk melihat progres, menu, dan penilaian keterampilan satu peserta.",
    "Ekspor PDF, Excel, atau CSV di kanan atas. Ekspor mengikuti filter yang sedang aktif.",
  ] } },
  { match: is("/admin/games"), roles: ["admin"], guide: { id: "admin-games", title: "Mengelola game", steps: [
    "Konfigurasi misi: ubah judul, deskripsi, ambang lulus, atau nonaktifkan salah satu dari lima misi.",
    "Aturan Build My Plate menentukan kelompok pangan yang wajib ada di piring dan umpan baliknya.",
    "Skenario: pilih jenisnya (Kenali Balitaku atau Solve the Challenge), lalu klik item di daftar untuk mengubahnya.",
    "Klik + Tambah untuk membuat skenario baru. Tandai satu jawaban benar sebelum menyimpan.",
    "Ikon tempat sampah menghapus item. Item yang sudah pernah dijawab peserta hanya dinonaktifkan.",
  ] } },
  { match: is("/admin/education"), roles: ["admin"], guide: { id: "admin-education", title: "Materi, bahan pangan, dan porsi", steps: [
    "Pilih tab Materi, Bahan Pangan, atau Panduan Porsi.",
    "Cari item di daftar, klik untuk mengubah, atau klik + Tambah untuk membuat baru.",
    "Materi baru tampil ke peserta jika kotak Terbitkan dicentang.",
    "Bahan pangan bisa diberi gambar: unggah PNG, JPEG, atau WebP hingga 2 MB.",
    "Ganti konten bertanda [DRAFT] dengan materi resmi yang sudah divalidasi pembimbing.",
  ] } },
  { match: is("/admin/assessments"), roles: ["admin"], guide: { id: "admin-assessments", title: "Instrumen asesmen", steps: [
    "Bank soal dipakai untuk pre-test dan post-test. Pilih jenis Pre-Test, Post-Test, atau keduanya.",
    "Tandai satu jawaban benar untuk setiap soal. Bobot menentukan kontribusi soal ke nilai.",
    "Banyak soal sekaligus: Unduh template, isi di Excel, lalu Impor dari Excel. Periksa pratinjau sebelum Simpan.",
    "Indikator keterampilan adalah checklist yang diisi admin saat observasi pendampingan.",
    "Hindari mengubah soal setelah sesi berjalan agar nilai pre-test dan post-test tetap sebanding.",
  ] } },
  { match: is("/admin/settings"), roles: ["admin"], guide: { id: "admin-settings", title: "Konfigurasi", steps: [
    "Atur syarat post-test: jumlah putaran game dan jeda waktu sejak putaran pertama selesai.",
    "Bagian bawah menampilkan informasi konfigurasi dan keamanan aplikasi.",
  ] } },

  // Admin: monitoring participants and skill observation
  { match: is("/admin/monitor"), roles: ["admin"], guide: { id: "monitor", title: "Pantau peserta", steps: [
    "Peserta mendaftar sendiri dan langsung mendapat kode serta Kartu Peserta ber-QR.",
    "Pantau progres misi, nilai pre-test, dan nilai post-test di tabel. Klik Detail untuk menu dan riwayat.",
    "Bila ada pendampingan langsung, klik Nilai Keterampilan untuk mengisi checklist observasi.",
    "Unduh laporan lewat tombol PDF atau Excel.",
  ] } },
  { match: under("/admin/monitor"), roles: ["admin"], guide: { id: "monitor-detail", title: "Detail peserta", steps: [
    "Lihat progres misi, nilai pre-test dan post-test, rencana menu, dan riwayat penilaian.",
  ] } },
  { match: is("/assessment/skills"), roles: ["admin"], guide: { id: "skills", title: "Penilaian keterampilan", steps: [
    "Pilih peserta yang akan dinilai.",
    "Beri skor setiap indikator berdasarkan pengamatan selama permainan.",
    "Tambahkan catatan pendampingan bila perlu, lalu simpan. Penilaian bisa diisi lebih dari sekali.",
  ] } },

  // Participant
  { match: is("/dashboard"), roles: ["participant"], guide: { id: "participant-home", title: "Cara bermain", steps: [
    "Ikuti tombol hijau besar: tombol itu selalu menunjukkan langkah berikutnya.",
    "Urutannya: pre-test, rangkaian game (kelima misi dimainkan 2 putaran), post-test, lalu hasil akhir.",
    "Post-test terbuka setelah 2 putaran dan jeda 1 hari, supaya terlihat apa yang benar-benar Ibu ingat.",
    "Simpan Kartu Peserta (tombol profil di kanan atas) agar bisa masuk lagi lewat kode atau scan QR.",
  ] } },
  { match: is("/game"), roles: ["participant"], guide: { id: "game-map", title: "Peta petualangan", steps: [
    "Misi terbuka satu per satu. Selesaikan misi sebelumnya untuk membuka misi berikutnya.",
    "Setelah kelima misi selesai, mainkan ulang semuanya sekali lagi (putaran 2). Misi yang perlu dimainkan diberi tanda oranye.",
    "Koin Nutri hanya didapat saat misi pertama kali selesai.",
  ] } },
  { match: is("/game/kenali-balita"), roles: ["participant"], guide: { id: "lv1", title: "Level 1: Kenali Balitaku", steps: [
    "Baca kartu profil balita: usia, kebiasaan makan, kesukaan, dan kesulitan makannya.",
    "Pilih jawaban yang paling sesuai, lalu baca penjelasannya.",
  ] } },
  { match: is("/game/food-hunter"), roles: ["participant"], guide: { id: "lv2", title: "Level 2: Food Hunter", steps: [
    "Tarik kartu makanan ke kotak kelompok pangan yang tepat.",
    "Di HP: ketuk kartu makanan, lalu ketuk kotak kelompoknya.",
    "Tekan Periksa bila semua kartu sudah dikelompokkan.",
  ] } },
  { match: is("/game/build-my-plate"), roles: ["participant"], guide: { id: "lv3", title: "Level 3: Build My Plate", steps: [
    "Pilih bahan makanan untuk mengisi piring balita.",
    "Usahakan piring berisi beberapa kelompok pangan, lalu tekan Periksa dan baca umpan baliknya.",
  ] } },
  { match: is("/game/solve-challenge"), roles: ["participant"], guide: { id: "lv4", title: "Level 4: Solve the Challenge", steps: [
    "Baca kasus masalah makan balita.",
    "Pilih solusi terbaik, lalu baca pembahasannya.",
  ] } },
  { match: is("/game/nutrition-plan"), roles: ["participant"], guide: { id: "lv5", title: "Level 5: My Nutrition Plan", steps: [
    "Pilih usia balita, lalu isi lima waktu makan dari sarapan sampai makan malam.",
    "Ketuk makanan untuk memadukan makanan pokok, lauk, sayur, dan buah. Porsinya terisi otomatis.",
    "Klik Lihat Skor untuk menyimpan menu dan melihat nilainya (maksimal 100), lalu unduh PDF.",
  ] } },
  { match: is("/assessment/pre-test"), roles: ["participant"], guide: { id: "pretest", title: "Pre-test", steps: [
    "Jawab semua soal sesuai pengetahuan Ibu saat ini. Tidak apa-apa jika belum yakin.",
    "Pre-test hanya dikerjakan sekali. Setelah itu peta permainan terbuka.",
  ] } },
  { match: is("/assessment/post-test"), roles: ["participant"], guide: { id: "posttest", title: "Post-test", steps: [
    "Post-test terbuka setelah kelima misi dimainkan 2 putaran dan sudah lewat 1 hari sejak putaran pertama selesai.",
    "Jawab semua soal. Nilainya dibandingkan dengan pre-test di halaman Hasil.",
  ] } },
  { match: is("/hasil"), roles: ["participant"], guide: { id: "result", title: "Hasil akhir", steps: [
    "Lihat Koin Nutri, lencana, dan perubahan nilai dari pre-test ke post-test.",
    "Unduh menu harian sebagai PDF untuk panduan di rumah.",
  ] } },

  { match: is("/profil"), roles: ["participant"], guide: { id: "profile", title: "Profil dan Kartu Peserta", steps: [
    "Unduh atau foto Kartu Peserta. Kode dan QR di kartu dipakai untuk masuk lagi.",
    "Scan QR dengan kamera HP untuk masuk tanpa mengetik kode.",
    "Jika kartu tersebar, tekan Buat QR Baru. QR lama langsung tidak berlaku.",
  ] } },

  // Everyone
  { match: under("/education"), guide: { id: "education", title: "Materi edukasi", steps: [
    "Cari topik atau pilih kategori untuk menyaring materi.",
    "Klik kartu materi untuk membaca isi lengkap dan sumber referensinya.",
  ] } },
];

export function getGuide(pathname: string, role: UserRole): Guide | null {
  return RULES.find((rule) => rule.match(pathname) && (!rule.roles || rule.roles.includes(role)))?.guide ?? null;
}
