"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Download,
  Edit3,
  Plus,
  Save,
  Trash2,
  Trophy,
} from "lucide-react";
import { exportMealPlanPdf } from "@/lib/export/mealPlan";
import type { MealPlan, MealPlanItem, MealTime, ToddlerAgeGroup } from "@/types";
import {
  AGE_GROUP_LABELS,
  FOOD_CATEGORY_META,
  MEAL_TIME_LABELS,
  formatDateID,
} from "@/lib/utils";
import type { FoodItem, PortionGuideline } from "@/types";
import {
  deleteMealPlanAction,
  saveMealPlanAction,
} from "@/features/game/actions";
import { useGameStore } from "@/stores/useGameStore";
import { FoodIllustration } from "@/components/illustrations/NutriIllustrations";
import { LevelHeader, LockedLevelCard } from "@/components/game/LevelHeader";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

const MEAL_TIMES: MealTime[] = [
  "sarapan",
  "selingan_pagi",
  "makan_siang",
  "selingan_sore",
  "makan_malam",
];

export function NutritionPlan({ foods, guidelines }: { foods: FoodItem[]; guidelines: PortionGuideline[] }) {
  const mealPlans = useGameStore((s) => s.mealPlans);
  const saveMealPlan = useGameStore((s) => s.saveMealPlan);
  const deleteMealPlan = useGameStore((s) => s.deleteMealPlan);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const alreadyCompleted = useGameStore(
    (s) =>
      s.levels.find((l) => l.slug === "nutrition-plan")?.isCompleted ?? false
  );
  const isUnlocked = useGameStore(
    (s) =>
      s.levels.find((l) => l.slug === "nutrition-plan")?.isUnlocked ?? false
  );
  const profile = useGameStore((s) => s.profile);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [planName, setPlanName] = React.useState("Rencana Menu Harian Balita");
  const [ageGroup, setAgeGroup] = React.useState<ToddlerAgeGroup>(
    profile.toddlerAgeGroup ?? "2-3_tahun"
  );
  const [selectedMealTime, setSelectedMealTime] =
    React.useState<MealTime>("sarapan");
  const [selectedFoodId, setSelectedFoodId] = React.useState<string>(
    foods[0]!.id
  );
  const [portionText, setPortionText] = React.useState(
    foods[0]!.defaultPortionHint
  );
  const [draftItems, setDraftItems] = React.useState<MealPlanItem[]>([]);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorBanner, setErrorBanner] = React.useState<string | null>(null);
  const [savedBanner, setSavedBanner] = React.useState<string | null>(null);

  const foodMap = React.useMemo(
    () => new Map(foods.map((f) => [f.id, f])),
    [foods]
  );

  const activeGuidelines = guidelines.filter(
    (g) => g.ageGroup === ageGroup
  );

  const handleFoodChange = (foodId: string) => {
    setSelectedFoodId(foodId);
    const found = foodMap.get(foodId);
    if (found) setPortionText(found.defaultPortionHint);
  };

  const handleAddItem = () => {
    if (!selectedFoodId || !portionText.trim()) return;
    setDraftItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mealTime: selectedMealTime,
        foodItemId: selectedFoodId,
        portionDescription: portionText.trim(),
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    setDraftItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSavePlan = async () => {
    if (!planName.trim() || draftItems.length === 0) return;
    setIsSaving(true);
    setErrorBanner(null);
    const res = await saveMealPlanAction({
      id: editingId ?? undefined,
      planName: planName.trim(),
      toddlerAgeGroup: ageGroup,
      items: draftItems,
      alreadyCompletedLocally: alreadyCompleted,
    });
    setIsSaving(false);

    if (!res.ok) {
      setErrorBanner(res.message ?? "Gagal menyimpan rencana menu.");
      return;
    }

    saveMealPlan(res.plan);
    completeLevel("nutrition-plan", res.score, res.pointsAwarded ?? 0, res.passed);
    setSavedBanner(
      res.passed
        ? `Rencana menu "${res.plan.planName}" berhasil disimpan. Misi selesai!`
        : `Rencana menu "${res.plan.planName}" tersimpan. Lengkapi ${Math.max(1, Math.ceil(res.passingScore / 20))} waktu makan untuk menyelesaikan misi.`
    );
    setEditingId(null);
  };

  const handleDeletePlan = async (planId: string) => {
    const result = await deleteMealPlanAction({ planId });
    if (!result.ok) {
      setErrorBanner(result.message);
      return;
    }
    deleteMealPlan(planId);
    if (editingId === planId) {
      setEditingId(null);
      setDraftItems([]);
    }
  };

  const handleEditExisting = (plan: MealPlan) => {
    setEditingId(plan.id);
    setPlanName(plan.planName);
    setAgeGroup(plan.toddlerAgeGroup);
    setDraftItems(plan.items);
    setSavedBanner(null);
  };

  const handleExportPdf = (plan: MealPlan) =>
    exportMealPlanPdf(plan, profile.fullName, (id) => foodMap.get(id)?.name);

  if (!isUnlocked) {
    return <LockedLevelCard levelNumber={5} title="My Nutrition Plan" />;
  }

  const mealTimesFilled = new Set(draftItems.map((i) => i.mealTime)).size;

  return (
    <div className="space-y-6">
      <LevelHeader
        levelNumber={5}
        title="My Nutrition Plan"
        subtitle="Susun rencana menu harian 5 waktu makan balita, simpan, ubah, dan ekspor ke PDF."
        score={mealTimesFilled * 20}
        progressCurrent={mealTimesFilled}
        progressTotal={MEAL_TIMES.length}
      />

      {errorBanner ? (
        <FeedbackBanner variant="error" title={errorBanner} />
      ) : null}

      {savedBanner ? (
        <FeedbackBanner variant="success" title={savedBanner}>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <Trophy className="h-4 w-4" />
              Lihat Pencapaian di Dashboard
            </Link>
          </div>
        </FeedbackBanner>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Builder Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Rencana Menu" : "Buat Rencana Menu Baru"}
            </CardTitle>
            <CardDescription>
              Pilih kelompok usia balita dan tambahkan bahan pangan ke tiap
              waktu makan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold">Nama Rencana Menu</label>
              <Input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="Mis. Menu Senin Ceria"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold">
                Kelompok Usia Balita
              </label>
              <Select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value as ToddlerAgeGroup)}
              >
                <option value="1-2_tahun">Balita 1–2 Tahun</option>
                <option value="2-3_tahun">Balita 2–3 Tahun</option>
                <option value="3-5_tahun">Balita 3–5 Tahun</option>
              </Select>
            </div>

            {activeGuidelines.length > 0 ? (
              <div className="rounded-2xl border border-[#DCE6D5] bg-[#FFF9ED] p-3 text-xs font-semibold text-[#5A6D60] space-y-1">
                <p className="font-extrabold text-[#26352B]">
                  Acuan Porsi Terkonfigurasi ({AGE_GROUP_LABELS[ageGroup]}):
                </p>
                {activeGuidelines.map((g, i) => (
                  <p key={i}>
                    • {FOOD_CATEGORY_META[g.category].label}:{" "}
                    {g.recommendedPortionText}
                  </p>
                ))}
              </div>
            ) : null}

            <hr className="border-[#E9EFE0]" />

            <div className="space-y-1.5">
              <label className="block text-sm font-bold">Waktu Makan</label>
              <Select
                value={selectedMealTime}
                onChange={(e) =>
                  setSelectedMealTime(e.target.value as MealTime)
                }
              >
                {MEAL_TIMES.map((mt) => (
                  <option key={mt} value={mt}>
                    {MEAL_TIME_LABELS[mt]}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold">
                Bahan Makanan Tersedia
              </label>
              <Select
                value={selectedFoodId}
                onChange={(e) => handleFoodChange(e.target.value)}
              >
                {foods.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} ({FOOD_CATEGORY_META[food.category].label})
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold">Catatan Porsi</label>
              <Input
                value={portionText}
                onChange={(e) => setPortionText(e.target.value)}
                placeholder="Mis. 4 sendok makan"
              />
            </div>

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleAddItem}
            >
              <Plus className="h-4 w-4" />
              Tambahkan ke {MEAL_TIME_LABELS[selectedMealTime]}
            </Button>
          </CardContent>
        </Card>

        {/* Daily Meal Summary */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CalendarCheck className="h-5 w-5 text-[#55A66F]" />
                  Ringkasan Menu Harian ({AGE_GROUP_LABELS[ageGroup]})
                </CardTitle>
                <CardDescription>
                  Total {draftItems.length} item makanan dalam 5 jadwal makan.
                </CardDescription>
              </div>
              <Button
                variant="primary"
                disabled={draftItems.length === 0 || !planName.trim() || isSaving}
                onClick={handleSavePlan}
              >
                <Save className="h-4 w-4" />
                {isSaving
                  ? "Menyimpan..."
                  : editingId
                  ? "Simpan Perubahan"
                  : "Simpan Rencana Menu"}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {MEAL_TIMES.map((mt) => {
              const items = draftItems.filter((i) => i.mealTime === mt);
              return (
                <div
                  key={mt}
                  className="rounded-2xl border-2 border-[#E9EFE0] bg-[#FFF9ED]/70 p-3.5"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-extrabold text-[#26352B]">
                      {MEAL_TIME_LABELS[mt]}
                    </span>
                    <Badge variant={items.length > 0 ? "green" : "neutral"}>
                      {items.length} menu
                    </Badge>
                  </div>

                  {items.length === 0 ? (
                    <p className="text-xs font-semibold text-[#8A9C90]">
                      Belum ada bahan ditambahkan untuk waktu makan ini.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((item) => {
                        const food = foodMap.get(item.foodItemId);
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl bg-white p-2.5 border border-[#E9EFE0]"
                          >
                            <div className="flex items-center gap-2.5">
                              <FoodIllustration
                                foodKey={food?.illustrationKey ?? "nasi"}
                                className="h-9 w-9 shrink-0"
                              />
                              <div>
                                <p className="text-sm font-extrabold text-[#26352B]">
                                  {food?.name ?? "Bahan Makanan"}
                                </p>
                                <p className="text-xs font-semibold text-[#5A6D60]">
                                  {item.portionDescription}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              aria-label="Hapus item menu"
                              className="rounded-lg p-1.5 text-[#7A2727] hover:bg-[#F7C8C8]/50 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Saved Meal Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Rencana Menu Tersimpan ({mealPlans.length})</CardTitle>
          <CardDescription>
            Anda dapat mengedit kembali rencana menu atau mengekspornya ke PDF.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {mealPlans.length === 0 ? (
            <p className="text-sm font-semibold text-[#5A6D60]">
              Belum ada rencana menu tersimpan.
            </p>
          ) : (
            mealPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#E9EFE0] bg-[#FFFDF7] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-black text-[#26352B]">
                      {plan.planName}
                    </h4>
                    <Badge variant="orange">
                      {AGE_GROUP_LABELS[plan.toddlerAgeGroup]}
                    </Badge>
                  </div>
                  <p className="text-xs font-semibold text-[#5A6D60]">
                    {plan.items.length} item makanan • Diperbarui{" "}
                    {formatDateID(plan.updatedAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditExisting(plan)}
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleExportPdf(plan)}
                  >
                    <Download className="h-4 w-4" />
                    Ekspor PDF
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeletePlan(plan.id)}
                    className="text-[#B93838]"
                  >
                    <Trash2 className="h-4 w-4" />
                    Hapus
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
