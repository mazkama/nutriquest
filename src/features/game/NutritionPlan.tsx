"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Lightbulb,
  Plus,
  Trash2,
  Trophy,
} from "lucide-react";
import { exportMealPlanPdf } from "@/lib/export/mealPlan";
import {
  DAILY_MEAL_TIMES,
  MAIN_MEALS,
  evaluateDailyMenu,
  type DailyMenuEvaluation,
  type MealPart,
} from "@/lib/game/engine";
import type {
  FoodCategory,
  FoodItem,
  MealPlan,
  MealPlanItem,
  MealTime,
  PortionGuideline,
  ToddlerAgeGroup,
} from "@/types";
import { AGE_GROUP_LABELS, FOOD_CATEGORY_META, MEAL_TIME_LABELS, formatDateID } from "@/lib/utils";
import { deleteMealPlanAction, saveMealPlanAction } from "@/features/game/actions";
import { useGameStore } from "@/stores/useGameStore";
import { FoodIllustration } from "@/components/illustrations/NutriIllustrations";
import { LevelHeader, LockedLevelCard } from "@/components/game/LevelHeader";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

type Selection = Record<MealTime, string[]>;

interface FoodGroup {
  key: string;
  title: string;
  hint: string;
  categories: FoodCategory[];
  max: number;
}

/** Main meals are built like a balanced plate; snacks are a fruit and/or a small nourishing bite. */
const MAIN_GROUPS: FoodGroup[] = [
  { key: "pokok", title: "Makanan Pokok", hint: "Pilih 1", categories: ["karbohidrat"], max: 1 },
  { key: "lauk", title: "Lauk", hint: "Pilih 1–2", categories: ["protein_hewani", "protein_nabati"], max: 2 },
  { key: "sayur", title: "Sayur", hint: "Pilih 1–2", categories: ["sayuran"], max: 2 },
  { key: "buah", title: "Buah", hint: "Pilih 1", categories: ["buah_buahan"], max: 1 },
];
const SNACK_GROUPS: FoodGroup[] = [
  { key: "buah", title: "Buah", hint: "Pilih 1", categories: ["buah_buahan"], max: 1 },
  { key: "kudapan", title: "Kudapan", hint: "Opsional, pilih 1", categories: ["protein_nabati", "karbohidrat", "protein_hewani"], max: 1 },
];

const MEAL_EMOJI: Record<MealTime, string> = {
  sarapan: "🌅",
  selingan_pagi: "🍎",
  makan_siang: "☀️",
  selingan_sore: "🍌",
  makan_malam: "🌙",
};

const PART_LABELS: Record<MealPart, string> = { pokok: "Pokok", lauk: "Lauk", sayur: "Sayur", buah: "Buah" };

const DEFAULT_PLAN_NAME = "Menu Harian Balita";

function emptySelection(): Selection {
  return { sarapan: [], selingan_pagi: [], makan_siang: [], selingan_sore: [], makan_malam: [] };
}

function selectionFromPlan(plan: MealPlan): Selection {
  const next = emptySelection();
  for (const item of plan.items) {
    if (!next[item.mealTime].includes(item.foodItemId)) next[item.mealTime].push(item.foodItemId);
  }
  return next;
}

