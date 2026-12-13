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
    <div className="space-y-6">
      <div className="nq-card-soft space-y-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={type === "pre_test" ? "orange" : "green"}>
            <ClipboardCheck className="h-3.5 w-3.5" />
            {type === "pre_test" ? "Pre-Test Pengetahuan" : "Post-Test Pengetahuan"}
          </Badge>
          <div className="flex gap-2">
            <Link
              href="/assessment/pre-test"
              className="text-xs font-extrabold text-[#2F7A48] hover:underline"
            >
              Pre-Test
            </Link>
            <span className="text-xs text-[#687A6E]">•</span>
            <Link
              href="/assessment/post-test"
              className="text-xs font-extrabold text-[#2F7A48] hover:underline"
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
              <div className="rounded-2xl bg-[#F4F6F3] border border-[#E9EFE0] p-4 text-center">
                <p className="text-xs font-bold text-[#5A6D60]">Skor {title}</p>
                <p className="mt-1 text-3xl font-black text-[#2F7A48]">
                  {existingResult.totalScore}%
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F6F3] border border-[#E9EFE0] p-4 text-center">
                <p className="text-xs font-bold text-[#5A6D60]">Jawaban Benar</p>
                <p className="mt-1 text-3xl font-black text-[#26352B]">
                  {existingResult.correctCount}/{existingResult.totalQuestions}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F6F3] border border-[#E9EFE0] p-4 text-center">
                <p className="text-xs font-bold text-[#5A6D60]">
                  Selisih Pre vs Post
                </p>
                <p className={`mt-1 text-3xl font-black ${comparison.difference !== null && comparison.difference >= 0 ? "text-[#2F7A48]" : "text-[#C2410C]"}`}>
                  {comparison.difference !== null
                    ? `${comparison.difference >= 0 ? "+" : ""}${comparison.difference}`
                    : "—"}
                </p>
              </div>
            </div>

            {preTest && postTest && comparison.difference !== null ? (
              <FeedbackBanner
                variant={comparison.difference >= 0 ? "success" : "info"}
                title={`Perbandingan Pengetahuan: Pre-Test ${preTest.totalScore}% → Post-Test ${postTest.totalScore}%`}
                description={`Status perubahan: ${comparison.status.toUpperCase()} (${
                  comparison.difference >= 0 ? "+" : ""
                }${comparison.difference} poin) setelah mengikuti sesi edukasi NutriQuest.`}
              />
            ) : null}

            {history.length > 0 ? (
              <div className="space-y-2 rounded-2xl border border-[#E9EFE0] bg-[#FAFBF8] p-4">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#26352B]">
                  <History className="h-4 w-4 text-[#2F7A48]" />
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
          <div className="sticky top-20 z-10 rounded-2xl border-2 border-[#E9EFE0] bg-white/95 p-3 shadow-sm backdrop-blur sm:p-4">
            <Progress
              value={answeredCount}
              max={totalQuestions}
              label={`Terjawab ${answeredCount} dari ${totalQuestions} soal`}
            />
          </div>

          {questions.map((question, qIdx) => {
            const answered = Boolean(answers[question.id]);
            return (
              <Card key={question.id} className={answered ? "border-[#A8D5A2]" : undefined}>
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                        answered ? "bg-[#2F7A48] text-white" : "bg-[#F4F6F3] text-[#5A6D60]"
                      }`}
                    >
                      {answered ? <CheckCircle2 className="h-5 w-5" /> : qIdx + 1}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-extrabold uppercase tracking-wide text-[#2F7A48]">
                        Soal {qIdx + 1} dari {totalQuestions}
                      </p>
                      <CardTitle className="text-base leading-snug sm:text-xl">{question.questionText}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {question.options.map((opt, optIdx) => {
                    const selected = answers[question.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: opt.id,
                          }))
                        }
                        className={`flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 text-left text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2F7A48]/40 sm:text-base ${
                          selected
                            ? "border-[#2F7A48] bg-[#EAF3E7] text-[#1F5330]"
                            : "border-[#DCE6D5] bg-white text-[#26352B] hover:border-[#A8D5A2]"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                            selected ? "bg-[#2F7A48] text-white" : "bg-[#F4F6F3] text-[#5A6D60]"
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="min-w-0">{opt.text}</span>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}

          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-[#5A6D60]">
              {answeredCount < totalQuestions
                ? `${totalQuestions - answeredCount} soal belum dijawab.`
                : "Semua soal sudah dijawab. Silakan kirim."}
            </p>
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
                : `Kirim Jawaban (${answeredCount}/${totalQuestions})`}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
