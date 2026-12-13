"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, History } from "lucide-react";
import {
  submitKnowledgeAssessmentAction,
  type PublicAssessmentQuestion,
} from "@/features/assessment/actions";
import { computePrePostComparison } from "@/lib/assessment/engine";
import { formatDateID } from "@/lib/utils";
import { useGameStore } from "@/stores/useGameStore";
import type { AssessmentSummary } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FeedbackBanner } from "@/components/ui/toast-banner";

interface KnowledgeTestRunnerProps {
  type: "pre_test" | "post_test";
  title: string;
  subtitle: string;
  questions: PublicAssessmentQuestion[];
  initialHistory: AssessmentSummary[];
}

export function KnowledgeTestRunner({
  type,
  title,
  subtitle,
  questions,
  initialHistory,
}: KnowledgeTestRunnerProps) {
  const preTest = useGameStore((s) => s.preTest);
  const postTest = useGameStore((s) => s.postTest);
  const saveAssessmentResult = useGameStore((s) => s.saveAssessmentResult);

  const existingResult = type === "pre_test" ? preTest : postTest;
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState(initialHistory);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totalQuestions || answeredCount < totalQuestions || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    const res = await submitKnowledgeAssessmentAction({
      assessmentType: type,
      answers,
    });
    setIsSubmitting(false);

    if (!res.ok || !res.summary) {
      setErrorMsg(res.message ?? "Gagal mengirim jawaban asesmen.");
      return;
    }

    saveAssessmentResult(res.summary);
    setHistory((prev) => [res.summary!, ...prev]);
  };

  const showResult = Boolean(existingResult);
  const comparison = computePrePostComparison(
    preTest?.totalScore ?? null,
    postTest?.totalScore ?? null
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="nq-card-soft space-y-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={type === "pre_test" ? "orange" : "green"}>
            <ClipboardCheck className="h-3.5 w-3.5" />
            {type === "pre_test" ? "Pre-Test Pengetahuan" : "Post-Test Pengetahuan"}
          </Badge>
          <div className="flex gap-2">
            <Link
              href="/assessment/pre-test"
              className="text-xs font-extrabold text-[#55A66F] hover:underline"
            >
              Pre-Test
            </Link>
            <span className="text-xs text-[#8A9C90]">•</span>
            <Link
              href="/assessment/post-test"
              className="text-xs font-extrabold text-[#55A66F] hover:underline"
            >
              Post-Test
            </Link>
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
          {title}
        </h1>
        <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
          {subtitle}
        </p>
      </div>

      {!totalQuestions && (
        <FeedbackBanner variant="info" title="Soal asesmen belum tersedia." />
      )}

      {errorMsg ? <FeedbackBanner variant="error" title={errorMsg} /> : null}

      {showResult && existingResult ? (
        <Card className="animate-pop-in border-[#55A66F]">
          <CardHeader>
            <CardTitle>Ringkasan Hasil {title}</CardTitle>
            <CardDescription>
              Dihitung oleh server dan tersimpan pada riwayat asesmen Anda.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#FFF9ED] border border-[#E9EFE0] p-4 text-center">
                <p className="text-xs font-bold text-[#5A6D60]">Skor {title}</p>
                <p className="mt-1 text-3xl font-black text-[#55A66F]">
                  {existingResult.totalScore}%
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF9ED] border border-[#E9EFE0] p-4 text-center">
                <p className="text-xs font-bold text-[#5A6D60]">Jawaban Benar</p>
                <p className="mt-1 text-3xl font-black text-[#26352B]">
                  {existingResult.correctCount}/{existingResult.totalQuestions}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF9ED] border border-[#E9EFE0] p-4 text-center">
                <p className="text-xs font-bold text-[#5A6D60]">
                  Selisih Pre vs Post
                </p>
                <p className="mt-1 text-3xl font-black text-[#FFA94D]">
                  {comparison.difference !== null
                    ? `${comparison.difference >= 0 ? "+" : ""}${comparison.difference}`
                    : "—"}
                </p>
              </div>
            </div>

            {preTest && postTest && comparison.difference !== null ? (
              <FeedbackBanner
                variant="success"
                title={`Perbandingan Pengetahuan: Pre-Test ${preTest.totalScore}% → Post-Test ${postTest.totalScore}%`}
                description={`Status perubahan: ${comparison.status.toUpperCase()} (${
                  comparison.difference >= 0 ? "+" : ""
                }${comparison.difference} poin) setelah mengikuti sesi edukasi NutriQuest.`}
              />
            ) : null}

            {history.length > 0 ? (
              <div className="space-y-2 rounded-2xl border border-[#E9EFE0] bg-[#FAFBF8] p-4">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#26352B]">
                  <History className="h-4 w-4 text-[#55A66F]" />
                  Riwayat Pengisian Asesmen
                </p>
                {history.slice(0, 5).map((item, idx) => (
                  <div
                    key={`${item.type}-${item.completedAt}-${idx}`}
                    className="flex items-center justify-between text-xs font-bold text-[#5A6D60]"
                  >
                    <span>
                      {item.type === "pre_test" ? "Pre-Test" : "Post-Test"} •{" "}
                      {formatDateID(item.completedAt)}
                    </span>
                    <span className="text-[#26352B]">
                      {item.totalScore}% ({item.correctCount}/{item.totalQuestions})
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Link
                href={type === "pre_test" ? "/game" : "/hasil"}
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                {type === "pre_test" ? "Mulai Bermain di Peta Game" : "Lihat Hasil Akhir"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="text-xs font-semibold text-[#5A6D60]">
              {type === "pre_test" ? "Pre-test" : "Post-test"} hanya dikerjakan satu kali agar nilai awal dan
              akhir dapat dibandingkan. Latihan dapat diulang di peta game.
            </p>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Progress
            value={answeredCount}
            max={totalQuestions}
            label={`Terjawab ${answeredCount} dari ${totalQuestions} soal`}
          />

          {questions.map((question, qIdx) => (
            <Card key={question.id}>
              <CardHeader className="pb-3">
                <Badge variant="neutral" className="w-fit">
                  Soal {qIdx + 1}
                </Badge>
                <CardTitle className="text-base sm:text-lg pt-1">
                  {question.questionText}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {question.options.map((opt) => {
                  const selected = answers[question.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: opt.id,
                        }))
                      }
                      className={`w-full rounded-2xl border-2 p-3.5 text-left text-sm sm:text-base font-bold transition-all cursor-pointer ${
                        selected
                          ? "border-[#55A66F] bg-[#A8D5A2]/25 text-[#1F5330]"
                          : "border-[#DCE6D5] bg-white text-[#26352B] hover:border-[#55A66F]"
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!totalQuestions || answeredCount < totalQuestions || isSubmitting}
              className="w-full sm:w-auto"
            >
              <CheckCircle2 className="h-5 w-5" />
              {isSubmitting
                ? "Menghitung Skor di Server..."
                : `Kirim Jawaban ${title} (${answeredCount}/${totalQuestions})`}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
