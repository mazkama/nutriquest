"use client";

import Link from "next/link";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface LevelHeaderProps {
  levelNumber: number;
  title: string;
  subtitle: string;
  /** Omit to hide the session score badge (e.g. when the score is only revealed at the end). */
  score?: number;
  progressCurrent?: number;
  progressTotal?: number;
  progressLabel?: string;
}

export function LevelHeader({
  levelNumber,
  title,
  subtitle,
  score,
  progressCurrent,
  progressTotal,
  progressLabel = "Progres Soal",
}: LevelHeaderProps) {
  return (
    <div className="nq-card-soft space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/game"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-extrabold text-[#5A6D60] border border-[#DCE6D5] hover:text-[#26352B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Peta
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="green">Level {levelNumber} dari 5</Badge>
          {typeof score === "number" ? (
            <Badge variant="yellow">
              <Sparkles className="h-3.5 w-3.5 text-[#B97800]" />
              Skor Sesi: {score}
            </Badge>
          ) : null}
        </div>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
          {title}
        </h1>
        <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
          {subtitle}
        </p>
      </div>

      {typeof progressCurrent === "number" &&
      typeof progressTotal === "number" &&
      progressTotal > 0 ? (
        <Progress
          value={progressCurrent}
          max={progressTotal}
          label={`${progressLabel} (${progressCurrent}/${progressTotal})`}
        />
      ) : null}
    </div>
  );
}

export function LockedLevelCard({
  levelNumber,
  title,
}: {
  levelNumber: number;
  title: string;
}) {
  return (
    <Card className="mx-auto max-w-xl border-[#E9EFE0] bg-[#FAFBF8]">
      <CardContent className="space-y-4 p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E9EFE0] text-[#5A6D60]">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-black text-[#26352B]">
            Level {levelNumber}: {title} Masih Terkunci
          </h1>
          <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
            Selesaikan Level {levelNumber - 1} terlebih dahulu untuk membuka level
            ini.
          </p>
        </div>
        <Link
          href="/game"
          className={buttonVariants({ variant: "primary", size: "md" })}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Peta Game
        </Link>
      </CardContent>
    </Card>
  );
}
