"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Gamepad2,
  Play,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { AGE_GROUP_LABELS, EDUCATION_CATEGORY_LABELS } from "@/lib/utils";
import { EDUCATIONAL_ARTICLES } from "@/data/mock-data";
import { useGameStore } from "@/stores/useGameStore";
import {
  BadgeIllustration,
  MotherAndToddlerIllustration,
} from "@/components/illustrations/NutriIllustrations";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function DashboardPage() {
  const profile = useGameStore((s) => s.profile);
  const levels = useGameStore((s) => s.levels);
  const badges = useGameStore((s) => s.badges);
  const preTest = useGameStore((s) => s.preTest);
  const postTest = useGameStore((s) => s.postTest);

  const completedCount = levels.filter((l) => l.isCompleted).length;
  const nextLevel =
    levels.find((l) => l.isUnlocked && !l.isCompleted) ?? levels[0]!;
  // Fixed flow from the brief: pre-test → five levels → post-test → final results.
  const nextStep = !preTest
    ? { href: "/assessment/pre-test", label: "Langkah 1: Kerjakan Pre-Test" }
    : completedCount < levels.length
      ? { href: `/game/${nextLevel.slug}`, label: `Lanjut: ${nextLevel.title}` }
      : !postTest
        ? { href: "/assessment/post-test", label: "Langkah Akhir: Kerjakan Post-Test" }
        : { href: "/hasil", label: "Lihat Hasil Akhir" };
  const featuredArticles = EDUCATIONAL_ARTICLES.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="nq-card-soft overflow-hidden p-5 sm:p-7">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="green">
                <UserCheck className="h-3.5 w-3.5" />
                {profile.participantCode ?? "Peserta Aktif"}
              </Badge>
              {profile.toddlerAgeGroup ? (
                <Badge variant="orange">
                  {AGE_GROUP_LABELS[profile.toddlerAgeGroup]}
                </Badge>
              ) : null}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
                Selamat Datang, {profile.fullName}!
              </h1>
              <p className="mt-1 text-sm sm:text-base font-semibold text-[#5A6D60]">
                Ayo lanjutkan Petualangan Piring Sehat dan kumpulkan seluruh
                lencana gizi balita.
              </p>
            </div>

            <Progress
              value={completedCount}
              max={levels.length}
              label={`Progres Petualangan (${completedCount} dari ${levels.length} Level Selesai)`}
            />

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={nextStep.href}
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                <Play className="h-4 w-4" />
                {nextStep.label}
              </Link>
              <Link
                href="/game"
                className={buttonVariants({ variant: "outline", size: "md" })}
              >
                <Gamepad2 className="h-4 w-4" />
                Lihat Peta Game
              </Link>
            </div>
          </div>

          <div className="hidden md:flex md:col-span-4 justify-center">
            <MotherAndToddlerIllustration className="w-full max-w-[230px]" />
          </div>
        </div>
      </section>

      {/* Stats Grid: Points, Badges, Assessment Status */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Points Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="font-bold">Total Poin Terkumpul</CardDescription>
            <CardTitle className="flex items-center gap-2 text-3xl text-[#26352B]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD166]/45 text-[#996300]">
                <Sparkles className="h-6 w-6" />
              </span>
              {profile.totalPoints} Poin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs sm:text-sm font-semibold text-[#5A6D60]">
              Selesaikan tiap level dan tantangan untuk menambah poin dan membuka
              level berikutnya.
            </p>
          </CardContent>
        </Card>

        {/* Pre-Test Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="font-bold">Status Pre-Test</CardDescription>
            <CardTitle className="flex items-center gap-2 text-xl">
              <ClipboardList className="h-6 w-6 text-[#2F7A48]" />
              {preTest ? `Selesai (${preTest.totalScore}%)` : "Belum Dikerjakan"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-[#5A6D60]">
              {preTest
                ? `${preTest.correctCount} dari ${preTest.totalQuestions} jawaban benar.`
                : "Ukur pengetahuan awal Ibu sebelum bermain 5 level NutriQuest."}
            </p>
            <Link
              href="/assessment/pre-test"
              className={buttonVariants({
                variant: preTest ? "outline" : "orange",
                size: "sm",
                className: "w-full",
              })}
            >
              {preTest ? "Lihat Hasil Pre-Test" : "Mulai Pre-Test"}
            </Link>
          </CardContent>
        </Card>

        {/* Post-Test Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="font-bold">Status Post-Test</CardDescription>
            <CardTitle className="flex items-center gap-2 text-xl">
              <CheckCircle2 className="h-6 w-6 text-[#C2410C]" />
              {postTest ? `Selesai (${postTest.totalScore}%)` : "Menunggu Penyelesaian"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-[#5A6D60]">
              {postTest && preTest
                ? `Selisih skor: ${postTest.totalScore - preTest.totalScore >= 0 ? "+" : ""}${postTest.totalScore - preTest.totalScore} poin dari Pre-Test.`
                : "Kerjakan Post-Test setelah menyelesaikan materi dan petualangan game."}
            </p>
            <Link
              href="/assessment/post-test"
              className={buttonVariants({
                variant: postTest ? "outline" : "secondary",
                size: "sm",
                className: "w-full",
              })}
            >
              {postTest ? "Lihat Hasil Post-Test" : "Buka Post-Test"}
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Earned Badges */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#C2410C]" />
                Koleksi Lencana Petualangan
              </CardTitle>
              <CardDescription>
                Raih ketiga lencana spesial dengan menaklukkan tantangan NutriQuest.
              </CardDescription>
            </div>
            <Badge variant="green">
              {badges.filter((b) => b.earned).length} / {badges.length} Diraih
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`flex items-center gap-4 rounded-2xl border-2 p-4 transition-colors ${
                badge.earned
                  ? "border-[#FFD166] bg-[#F4F6F3]"
                  : "border-[#E9EFE0] bg-[#FAFBF8]"
              }`}
            >
              <BadgeIllustration
                code={badge.code}
                earned={badge.earned}
                className="h-14 w-14 shrink-0"
              />
              <div>
                <p className="font-extrabold text-[#26352B]">{badge.name}</p>
                <p className="text-xs font-semibold text-[#5A6D60]">
                  {badge.description}
                </p>
                <span
                  className={`mt-1.5 inline-block text-xs font-extrabold ${
                    badge.earned ? "text-[#3F8A58]" : "text-[#687A6E]"
                  }`}
                >
                  {badge.earned ? "✓ Sudah Diraih" : "Belum Terbuka"}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Educational Materials Preview */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#2F7A48]" />
                Materi Edukasi Gizi Balita
              </CardTitle>
              <CardDescription>
                Baca ringkasan praktis sebagai bekal menyusun menu si kecil.
              </CardDescription>
            </div>
            <Link
              href="/education"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Semua Materi (8)
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredArticles.map((article) => (
            <Link
              key={article.id}
              href={`/education/${article.slug}`}
              className="group flex flex-col justify-between rounded-2xl border-2 border-[#E9EFE0] bg-[#F4F6F3]/60 p-4 transition-all hover:border-[#55A66F] hover:bg-white"
            >
              <div className="space-y-2">
                <Badge variant="green" className="text-[11px]">
                  {EDUCATION_CATEGORY_LABELS[article.category]}
                </Badge>
                <h4 className="font-extrabold text-[#26352B] group-hover:text-[#2F7A48]">
                  {article.title}
                </h4>
                <p className="text-xs sm:text-sm font-semibold text-[#5A6D60] line-clamp-3">
                  {article.summary}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#2F7A48]">
                Baca Selengkapnya
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
