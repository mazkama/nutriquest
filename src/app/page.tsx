import Link from "next/link";
import { Sparkles, BookOpen, Trophy, Utensils, ArrowRight, LogIn } from "lucide-react";
import {
  MotherAndToddlerIllustration,
  NutriLogo,
} from "@/components/illustrations/NutriIllustrations";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function SplashPage() {
  return (
    <main className="min-h-screen bg-[#F4F6F3] flex flex-col justify-between">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <NutriLogo className="h-11 w-11 sm:h-12 sm:w-12" />
          <div>
            <span className="block text-xl font-black tracking-tight text-[#26352B]">
              NutriQuest
            </span>
            <span className="block text-xs font-bold text-[#2F7A48]">
              Petualangan Piring Sehat
            </span>
          </div>
        </div>
        <Link
          href="/login"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <LogIn className="h-4 w-4" />
          Masuk
        </Link>
      </header>

      {/* Hero Section */}
      <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-6 sm:px-8 lg:grid-cols-12 lg:py-10">
        <div className="space-y-6 lg:col-span-7">
          <Badge variant="yellow" className="px-4 py-1.5 text-sm">
            <Sparkles className="h-4 w-4 text-[#C28200]" />
            Edukasi Gizi Balita Usia 1–5 Tahun
          </Badge>

          <h1 className="text-4xl sm:text-5xl font-black leading-tight text-[#26352B]">
            Belajar Gizi Balita Jadi{" "}
            <span className="text-[#2F7A48]">Seru &amp; Praktis</span> Bersama
            NutriQuest!
          </h1>

          <p className="max-w-xl text-base sm:text-lg font-semibold leading-relaxed text-[#5A6D60]">
            Play, Choose, and Build a Healthy Plate. Temani si kecil tumbuh sehat lewat 5 level petualangan:
            kenali kebutuhan makan balita, kelompokkan bahan pangan, susun
            piring seimbang, pecahkan tantangan makan, dan buat menu harian.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className={buttonVariants({ variant: "primary", size: "lg" })}
            >
              Daftar &amp; Mulai Bermain
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/panduan"
              className={buttonVariants({ variant: "orange", size: "lg" })}
            >
              <BookOpen className="h-5 w-5" />
              Panduan
            </Link>
          </div>

          <ol className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#5A6D60]">
            {["Pre-test", "5 Level Petualangan", "Post-test", "Hasil & Menu PDF"].map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full border-2 border-[#A8D5A2] bg-white px-3 py-1">
                  {index + 1}. {step}
                </span>
                {index < 3 ? <ArrowRight className="h-3.5 w-3.5 text-[#A8D5A2]" /> : null}
              </li>
            ))}
          </ol>

          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-[#E9EFE0] bg-white p-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A8D5A2]/40 text-[#1F5330]">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#26352B]">5 Level Game</p>
                <p className="text-xs font-semibold text-[#5A6D60]">Poin &amp; Lencana</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border-2 border-[#E9EFE0] bg-white p-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFD166]/45 text-[#6E4B00]">
                <Utensils className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#26352B]">Menu Harian</p>
                <p className="text-xs font-semibold text-[#5A6D60]">Ekspor ke PDF</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border-2 border-[#E9EFE0] bg-white p-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7C8C8]/60 text-[#7A2727]">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#26352B]">8 Topik Gizi</p>
                <p className="text-xs font-semibold text-[#5A6D60]">Materi Edukasi</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="nq-card-soft relative w-full max-w-md p-6 text-center">
            <MotherAndToddlerIllustration className="animate-float-slow mx-auto w-full" />
            <div className="mt-3 rounded-2xl bg-[#F4F6F3] px-4 py-3 border border-[#E9EFE0]">
              <p className="text-sm font-extrabold text-[#26352B]">
                &ldquo;Piring seimbang hari ini, investasi tumbuh kembang esok hari!&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto w-full max-w-6xl px-5 py-5 text-center text-xs sm:text-sm font-semibold text-[#5A6D60]">
        NutriQuest — Petualangan Piring Sehat • Media edukasi gizi balita, bukan pengganti konsultasi tenaga kesehatan
      </footer>
    </main>
  );
}
