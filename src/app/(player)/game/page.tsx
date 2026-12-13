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

export default function GameMapPage() {
  const levels = useGameStore((s) => s.levels);
  const profile = useGameStore((s) => s.profile);
  const completedCount = levels.filter((l) => l.isCompleted).length;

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
            Selesaikan setiap level secara berurutan untuk membuka tantangan
            berikutnya. Level yang sudah selesai tetap dapat dimainkan ulang.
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

      {/* Connected 5-level path */}
      <div className="relative space-y-5">
        {levels.map((level, idx) => {
          const isEven = idx % 2 === 1;
          return (
            <div key={level.id} className="relative">
              {idx < levels.length - 1 ? (
                <div
                  aria-hidden="true"
                  className="mx-auto my-1 hidden h-6 w-1 rounded-full bg-[#A8D5A2] md:block"
                />
              ) : null}

              <Card
                className={`transition-all ${
                  level.isCompleted
                    ? "border-[#55A66F] bg-white"
                    : level.isUnlocked
                    ? "border-[#FFA94D] bg-white"
                    : "border-[#E9EFE0] bg-[#FAFBF8] opacity-80"
                }`}
              >
                <CardContent
                  className={`flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between ${
                    isEven ? "md:flex-row-reverse" : ""
                  }`}
                >
                  <div className="flex items-start gap-4 sm:items-center">
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl text-3xl shadow-inner ${
                        level.isCompleted
                          ? "bg-[#A8D5A2]/45"
                          : level.isUnlocked
                          ? "bg-[#FFD166]/45"
                          : "bg-[#E9EFE0]"
                      }`}
                    >
                      {level.isUnlocked ? LEVEL_EMOJIS[level.orderNumber] : "🔒"}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wide text-[#55A66F]">
                          {level.subtitle}
                        </span>
                        {level.isCompleted ? (
                          <Badge variant="green">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Selesai • Skor Terbaik: {level.bestScore}
                          </Badge>
                        ) : level.isUnlocked ? (
                          <Badge variant="orange">Siap Dimainkan</Badge>
                        ) : (
                          <Badge variant="neutral">
                            <Lock className="h-3 w-3" />
                            Terkunci
                          </Badge>
                        )}
                      </div>

                      <h2 className="text-xl font-black text-[#26352B]">
                        {level.title}
                      </h2>
                      <p className="max-w-xl text-sm sm:text-base font-semibold text-[#5A6D60]">
                        {level.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {level.isUnlocked ? (
                      <Link
                        href={`/game/${level.slug}`}
                        className={buttonVariants({
                          variant: level.isCompleted ? "secondary" : "primary",
                          size: "md",
                          className: "w-full md:w-auto",
                        })}
                      >
                        {level.isCompleted ? (
                          <>
                            <RotateCcw className="h-4 w-4" />
                            Mainkan Ulang
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" />
                            Mulai Level {level.orderNumber}
                          </>
                        )}
                      </Link>
                    ) : (
                      <Button
                        disabled
                        variant="outline"
                        size="md"
                        className="w-full md:w-auto"
                      >
                        <Lock className="h-4 w-4" />
                        Selesaikan Level {level.orderNumber - 1}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
