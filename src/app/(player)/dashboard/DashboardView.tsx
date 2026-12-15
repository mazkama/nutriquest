"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Gamepad2,
  Play,
  UserCheck,
} from "lucide-react";
import type { Journey } from "@/lib/game/flow-rules";
import { formatOpensAt } from "@/lib/game/flow-rules";
import { JourneyStages, nextMissionSlug } from "@/components/game/JourneyStages";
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

export function DashboardView({ journey }: { journey: Journey }) {
  const profile = useGameStore((s) => s.profile);
  const levels = useGameStore((s) => s.levels);
  const badges = useGameStore((s) => s.badges);
  const preTest = useGameStore((s) => s.preTest);
  const postTest = useGameStore((s) => s.postTest);

  const completedCount = levels.filter((l) => l.isCompleted).length;
  const orderedSlugs = [...levels].sort((a, b) => a.orderNumber - b.orderNumber).map((l) => l.slug);
  const nextSlug = nextMissionSlug(journey, orderedSlugs);
  const nextLevel = levels.find((l) => l.slug === nextSlug) ?? levels[0]!;
  const nextMissionHref = `/game/${nextLevel.slug}`;
  // Journey: pre-test → missions in rounds → post-test (after rounds + waiting time) → results.
  const nextStep = !preTest
    ? { href: "/assessment/pre-test", label: "Tahap 1: Kerjakan Pre-test" }
    : !journey.gate.roundsMet
      ? {
          href: nextMissionHref,
          label: journey.gate.currentRound > 1
            ? `Putaran ${journey.gate.currentRound}: ${nextLevel.title}`
            : `Lanjut: ${nextLevel.title}`,
        }
      : !postTest
        ? journey.postTestOpen
          ? { href: "/assessment/post-test", label: "Tahap 3: Kerjakan Post-test" }
          : { href: "/education", label: "Sambil menunggu post-test, baca materi" }
        : { href: "/hasil", label: "Lihat Hasil Akhir" };
  const waitingNote = preTest && journey.gate.roundsMet && !postTest && !journey.postTestOpen && journey.gate.opensAt
    ? `Post-test terbuka ${formatOpensAt(journey.gate.opensAt)}.`
    : null;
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
                {waitingNote ?? "Ayo lanjutkan Petualangan Piring Sehat dan kumpulkan seluruh lencana gizi balita."}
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

      {/* The three stages of the journey */}
      <section className="space-y-3">
        <h2 className="text-lg font-black text-[#26352B] sm:text-xl">Perjalanan Ibu</h2>
        <JourneyStages journey={journey} preTest={preTest} postTest={postTest} nextMissionHref={nextMissionHref} />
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
