"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Baby, CheckCircle2, Heart, RotateCcw, ThumbsDown, AlertTriangle } from "lucide-react";
import type { ToddlerProfileScenario, QuizOption } from "@/types";
import { reviewQuizAnswerAction, submitQuizGameAction } from "@/features/game/actions";
import { useGameStore } from "@/stores/useGameStore";
import { LevelHeader } from "@/components/game/LevelHeader";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackBanner } from "@/components/ui/toast-banner";

export function ToddlerQuiz({ questions }: {
  questions: (Omit<ToddlerProfileScenario, "options" | "explanation"> & { options: Pick<QuizOption, "id" | "text">[] })[];
}) {
  const passingScore = useGameStore((state) => state.levels.find((level) => level.slug === "kenali-balita")?.passingScore ?? 60);
  const [review, setReview] = React.useState<{ correct: boolean; correctOptionId?: string; explanation: string } | null>(null);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const alreadyCompleted = useGameStore(
    (s) => s.levels.find((l) => l.slug === "kenali-balita")?.isCompleted ?? false
  );

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(
    null
  );
  const [answersMap, setAnswersMap] = React.useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [isSubmittingServer, setIsSubmittingServer] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isFinished, setIsFinished] = React.useState(false);
  const [passed, setPassed] = React.useState(false);
  const [percentageScore, setPercentageScore] = React.useState(0);

  const scenario = questions[currentIndex]!;
  const selectedOption = scenario.options.find(
    (o) => o.id === selectedOptionId
  );

  const handleSubmitAnswer = async () => {
    if (!selectedOption || isSubmitted || isSubmittingServer) return;
    setIsSubmittingServer(true);
    setServerError(null);
    try {
      const result = await reviewQuizAnswerAction({
        levelSlug: "kenali-balita", questionId: scenario.id, optionId: selectedOption.id,
      });
      if (!result.ok) {
        setServerError(result.message);
        return;
      }
      setReview(result);
      setIsSubmitted(true);
      setAnswersMap((previous) => ({ ...previous, [scenario.id]: selectedOption.id }));
    } catch {
      setServerError("Jawaban gagal diperiksa. Coba lagi.");
    } finally {
      setIsSubmittingServer(false);
    }
  };

  const handleNext = async () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setIsSubmitted(false);
    } else {
      setIsSubmittingServer(true);
      setServerError(null);
      const res = await submitQuizGameAction({
        levelSlug: "kenali-balita",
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
          "kenali-balita",
          res.evaluation.percentageScore,
        res.pointsAwarded ?? 0,
        res.evaluation.passed,
      );
      setIsFinished(true);
    }
  };

  const handleReplay = () => {
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setAnswersMap({});
    setIsSubmitted(false);
    setScore(0);
    setCorrectCount(0);
    setPassed(false);
    setPercentageScore(0);
    setServerError(null);
    setIsFinished(false);
  };

  return (
    <div className="space-y-6">
      <LevelHeader
        levelNumber={1}
        title="Kenali Balitaku"
        subtitle="Pelajari profil fiktif balita dan pilih pendekatan makan yang tepat."
        score={score}
        progressCurrent={isFinished ? questions.length : currentIndex + 1}
        progressTotal={questions.length}
      />

      {isFinished ? (
        <Card className="animate-pop-in border-[#55A66F]">
          <CardContent className="space-y-5 p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#A8D5A2]/45 text-4xl">
              {passed || alreadyCompleted ? "🎉" : "💪"}
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-[#26352B]">
                {passed || alreadyCompleted
                  ? "Level 1 Selesai!"
                  : "Skor Belum Mencukupi"}
              </h2>
              <p className="text-base font-semibold text-[#5A6D60]">
                {passed || alreadyCompleted
                  ? `Anda menjawab benar ${correctCount} dari ${questions.length} skenario profil balita (${percentageScore}%) dan meraih ${score} poin sesi. Level 2 (Food Hunter) kini terbuka!`
                  : `Skor Anda ${percentageScore}% (${correctCount}/${questions.length} benar). Minimal ${passingScore}% untuk membuka Level 2.`}
              </p>
            </div>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              {passed || alreadyCompleted ? (
                <>
                  <Link
                    href="/game/food-hunter"
                    className={buttonVariants({ variant: "primary", size: "lg" })}
                  >
                    Lanjut ke Level 2: Food Hunter
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Button variant="outline" size="lg" onClick={handleReplay}>
                    <RotateCcw className="h-4 w-4" />
                    Mainkan Ulang
                  </Button>
                </>
              ) : (
                <Button variant="primary" size="lg" onClick={handleReplay}>
                  <RotateCcw className="h-4 w-4" />
                  Mainkan Ulang
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Fictional Toddler Profile Card */}
          <Card className="lg:col-span-5 bg-[#FFFDF7]">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7C8C8]/65 text-[#7A2727]">
                  <Baby className="h-8 w-8" />
                </div>
                <div>
                  <Badge variant="pink" className="mb-1">
                    Profil Balita Fiktif • Skenario {currentIndex + 1}
                  </Badge>
                  <CardTitle>{scenario.childName}</CardTitle>
                  <p className="text-sm font-bold text-[#55A66F]">
                    {scenario.ageLabel}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm sm:text-base">
              <div className="rounded-2xl bg-white p-3.5 border border-[#E9EFE0]">
                <p className="font-extrabold text-[#26352B]">Kebiasaan Makan</p>
                <p className="mt-1 font-semibold text-[#5A6D60]">
                  {scenario.eatingHabits}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-3.5 border border-[#E9EFE0]">
                <p className="flex items-center gap-1.5 font-extrabold text-[#1F5330]">
                  <Heart className="h-4 w-4 text-[#55A66F]" />
                  Makanan Favorit
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {scenario.favoriteFoods.map((item) => (
                    <Badge key={item} variant="green">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-3.5 border border-[#E9EFE0]">
                <p className="flex items-center gap-1.5 font-extrabold text-[#7A2727]">
                  <ThumbsDown className="h-4 w-4" />
                  Makanan yang Tidak Disukai
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {scenario.dislikedFoods.map((item) => (
                    <Badge key={item} variant="pink">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFD166]/20 p-3.5 border border-[#FFD166]">
                <p className="flex items-center gap-1.5 font-extrabold text-[#6E4B00]">
                  <AlertTriangle className="h-4 w-4" />
                  Tantangan Makan
                </p>
                <p className="mt-1 font-semibold text-[#5A4300]">
                  {scenario.feedingDifficulties}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Question & Feedback Card */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <Badge variant="orange" className="w-fit">
                Pertanyaan (+{scenario.points} Poin)
              </Badge>
              <CardTitle className="pt-2 leading-snug">
                {scenario.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {scenario.options.map((option, idx) => {
                  const isSelected = selectedOptionId === option.id;
                  let style =
                    "border-[#DCE6D5] bg-white hover:border-[#55A66F] hover:bg-[#FFF9ED]";

                  if (isSubmitted) {
                    if (option.id === review?.correctOptionId) {
                      style = "border-[#55A66F] bg-[#A8D5A2]/30";
                    } else if (isSelected) {
                      style = "border-[#E05252] bg-[#F7C8C8]/40";
                    }
                  } else if (isSelected) {
                    style = "border-[#55A66F] bg-[#A8D5A2]/20 ring-2 ring-[#55A66F]/30";
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setSelectedOptionId(option.id)}
                      className={`flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF9ED] border border-[#DCE6D5] text-sm font-black text-[#26352B]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm sm:text-base font-bold text-[#26352B]">
                        {option.text}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isSubmitted ? (
                <FeedbackBanner
                  variant={review?.correct ? "success" : "warning"}
                  title={
                    review?.correct
                      ? `Tepat sekali! (+${scenario.points} Poin)`
                      : "Kurang tepat, mari pelajari alasannya:"
                  }
                  description={review?.explanation}
                />
              ) : null}

              {serverError ? (
                <FeedbackBanner variant="error" title={serverError} />
              ) : null}

              <div className="flex justify-end pt-2">
                {!isSubmitted ? (
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={!selectedOptionId || isSubmittingServer}
                    onClick={handleSubmitAnswer}
                    className="w-full sm:w-auto"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Periksa Jawaban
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
                      : currentIndex + 1 < questions.length
                      ? "Skenario Berikutnya"
                      : "Selesaikan Level 1"}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
