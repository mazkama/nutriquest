import Link from "next/link";
import { ArrowLeft, ArrowRight, HeartHandshake, ShieldCheck } from "lucide-react";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Panduan Bermain • NutriQuest" };

const STEPS = [
  { title: "Masuk dengan kode peserta", body: "Fasilitator memberikan kode seperti NQ-7K3P9X. Buka Masuk, pilih tab Peserta, lalu ketik kodenya." },
  { title: "Pre-test", body: "Jawab beberapa soal singkat untuk mengukur pengetahuan awal. Pre-test hanya dikerjakan satu kali." },
  { title: "Level 1 — Kenali Balitaku", body: "Baca kartu profil balita fiktif: usia, kebiasaan makan, kesukaan, dan masalah makan. Pilih jawaban yang paling sesuai." },
  { title: "Level 2 — Food Hunter", body: "Kelompokkan kartu bahan makanan ke karbohidrat, protein hewani, protein nabati, sayuran, dan buah. Tarik kartunya, atau ketuk kartu lalu ketuk kelompoknya." },
  { title: "Level 3 — Build My Plate", body: "Susun bahan makanan di piring balita, lalu periksa. Umpan balik menjelaskan apakah piring sudah seimbang." },
  { title: "Level 4 — Solve the Challenge", body: "Baca kartu kasus seperti anak memilih-milih makanan, menolak sayur, atau anggaran terbatas. Pilih solusi dan baca pembahasannya bersama fasilitator." },
  { title: "Level 5 — My Nutrition Plan", body: "Susun menu sarapan, selingan pagi, makan siang, selingan sore, dan makan malam. Simpan dan unduh sebagai PDF." },
  { title: "Post-test dan hasil akhir", body: "Setelah kelima level selesai, kerjakan post-test. Halaman Hasil menampilkan koin, lencana, nilai sebelum dan sesudah, serta menu Ibu." },
];

export default function GuidePage() {
  return (
    <main className="min-h-screen bg-[#FFF9ED] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#5A6D60] hover:text-[#26352B]">
          <ArrowLeft className="h-4 w-4" />Kembali
        </Link>
        <header className="flex items-center gap-3">
          <NutriLogo className="h-12 w-12" />
          <div>
            <h1 className="text-2xl font-black text-[#26352B] sm:text-3xl">Panduan Bermain</h1>
            <p className="text-sm font-bold text-[#55A66F]">Play, Choose, and Build a Healthy Plate</p>
          </div>
        </header>

        <p className="font-semibold leading-relaxed text-[#5A6D60]">
          NutriQuest dimainkan ibu dengan pendampingan fasilitator. Setiap level yang selesai memberi Koin Nutri
          dan membuka level berikutnya. Latihan di setiap level boleh diulang.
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
            <p className="flex items-center gap-2 font-extrabold text-[#26352B]"><ShieldCheck className="h-5 w-5 text-[#55A66F]" />Data Ibu terjaga</p>
            <p className="mt-1 text-sm font-semibold text-[#5A6D60]">
              NutriQuest hanya mencatat inisial dan kelompok usia balita. Profil balita di permainan adalah contoh fiktif.
              Hasil hanya dilihat fasilitator untuk evaluasi kegiatan.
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

        <Link href="/login" className={buttonVariants({ variant: "primary", size: "lg" })}>
          Mulai Bermain<ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </main>
  );
}
