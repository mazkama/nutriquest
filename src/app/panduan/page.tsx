import Link from "next/link";
import { ArrowLeft, ArrowRight, HeartHandshake, ShieldCheck } from "lucide-react";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Panduan Bermain • NutriQuest" };

const STEPS = [
  { title: "Daftar sendiri", body: "Tekan Daftar, isi nama Ibu dan usia balita. Ibu langsung mendapat kode (mis. NQ-7K3P9X) dan Kartu Peserta ber-QR. Simpan kartunya: untuk masuk lagi, ketik kode atau scan QR dengan kamera HP." },
  { title: "Pre-test", body: "Jawab beberapa soal singkat untuk mengukur pengetahuan awal. Pre-test hanya dikerjakan satu kali." },
  { title: "Level 1 — Kenali Balitaku", body: "Baca kartu profil balita fiktif: usia, kebiasaan makan, kesukaan, dan masalah makan. Pilih jawaban yang paling sesuai." },
  { title: "Level 2 — Food Hunter", body: "Kelompokkan kartu bahan makanan ke karbohidrat, protein hewani, protein nabati, sayuran, dan buah. Tarik kartunya, atau ketuk kartu lalu ketuk kelompoknya." },
  { title: "Level 3 — Build My Plate", body: "Susun bahan makanan di piring balita, lalu periksa. Umpan balik menjelaskan apakah piring sudah seimbang." },
  { title: "Level 4 — Solve the Challenge", body: "Baca kartu kasus seperti anak memilih-milih makanan, menolak sayur, atau anggaran terbatas. Pilih solusi dan baca pembahasannya." },
  { title: "Level 5 — My Nutrition Plan", body: "Padukan makanan pokok, lauk, sayur, dan buah untuk lima waktu makan. Skor muncul di akhir (maksimal 100), lalu unduh menunya sebagai PDF." },
  { title: "Putaran kedua", body: "Setelah kelima misi selesai, mainkan ulang semuanya sekali lagi. Mengulang membantu materi lebih melekat." },
  { title: "Post-test dan hasil akhir", body: "Post-test terbuka setelah 2 putaran dan jeda 1 hari sejak putaran pertama selesai. Halaman Hasil menampilkan koin, lencana, nilai sebelum dan sesudah, serta menu Ibu." },
];

export default function GuidePage() {
  return (
    <main className="min-h-screen bg-[#F4F6F3] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#5A6D60] hover:text-[#26352B]">
          <ArrowLeft className="h-4 w-4" />Kembali
        </Link>
        <header className="flex items-center gap-3">
          <NutriLogo className="h-12 w-12" />
          <div>
            <h1 className="text-2xl font-black text-[#26352B] sm:text-3xl">Panduan Bermain</h1>
            <p className="text-sm font-bold text-[#2F7A48]">Play, Choose, and Build a Healthy Plate</p>
          </div>
        </header>

        <p className="font-semibold leading-relaxed text-[#5A6D60]">
          NutriQuest bisa dimainkan siapa saja, kapan saja, dari HP. Alurnya tiga tahap: pre-test, rangkaian game
          (lima misi, dimainkan dua putaran), lalu post-test. Setiap misi yang selesai memberi Koin Nutri dan membuka misi berikutnya.
        </p>

        <ol className="space-y-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4 rounded-2xl border-2 border-[#E9EFE0] bg-white p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#55A66F] font-black text-white">{index + 1}</span>
              <div>
                <p className="font-extrabold text-[#26352B]">{step.title}</p>
                <p className="text-sm font-semibold text-[#5A6D60]">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-[#FFD166] bg-white p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#26352B]"><ShieldCheck className="h-5 w-5 text-[#2F7A48]" />Data Ibu terjaga</p>
            <p className="mt-1 text-sm font-semibold text-[#5A6D60]">
              NutriQuest hanya mencatat nama atau nama panggilan dan kelompok usia balita. Profil balita di permainan adalah contoh fiktif.
              Hasil hanya dilihat admin untuk evaluasi kegiatan. Jaga kerahasiaan kode dan QR Ibu.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#F7C8C8] bg-white p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#26352B]"><HeartHandshake className="h-5 w-5 text-[#C25A5A]" />Bukan pengganti konsultasi</p>
            <p className="mt-1 text-sm font-semibold text-[#5A6D60]">
              NutriQuest adalah media edukasi. Untuk masalah gizi atau kondisi khusus anak, konsultasikan dengan bidan,
              petugas gizi, atau tenaga kesehatan. Gunakan juga Buku KIA sebagai sumber informasi resmi.
            </p>
          </div>
        </div>

        <Link href="/register" className={buttonVariants({ variant: "primary", size: "lg" })}>
          Daftar &amp; Mulai Bermain<ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </main>
  );
}
