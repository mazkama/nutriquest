"use client";

import Link from "next/link";
import { Download, Lock, Sparkles, Trophy } from "lucide-react";
import { useGameStore } from "@/stores/useGameStore";
import { exportMealPlanPdf } from "@/lib/export/mealPlan";
import { AGE_GROUP_LABELS, MEAL_TIME_LABELS } from "@/lib/utils";
import { BadgeIllustration } from "@/components/illustrations/NutriIllustrations";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FeedbackBanner } from "@/components/ui/toast-banner";

const MEAL_ORDER = Object.keys(MEAL_TIME_LABELS);

export default function ResultPage() {
  const profile = useGameStore((s) => s.profile);
  const levels = useGameStore((s) => s.levels);
  const badges = useGameStore((s) => s.badges);
  const preTest = useGameStore((s) => s.preTest);
  const postTest = useGameStore((s) => s.postTest);
  const mealPlans = useGameStore((s) => s.mealPlans);

  const completed = levels.filter((level) => level.isCompleted).length;

  if (!postTest) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Lock className="h-5 w-5 text-[#FFA94D]" />Hasil Akhir Belum Tersedia</CardTitle>
          <CardDescription>Hasil akhir muncul setelah seluruh tahapan selesai.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <ol className="list-decimal space-y-1 pl-5 text-sm font-bold text-[#5A6D60]">
            <li className={preTest ? "text-[#55A66F]" : ""}>Pre-test {preTest ? "✓" : ""}</li>
            <li className={completed === levels.length ? "text-[#55A66F]" : ""}>Lima level petualangan ({completed}/{levels.length})</li>
            <li>Post-test</li>
          </ol>
          <Link href="/dashboard" className={buttonVariants({ variant: "primary" })}>Kembali ke Beranda</Link>
        </CardContent>
      </Card>
    );
  }

  const difference = preTest ? postTest.totalScore - preTest.totalScore : null;
  const plan = mealPlans[0];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="nq-card-soft space-y-3 p-5 sm:p-7">
        <Badge variant="yellow"><Trophy className="h-3.5 w-3.5" />Petualangan Selesai</Badge>
        <h1 className="text-2xl font-black text-[#26352B] sm:text-3xl">Hebat, {profile.fullName}!</h1>
        <p className="font-semibold text-[#5A6D60]">
          Ini ringkasan perjalanan Ibu di NutriQuest. Simpan rencana menu sebagai panduan di rumah.
        </p>
        <Progress value={completed} max={levels.length} label={`${completed} dari ${levels.length} level selesai`} />
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardDescription className="font-bold">Total Koin Nutri</CardDescription></CardHeader>
          <CardContent className="flex items-center gap-2 text-3xl font-black text-[#26352B]">
            <Sparkles className="h-6 w-6 text-[#C28200]" />{profile.totalPoints}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription className="font-bold">Pre-Test → Post-Test</CardDescription></CardHeader>
          <CardContent className="text-3xl font-black text-[#26352B]">
            {preTest ? `${preTest.totalScore}%` : "—"} → <span className="text-[#55A66F]">{postTest.totalScore}%</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription className="font-bold">Selisih Nilai</CardDescription></CardHeader>
          <CardContent className="text-3xl font-black text-[#FFA94D]">
            {difference === null ? "—" : `${difference >= 0 ? "+" : ""}${difference} poin`}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader><CardTitle>Lencana</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {badges.map((badge) => (
            <div key={badge.code} className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${badge.earned ? "border-[#FFD166] bg-[#FFF9ED]" : "border-[#E9EFE0] opacity-60"}`}>
              <BadgeIllustration code={badge.code} earned={badge.earned} className="h-12 w-12" />
              <div>
                <p className="text-sm font-extrabold text-[#26352B]">{badge.name}</p>
                <p className="text-xs font-semibold text-[#5A6D60]">{badge.earned ? "Diperoleh" : "Belum diperoleh"}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rencana Menu Harian</CardTitle>
          <CardDescription>{plan ? `${plan.planName} • ${AGE_GROUP_LABELS[plan.toddlerAgeGroup]}` : "Belum ada menu tersimpan."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {plan ? (
            <>
              <ul className="space-y-1 text-sm font-semibold text-[#26352B]">
                {[...plan.items].sort((a, b) => MEAL_ORDER.indexOf(a.mealTime) - MEAL_ORDER.indexOf(b.mealTime)).map((item) => (
                  <li key={item.id}>
                    <span className="font-extrabold">{MEAL_TIME_LABELS[item.mealTime]}:</span> {item.foodName ?? item.foodItemId} ({item.portionDescription})
                  </li>
                ))}
              </ul>
              <Button variant="primary" onClick={() => exportMealPlanPdf(plan, profile.fullName, () => undefined)}>
                <Download className="h-4 w-4" />Unduh Menu (PDF)
              </Button>
            </>
          ) : (
            <Link href="/game/nutrition-plan" className={buttonVariants({ variant: "primary" })}>Susun Menu Harian</Link>
          )}
        </CardContent>
      </Card>

      <FeedbackBanner
        variant="info"
        title="Ingat"
        description="NutriQuest adalah media edukasi. Jika anak memiliki masalah gizi atau kondisi khusus, konsultasikan dengan bidan, petugas gizi, atau tenaga kesehatan."
      />
    </div>
  );
}
