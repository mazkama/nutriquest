"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw } from "lucide-react";
import type { ChallengeScenario, QuizOption } from "@/types";
import { reviewQuizAnswerAction, submitQuizGameAction } from "@/features/game/actions";
import { useGameStore } from "@/stores/useGameStore";
import { LevelHeader, LockedLevelCard } from "@/components/game/LevelHeader";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackBanner } from "@/components/ui/toast-banner";

const CHALLENGE_EMOJI: Record<string, string> = {
  picky: "🥣",
  veggie: "🥦",
  limited: "🍗",
  budget: "🧺",
  newfood: "🥄",
  schedule: "⏰",
};

export function ChallengeQuiz({ questions }: {
  questions: (Omit<ChallengeScenario, "options" | "explanation"> & { options: Pick<QuizOption, "id" | "text">[] })[];
}) {
  const passingScore = useGameStore((state) => state.levels.find((level) => level.slug === "solve-challenge")?.passingScore ?? 60);
  const [review, setReview] = React.useState<{ correct: boolean; correctOptionId?: string; explanation: string } | null>(null);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const alreadyCompleted = useGameStore(
    (s) =>
      s.levels.find((l) => l.slug === "solve-challenge")?.isCompleted ?? false
  );
  const isUnlocked = useGameStore(
    (s) =>
      s.levels.find((l) => l.slug === "solve-challenge")?.isUnlocked ?? false
  );

  const [index, setIndex] = React.useState(0);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [answersMap, setAnswersMap] = React.useState<Record<string, string>>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [isSubmittingServer, setIsSubmittingServer] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [finished, setFinished] = React.useState(false);
  const [passed, setPassed] = React.useState(false);
  const [percentageScore, setPercentageScore] = React.useState(0);

  const challenge = questions[index]!;
  const chosen = challenge.options.find((o) => o.id === selectedId);

  const handleCheck = async () => {
    if (!chosen || submitted || isSubmittingServer) return;
    setIsSubmittingServer(true);
    setServerError(null);
    try {
      const result = await reviewQuizAnswerAction({
        levelSlug: "solve-challenge", questionId: challenge.id, optionId: chosen.id,
      });
      if (!result.ok) {
        setServerError(result.message);
        return;
      }
      setReview(result);
      setSubmitted(true);
      setAnswersMap((previous) => ({ ...previous, [challenge.id]: chosen.id }));
    } catch {
      setServerError("Jawaban gagal diperiksa. Coba lagi.");
    } finally {
      setIsSubmittingServer(false);
    }
  };

  const handleNext = async () => {
    if (index + 1 < questions.length) {
      setIndex((prev) => prev + 1);
      setSelectedId(null);
      setSubmitted(false);
    } else {
      setIsSubmittingServer(true);
      setServerError(null);
      const res = await submitQuizGameAction({
        levelSlug: "solve-challenge",
        answers: answersMap,
        alreadyCompletedLocally: alreadyCompleted,
      });
      setIsSubmittingServer(false);
      if (!res.ok) {
        setServerError(res.message ?? "Gagal menyimpan progres ke server.");
        return;
      }
      setScore(res.evaluation.pointsEarned);
      setCorrectCount(res.evaluation.correctCount);
      setPassed(res.evaluation.passed);
      setPercentageScore(res.evaluation.percentageScore);
      completeLevel(
          "solve-challenge",
          res.evaluation.percentageScore,
        res.pointsAwarded ?? 0,
        res.evaluation.passed,
      );
      setFinished(true);
    }
  };

  const handleReplay = () => {
    setIndex(0);
    setSelectedId(null);
    setAnswersMap({});
    setSubmitted(false);
    setScore(0);
    setCorrectCount(0);
    setPassed(false);
    setPercentageScore(0);
    setServerError(null);
    setFinished(false);
  };

  if (!isUnlocked) {
    return <LockedLevelCard levelNumber={4} title="Solve The Challenge" />;
  }

  return (
    <div className="space-y-6">
      <LevelHeader
        levelNumber={4}
        title="Solve The Challenge"
        subtitle="Pilih solusi terbaik untuk 6 tantangan makan balita sehari-hari."
        score={score}
        progressCurrent={finished ? questions.length : index + 1}
        progressTotal={questions.length}
      />

      {finished ? (
        <Card className="animate-pop-in border-[#55A66F]">
          <CardContent className="space-y-5 p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FFD166]/45 text-4xl">
              {passed || alreadyCompleted ? "🌟" : "💪"}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#26352B]">
              {passed || alreadyCompleted
                ? "Semua Kasus Tantangan Makan Selesai!"
                : "Skor Belum Mencukupi"}
            </h2>
            <p className="text-base font-semibold text-[#5A6D60]">
              {passed || alreadyCompleted
                ? `Ibu menyelesaikan ${correctCount} dari ${questions.length} kasus dengan tepat (${percentageScore}%, ${score} poin). Level 5: My Nutrition Plan kini terbuka!`
                : `Skor Anda ${percentageScore}% (${correctCount}/${questions.length} benar). Minimal ${passingScore}% untuk membuka Level 5.`}
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              {passed || alreadyCompleted ? (
                <>
                  <Link
                    href="/game/nutrition-plan"
                    className={buttonVariants({ variant: "primary", size: "lg" })}
                  >
                    Lanjut ke Level 5: My Nutrition Plan
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Button variant="outline" size="lg" onClick={handleReplay}>
                    <RotateCcw className="h-4 w-4" />
                    Ulangi Kasus
                  </Button>
                </>
              ) : (
                <Button variant="primary" size="lg" onClick={handleReplay}>
                  <RotateCcw className="h-4 w-4" />
                  Ulangi Kasus
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-[#F4F6F3] border-2 border-[#FFD166] text-3xl">
                {CHALLENGE_EMOJI[challenge.illustrationKey] ?? "💡"}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="orange">
                    Kasus {index + 1} • {challenge.topicTag}
                  </Badge>
                  <Badge variant="yellow">+{challenge.points} Poin</Badge>
                </div>
                <CardTitle>{challenge.title}</CardTitle>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="rounded-2xl border-2 border-[#E9EFE0] bg-[#F4F6F3] p-4">
              <p className="flex items-center gap-2 text-sm font-extrabold text-[#2F7A48]">
                <Lightbulb className="h-4 w-4" />
                Situasi di Rumah:
              </p>
              <p className="mt-1 text-base font-bold text-[#26352B]">
                {challenge.situation}
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-extrabold text-[#5A6D60]">
                Pilih solusi terbaik:
              </p>
              {challenge.options.map((option, idx) => {
                const isSelected = selectedId === option.id;
                let cls =
                  "border-[#DCE6D5] bg-white hover:border-[#55A66F] hover:bg-[#F4F6F3]";

                if (submitted) {
                  if (option.id === review?.correctOptionId) {
                    cls = "border-[#55A66F] bg-[#A8D5A2]/30";
                  } else if (isSelected) {
                    cls = "border-[#E05252] bg-[#F7C8C8]/40";
                  }
                } else if (isSelected) {
                  cls = "border-[#55A66F] bg-[#A8D5A2]/20 ring-2 ring-[#55A66F]/30";
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelectedId(option.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F3] border border-[#DCE6D5] text-sm font-black">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#26352B]">
                      {option.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {submitted ? (
              <FeedbackBanner
                variant={review?.correct ? "success" : "warning"}
                title={
                  review?.correct
                    ? `Solusi Tepat! (+${challenge.points} Poin)`
                    : "Mari simak pendekatan yang lebih disarankan:"
                }
                description={review?.explanation}
              />
            ) : null}

            {serverError ? (
              <FeedbackBanner variant="error" title={serverError} />
            ) : null}

            <div className="flex justify-end">
              {!submitted ? (
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!selectedId || isSubmittingServer}
                  onClick={handleCheck}
                  className="w-full sm:w-auto"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  Kirim Solusi
                </Button>
              ) : (
                <Button
                  variant="orange"
                  size="lg"
                  disabled={isSubmittingServer}
                  onClick={handleNext}
                  className="w-full sm:w-auto"
                >
                  {isSubmittingServer
                    ? "Menyimpan..."
                    : index + 1 < questions.length
                    ? "Kasus Selanjutnya"
                    : "Selesaikan Level 4"}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
