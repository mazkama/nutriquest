"use client";

import Link from "next/link";
import { Download, Sparkles, Trophy } from "lucide-react";
import { useGameStore } from "@/stores/useGameStore";
import { exportMealPlanPdf } from "@/lib/export/mealPlan";
import { AGE_GROUP_LABELS, MEAL_TIME_LABELS } from "@/lib/utils";
import { BadgeIllustration } from "@/components/illustrations/NutriIllustrations";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import { LockedPanel } from "@/components/ui/locked-panel";
import type { MealTime } from "@/types";

const MEAL_ORDER = Object.keys(MEAL_TIME_LABELS) as MealTime[];

export default function ResultPage() {
  const profile = useGameStore((s) => s.profile);
  const levels = useGameStore((s) => s.levels);
  const badges = useGameStore((s) => s.badges);
  const preTest = useGameStore((s) => s.preTest);
  const postTest = useGameStore((s) => s.postTest);
  const mealPlans = useGameStore((s) => s.mealPlans);

  const completed = levels.filter((level) => level.isCompleted).length;

  if (!postTest) {
    const levelsDone = levels.length > 0 && completed === levels.length;
    return (
      <LockedPanel
        title="Hasil Akhir Belum Tersedia"
        description="Ringkasan nilai, lencana, dan menu harian muncul setelah seluruh tahapan selesai."
        steps={[
          { label: "Pre-test", detail: "ukur pemahaman awal", done: Boolean(preTest) },
          { label: "Rangkaian game", detail: `${completed} dari ${levels.length} misi selesai di putaran pertama`, done: levelsDone },
          { label: "Post-test", detail: "ukur pemahaman akhir", done: false },
        ]}
        action={!preTest
          ? { href: "/assessment/pre-test", label: "Kerjakan Pre-Test" }
          : levelsDone
            ? { href: "/assessment/post-test", label: "Cek Syarat Post-Test" }
            : { href: "/game", label: "Lanjutkan Peta Game" }}
      />
    );
  }

  const difference = preTest ? postTest.totalScore - preTest.totalScore : null;
  const plan = mealPlans[0];

  return (
    <div className="space-y-6">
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
            {preTest ? `${preTest.totalScore}%` : "—"} → <span className={difference !== null && difference < 0 ? "text-[#C2410C]" : "text-[#2F7A48]"}>{postTest.totalScore}%</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription className="font-bold">Selisih Nilai</CardDescription></CardHeader>
          <CardContent className={`text-3xl font-black ${difference !== null && difference >= 0 ? "text-[#2F7A48]" : "text-[#C2410C]"}`}>
            {difference === null ? "—" : `${difference >= 0 ? "+" : ""}${difference} poin`}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader><CardTitle>Lencana</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {badges.map((badge) => (
            <div key={badge.code} className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${badge.earned ? "border-[#FFD166] bg-[#F4F6F3]" : "border-[#E9EFE0] opacity-60"}`}>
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
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {MEAL_ORDER.map((mealTime) => {
                  const items = plan.items.filter((item) => item.mealTime === mealTime);
                  return (
                    <div key={mealTime} className="rounded-2xl border-2 border-[#E9EFE0] bg-[#F4F6F3]/70 p-3.5">
                      <p className="text-xs font-extrabold uppercase tracking-wide text-[#2F7A48]">{MEAL_TIME_LABELS[mealTime]}</p>
                      {items.length ? (
                        <ul className="mt-1.5 space-y-1">
                          {items.map((item) => (
                            <li key={item.id} className="text-sm font-bold text-[#26352B]">
                              {item.foodName ?? item.foodItemId}
                              <span className="block text-xs font-semibold text-[#5A6D60]">{item.portionDescription}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1.5 text-sm font-semibold text-[#687A6E]">Belum diisi</p>
                      )}
                    </div>
                  );
                })}
              </div>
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
