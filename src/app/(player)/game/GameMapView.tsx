"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useGameStore } from "@/stores/useGameStore";
import { nextMissionSlug } from "@/components/game/JourneyStages";
import type { Journey } from "@/lib/game/flow-rules";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const LEVEL_EMOJIS: Record<number, string> = {
  1: "👶",
  2: "🥕",
  3: "🍽️",
  4: "💡",
  5: "📅",
};

export function GameMapView({ journey }: { journey: Journey }) {
  const levels = useGameStore((s) => s.levels);
  const profile = useGameStore((s) => s.profile);
  const completedCount = levels.filter((l) => l.isCompleted).length;
  const { gate, settings } = journey;
  const nextSlug = nextMissionSlug(journey, [...levels].sort((a, b) => a.orderNumber - b.orderNumber).map((l) => l.slug));

  return (
    <div className="space-y-6">
      <div className="nq-card-soft flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-2 flex-1">
          <Badge variant="green">
            <Trophy className="h-3.5 w-3.5" />
            Peta Petualangan Piring Sehat
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
            5 Level Petualangan NutriQuest
          </h1>
          <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
            Selesaikan misi secara berurutan. Setelah kelima misi selesai, mainkan
            ulang semuanya hingga {settings.minRounds} putaran untuk membuka post-test.
          </p>
          <div className="pt-1 max-w-md">
            <Progress
              value={completedCount}
              max={levels.length}
              label={`Kemajuan: ${completedCount}/${levels.length} Level`}
            />
          </div>
        </div>
        <div className="flex flex-col items-start sm:items-end gap-2">
          <Badge variant="yellow" className="px-4 py-2 text-base">
            <Sparkles className="h-4 w-4 text-[#B97800]" />
            {profile.totalPoints} Total Poin
          </Badge>
        </div>
      </div>

      {gate.rounds >= 1 ? (
        <div className={`flex flex-col gap-1 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
          gate.roundsMet ? "border-[#A8D5A2] bg-[#EAF3E7]" : "border-[#FFA94D] bg-[#FFD166]/15"}`}>
          <p className="font-black text-[#26352B]">
            {gate.roundsMet
              ? `${settings.minRounds} putaran selesai! Syarat main untuk post-test sudah terpenuhi.`
              : `Putaran ${gate.currentRound} dari ${settings.minRounds}: mainkan ulang kelima misi`}
          </p>
          {!gate.roundsMet ? (
            <span className="text-sm font-bold text-[#C2410C]">{gate.currentRoundDone}/{gate.missionCount} misi di putaran ini</span>
          ) : null}
        </div>
      ) : null}

      {/* Adventure path: one continuous track with a node per mission */}
      <ol className="relative space-y-4" aria-label="Jalur lima misi">
        {levels.map((level, idx) => {
          const times = journey.completions[level.slug] ?? (level.isCompleted ? 1 : 0);
          // In a later round, the mission to replay next is highlighted like the first-time "current" one.
          const replayNext = !gate.roundsMet && gate.currentRound > 1 && level.slug === nextSlug;
          const status = replayNext ? "current" : level.isCompleted ? "done" : level.isUnlocked ? "current" : "locked";
          const isLast = idx === levels.length - 1;
          return (
            <li key={level.id} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-5">
              {!isLast ? (
                <span aria-hidden="true"
                  className={`absolute left-[1.375rem] top-12 -bottom-12 w-1 -translate-x-1/2 rounded-full sm:left-7 sm:top-14 sm:-bottom-14 ${
                    status === "done" ? "bg-[#2F7A48]" : "nq-path-dashed"}`} />
              ) : null}

              <div className="relative z-10 flex justify-center pt-5 sm:pt-6">
                {status === "current" ? (
                  <span aria-hidden="true" className="absolute top-5 h-11 w-11 animate-ping rounded-full bg-[#FFA94D]/40 motion-reduce:animate-none sm:top-6 sm:h-14 sm:w-14" />
                ) : null}
                <span className={`relative flex h-11 w-11 items-center justify-center rounded-full border-4 text-base font-black shadow-sm sm:h-14 sm:w-14 sm:text-lg ${
                  status === "done" ? "border-[#2F7A48] bg-[#2F7A48] text-white"
                    : status === "current" ? "border-[#FFA94D] bg-white text-[#C2410C]"
                    : "border-[#DCE6D5] bg-[#F4F6F3] text-[#687A6E]"}`}>
                  {status === "done" ? <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
                    : status === "locked" ? <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
                    : level.orderNumber}
                </span>
              </div>

              <Card className={`min-w-0 transition-shadow ${
                status === "done" ? "border-[#A8D5A2] bg-white"
                  : status === "current" ? "border-[#FFA94D] bg-white shadow-[0_10px_28px_-12px_rgba(194,65,12,0.35)]"
                  : "border-[#E9EFE0] bg-white/60"}`}>
                <CardContent className="flex flex-col gap-4 p-4 sm:p-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                    <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl sm:h-16 sm:w-16 sm:text-3xl ${
                      status === "done" ? "bg-[#A8D5A2]/40" : status === "current" ? "bg-[#FFD166]/40" : "bg-[#E9EFE0] grayscale"}`}>
                      {LEVEL_EMOJIS[level.orderNumber]}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wide text-[#2F7A48]">{level.subtitle}</span>
                        {status === "done" ? (
                          <Badge variant="green"><CheckCircle2 className="h-3.5 w-3.5" />Selesai {times}× • Skor {level.bestScore}</Badge>
                        ) : status === "current" ? (
                          <Badge variant="orange"><Sparkles className="h-3.5 w-3.5" />{replayNext ? `Putaran ${gate.currentRound}: main di sini` : "Lanjutkan di sini"}</Badge>
                        ) : (
                          <Badge variant="neutral"><Lock className="h-3 w-3" />Terkunci</Badge>
                        )}
                      </div>
                      <h2 className={`text-lg font-black sm:text-xl ${status === "locked" ? "text-[#5A6D60]" : "text-[#26352B]"}`}>{level.title}</h2>
                      <p className="max-w-xl text-sm font-semibold text-[#5A6D60] sm:text-base">{level.description}</p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {level.isUnlocked ? (
                      <Link href={`/game/${level.slug}`}
                        className={buttonVariants({ variant: status === "done" ? "secondary" : "primary", size: "md", className: "w-full md:w-auto" })}>
                        {status === "done" ? (<><RotateCcw className="h-4 w-4" />Mainkan Ulang</>)
                          : replayNext ? (<><RotateCcw className="h-4 w-4" />Main Putaran {gate.currentRound}</>)
                          : (<><Play className="h-4 w-4" />Mulai Misi {level.orderNumber}</>)}
                      </Link>
                    ) : (
                      <Button disabled variant="outline" size="md" className="w-full md:w-auto">
                        <Lock className="h-4 w-4" />Selesaikan Misi {level.orderNumber - 1}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