export function NutritionPlan({ foods, guidelines }: { foods: FoodItem[]; guidelines: PortionGuideline[] }) {
  const mealPlans = useGameStore((s) => s.mealPlans);
  const saveMealPlan = useGameStore((s) => s.saveMealPlan);
  const deleteMealPlan = useGameStore((s) => s.deleteMealPlan);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const alreadyCompleted = useGameStore(
    (s) => s.levels.find((l) => l.slug === "nutrition-plan")?.isCompleted ?? false
  );
  const isUnlocked = useGameStore(
    (s) => s.levels.find((l) => l.slug === "nutrition-plan")?.isUnlocked ?? false
  );
  const profile = useGameStore((s) => s.profile);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [planName, setPlanName] = React.useState(DEFAULT_PLAN_NAME);
  const [ageGroup, setAgeGroup] = React.useState<ToddlerAgeGroup>(profile.toddlerAgeGroup ?? "2-3_tahun");
  const [selection, setSelection] = React.useState<Selection>(emptySelection);
  const [step, setStep] = React.useState(0);
  const [result, setResult] = React.useState<{
    plan: MealPlan; menu: DailyMenuEvaluation; pointsAwarded: number; passed: boolean;
  } | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorBanner, setErrorBanner] = React.useState<string | null>(null);
  const topRef = React.useRef<HTMLDivElement>(null);
  const stepsRef = React.useRef<HTMLElement>(null);

  const foodMap = React.useMemo(() => new Map(foods.map((f) => [f.id, f])), [foods]);
  const categoryOf = React.useCallback((id: string) => foodMap.get(id)?.category, [foodMap]);
  const nameOf = React.useCallback((id: string) => foodMap.get(id)?.name, [foodMap]);

  if (!isUnlocked) {
    return <LockedLevelCard levelNumber={5} title="My Nutrition Plan" />;
  }

  const mealTime = DAILY_MEAL_TIMES[step]!;
  const isMain = MAIN_MEALS.has(mealTime);
  const groups = isMain ? MAIN_GROUPS : SNACK_GROUPS;
  const filledCount = DAILY_MEAL_TIMES.filter((mt) => selection[mt].length > 0).length;
  const preview = evaluateDailyMenu(
    DAILY_MEAL_TIMES.flatMap((mt) => selection[mt].map((foodItemId) => ({ mealTime: mt, foodItemId }))),
    categoryOf
  );
  const currentPreview = preview.meals[step]!;
  const totalItems = DAILY_MEAL_TIMES.reduce((sum, mt) => sum + selection[mt].length, 0);
  const activeGuidelines = guidelines.filter((g) => g.ageGroup === ageGroup);

  const scrollToTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const goToStep = (index: number) => {
    setStep(index);
    stepsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleFood = (group: FoodGroup, foodId: string) => {
    setSelection((prev) => {
      const current = prev[mealTime];
      if (current.includes(foodId)) {
        return { ...prev, [mealTime]: current.filter((id) => id !== foodId) };
      }
      const inGroup = current.filter((id) => group.categories.includes(categoryOf(id)!));
      // When the group is full, the oldest pick in it makes room for the new one.
      const kept = inGroup.length >= group.max ? current.filter((id) => id !== inGroup[0]) : current;
      return { ...prev, [mealTime]: [...kept, foodId] };
    });
  };

  const resetBuilder = () => {
    setEditingId(null);
    setPlanName(DEFAULT_PLAN_NAME);
    setSelection(emptySelection());
    setResult(null);
    setErrorBanner(null);
    setStep(0);
    scrollToTop();
  };

  const editPlan = (plan: MealPlan) => {
    setEditingId(plan.id);
    setPlanName(plan.planName);
    setAgeGroup(plan.toddlerAgeGroup);
    setSelection(selectionFromPlan(plan));
    setResult(null);
    setErrorBanner(null);
    setStep(0);
    scrollToTop();
  };

  const handleFinish = async () => {
    if (totalItems === 0 || !planName.trim()) return;
    const items: MealPlanItem[] = DAILY_MEAL_TIMES.flatMap((mt) =>
      selection[mt].map((foodItemId) => ({
        id: `${mt}-${foodItemId}`,
        mealTime: mt,
        foodItemId,
        portionDescription: foodMap.get(foodItemId)?.defaultPortionHint || "1 porsi",
      }))
    );
    setIsSaving(true);
    setErrorBanner(null);
    const res = await saveMealPlanAction({
      id: editingId ?? undefined,
      planName: planName.trim(),
      toddlerAgeGroup: ageGroup,
      items,
      alreadyCompletedLocally: alreadyCompleted,
    });
    setIsSaving(false);
    if (!res.ok) {
      setErrorBanner(res.message ?? "Gagal menyimpan menu.");
      return;
    }
    saveMealPlan(res.plan);
    completeLevel("nutrition-plan", res.score, res.pointsAwarded ?? 0, res.passed);
    setEditingId(res.plan.id);
    setResult({ plan: res.plan, menu: res.menu, pointsAwarded: res.pointsAwarded ?? 0, passed: res.passed });
    scrollToTop();
  };

  const handleDeletePlan = async (plan: MealPlan) => {
    if (!window.confirm(`Hapus menu "${plan.planName}"?`)) return;
    const res = await deleteMealPlanAction({ planId: plan.id });
    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    deleteMealPlan(plan.id);
    if (editingId === plan.id) resetBuilder();
  };

  const exportPdf = (plan: MealPlan) => exportMealPlanPdf(plan, profile.fullName, nameOf);

  const describeMeal = (mt: MealTime, ids = selection[mt]) =>
    ids.length ? ids.map((id) => nameOf(id) ?? "Makanan").join(" + ") : "Belum ada pilihan";

  return (
    <div ref={topRef} className="scroll-mt-24 space-y-6">
      <LevelHeader
        levelNumber={5}
        title="My Nutrition Plan"
        subtitle="Padukan makanan pokok, lauk, sayur, dan buah untuk lima waktu makan balita. Skor muncul setelah menu selesai."
        progressCurrent={filledCount}
        progressTotal={DAILY_MEAL_TIMES.length}
        progressLabel="Waktu makan terisi"
      />

      {errorBanner ? <FeedbackBanner variant="error" title={errorBanner} /> : null}

      {result ? (
        <ScoreCard
          result={result}
          describe={(mt) => describeMeal(mt, selectionFromPlan(result.plan)[mt])}
          onExport={() => exportPdf(result.plan)}
          onEdit={() => editPlan(result.plan)}
          onNew={resetBuilder}
        />
      ) : (
        <>
          {/* Plan details */}
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6">
              <div className="space-y-1.5">
                <label htmlFor="plan-name" className="block text-sm font-bold">Nama Menu</label>
                <Input id="plan-name" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="Mis. Menu Senin Ceria" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="plan-age" className="block text-sm font-bold">Usia Balita</label>
                <Select id="plan-age" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as ToddlerAgeGroup)}>
                  <option value="1-2_tahun">Balita 1–2 Tahun</option>
                  <option value="2-3_tahun">Balita 2–3 Tahun</option>
                  <option value="3-5_tahun">Balita 3–5 Tahun</option>
                </Select>
              </div>
              {activeGuidelines.length > 0 ? (
                <details className="rounded-2xl border border-[#DCE6D5] bg-[#F4F6F3] p-3 text-xs font-semibold text-[#5A6D60] sm:col-span-2">
                  <summary className="cursor-pointer font-extrabold text-[#26352B]">
                    Lihat acuan porsi {AGE_GROUP_LABELS[ageGroup]}
                  </summary>
                  <ul className="mt-2 space-y-1">
                    {activeGuidelines.map((g) => (
                      <li key={`${g.ageGroup}-${g.category}`}>
                        • {FOOD_CATEGORY_META[g.category].label}: {g.recommendedPortionText}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </CardContent>
          </Card>

          {/* Meal steps */}
          <nav ref={stepsRef} aria-label="Waktu makan" className="scroll-mt-24 grid grid-cols-5 gap-1.5 sm:gap-3">
            {DAILY_MEAL_TIMES.map((mt, index) => {
              const active = index === step;
              const filled = selection[mt].length > 0;
              return (
                <button
                  key={mt}
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-current={active ? "step" : undefined}
                  className={`relative flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1 py-2 text-center text-[11px] font-extrabold leading-tight transition-colors sm:text-sm ${
                    active
                      ? "border-[#2F7A48] bg-[#2F7A48] text-white"
                      : filled
                        ? "border-[#A8D5A2] bg-white text-[#1F5330] hover:bg-[#EAF3E7]"
                        : "border-[#E9EFE0] bg-white text-[#5A6D60] hover:bg-[#F4F6F3]"
                  }`}
                >
                  <span aria-hidden="true" className="text-lg sm:text-xl">{MEAL_EMOJI[mt]}</span>
                  {MEAL_TIME_LABELS[mt]}
                  {filled && !active ? (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2F7A48] text-white">
                      <Check className="h-3 w-3" aria-label="sudah diisi" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <span aria-hidden="true">{MEAL_EMOJI[mealTime]}</span>
                {MEAL_TIME_LABELS[mealTime]}
              </CardTitle>
              <CardDescription>
                {isMain
                  ? "Ketuk untuk memadukan makanan pokok dengan lauk, sayur, dan buah."
                  : "Selingan cukup buah atau kudapan kecil yang bergizi."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {groups.map((group) => {
                const options = foods
                  .filter((f) => group.categories.includes(f.category))
                  .sort((a, b) => group.categories.indexOf(a.category) - group.categories.indexOf(b.category));
                if (options.length === 0) return null;
                const picked = selection[mealTime].filter((id) => group.categories.includes(categoryOf(id)!)).length;
                return (
                  <fieldset key={group.key} className="space-y-2.5">
                    <legend className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-black text-[#26352B] sm:text-base">{group.title}</span>
                      <span className={`text-xs font-bold ${picked ? "text-[#2F7A48]" : "text-[#687A6E]"}`}>
                        {picked ? `${picked} dipilih` : group.hint}
                      </span>
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {options.map((food) => {
                        const selected = selection[mealTime].includes(food.id);
                        return (
                          <button
                            key={food.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleFood(group, food.id)}
                            className={`relative flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl border-2 p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2F7A48]/40 ${
                              selected
                                ? "border-[#2F7A48] bg-[#EAF3E7]"
                                : "border-[#E9EFE0] bg-white hover:border-[#A8D5A2]"
                            }`}
                          >
                            <FoodIllustration foodKey={food.illustrationKey} className="h-10 w-10 shrink-0" />
                            <span className="min-w-0 text-sm font-bold leading-tight text-[#26352B]">{food.name}</span>
                            {selected ? (
                              <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#2F7A48] text-white">
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}

              {/* What the mother has put together for this meal */}
              <div className="space-y-2 rounded-2xl border-2 border-dashed border-[#A8D5A2] bg-[#F4F6F3] p-3.5">
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#2F7A48]">Menu {MEAL_TIME_LABELS[mealTime]}</p>
                <p className="font-black text-[#26352B]">{describeMeal(mealTime)}</p>
                {isMain ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(PART_LABELS) as MealPart[]).map((part) => (
                      <Badge key={part} variant={currentPreview.parts[part] ? "green" : "neutral"}>
                        {currentPreview.parts[part] ? <Check className="h-3 w-3" /> : null}
                        {PART_LABELS[part]}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button variant="outline" disabled={step === 0} onClick={() => goToStep(step - 1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Sebelumnya
                </Button>
                {step < DAILY_MEAL_TIMES.length - 1 ? (
                  <Button variant="primary" onClick={() => goToStep(step + 1)}>
                    Lanjut: {MEAL_TIME_LABELS[DAILY_MEAL_TIMES[step + 1]!]}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button variant="primary" disabled={totalItems === 0 || !planName.trim() || isSaving} onClick={handleFinish}>
                    <Trophy className="h-4 w-4" />
                    {isSaving ? "Menyimpan..." : "Selesai & Lihat Skor"}
                  </Button>
                )}
              </div>
              {step === DAILY_MEAL_TIMES.length - 1 && filledCount < DAILY_MEAL_TIMES.length ? (
                <p className="text-right text-xs font-semibold text-[#687A6E]">
                  {DAILY_MEAL_TIMES.length - filledCount} waktu makan masih kosong. Boleh tetap dilanjutkan, tapi skornya berkurang.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </>
      )}

      {/* Saved plans */}
      <Card>
        <CardHeader>
          <CardTitle>Menu Tersimpan ({mealPlans.length})</CardTitle>
          <CardDescription>Buka lagi untuk mengubah, atau unduh PDF untuk dibawa pulang.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {mealPlans.length === 0 ? (
            <p className="text-sm font-semibold text-[#5A6D60]">Belum ada menu tersimpan.</p>
          ) : (
            mealPlans.map((plan) => {
              const score = evaluateDailyMenu(plan.items, categoryOf).totalScore;
              return (
                <div key={plan.id} className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#E9EFE0] bg-white p-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-black text-[#26352B]">{plan.planName}</h3>
                      <Badge variant={score >= 60 ? "green" : "orange"}>Skor {score}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-[#5A6D60]">
                      {AGE_GROUP_LABELS[plan.toddlerAgeGroup]} • {plan.items.length} makanan • Diperbarui {formatDateID(plan.updatedAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => editPlan(plan)}>
                      <Edit3 className="h-4 w-4" />
                      Ubah
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => exportPdf(plan)}>
                      <Download className="h-4 w-4" />
                      PDF
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeletePlan(plan)} className="text-[#B93838]">
                      <Trash2 className="h-4 w-4" />
                      Hapus
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ScoreCard({
  result,
  describe,
  onExport,
  onEdit,
  onNew,
}: {
  result: { plan: MealPlan; menu: DailyMenuEvaluation; pointsAwarded: number; passed: boolean };
  describe: (mt: MealTime) => string;
  onExport: () => void;
  onEdit: () => void;
  onNew: () => void;
}) {
  const { menu, passed, pointsAwarded, plan } = result;
  return (
    <Card className={passed ? "border-[#A8D5A2]" : "border-[#FFA94D]"}>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <div
            className={`flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-8 ${
              passed ? "border-[#2F7A48] text-[#1F5330]" : "border-[#FFA94D] text-[#C2410C]"
            }`}
          >
            <span className="text-4xl font-black leading-none">{menu.totalScore}</span>
            <span className="text-xs font-extrabold">dari 100</span>
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-[#26352B] sm:text-2xl">
              {passed ? "Menu seimbang, misi selesai!" : "Menu tersimpan, yuk dilengkapi lagi"}
            </h2>
            <p className="text-sm font-semibold text-[#5A6D60]">
              “{plan.planName}” untuk {AGE_GROUP_LABELS[plan.toddlerAgeGroup]}.{" "}
              {passed
                ? pointsAwarded > 0 ? `Anda mendapat +${pointsAwarded} poin.` : "Skor terbaik tersimpan."
                : "Butuh minimal 60 untuk menyelesaikan misi."}
            </p>
          </div>
        </div>

        <ul className="space-y-2">
          {menu.meals.map((meal) => {
            const full = meal.score === meal.maxScore;
            return (
              <li key={meal.mealTime} className="flex items-start gap-3 rounded-2xl border-2 border-[#E9EFE0] bg-[#F4F6F3]/70 p-3">
                <span aria-hidden="true" className="text-xl">{MEAL_EMOJI[meal.mealTime]}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#26352B]">{MEAL_TIME_LABELS[meal.mealTime]}</p>
                  <p className="text-sm font-semibold text-[#26352B]">{describe(meal.mealTime)}</p>
                  <p className={`text-xs font-bold ${full ? "text-[#2F7A48]" : "text-[#C2410C]"}`}>{meal.feedback}</p>
                </div>
                <Badge variant={full ? "green" : meal.score > 0 ? "orange" : "neutral"} className="shrink-0">
                  {meal.score}/{meal.maxScore}
                </Badge>
              </li>
            );
          })}
        </ul>

        {menu.tips.length > 0 ? (
          <div className="space-y-1.5 rounded-2xl border border-[#FFD166] bg-[#FFD166]/20 p-3.5">
            {menu.tips.map((tip) => (
              <p key={tip} className="flex gap-2 text-sm font-semibold text-[#6E4B00]">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                {tip}
              </p>
            ))}
          </div>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button variant="primary" onClick={onExport}>
            <Download className="h-4 w-4" />
            Unduh PDF
          </Button>
          <Button variant="outline" onClick={onEdit}>
            <Edit3 className="h-4 w-4" />
            Ubah Menu Ini
          </Button>
          <Button variant="outline" onClick={onNew}>
            <Plus className="h-4 w-4" />
            Buat Menu Baru
          </Button>
          {passed ? (
            <Link href="/dashboard" className={buttonVariants({ variant: "secondary" })}>
              <CheckCircle2 className="h-4 w-4" />
              Lihat Pencapaian
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
