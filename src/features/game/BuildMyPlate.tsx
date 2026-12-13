"use client";

import * as React from "react";
import Link from "next/link";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { ArrowRight, CheckCircle2, Info, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { FoodCategory, FoodItem } from "@/types";
import { FOOD_CATEGORY_META } from "@/lib/utils";
import type { PlateEvaluationRule } from "@/types";
import { submitBuildPlateAction } from "@/features/game/actions";
import { useGameStore } from "@/stores/useGameStore";
import { FoodIllustration } from "@/components/illustrations/NutriIllustrations";
import { LevelHeader, LockedLevelCard } from "@/components/game/LevelHeader";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackBanner } from "@/components/ui/toast-banner";

function DraggableIngredient({
  item,
  onAdd,
  alreadyOnPlate,
}: {
  item: FoodItem;
  onAdd: () => void;
  alreadyOnPlate: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item.id });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`flex items-center justify-between gap-2 rounded-2xl border-2 bg-white p-2.5 touch-none transition-all ${
        isDragging ? "z-30 shadow-xl border-[#55A66F]" : "border-[#E9EFE0]"
      } ${alreadyOnPlate ? "opacity-55" : "hover:border-[#55A66F]"}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <FoodIllustration
          foodKey={item.illustrationKey}
          className="h-10 w-10 shrink-0"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-[#26352B]">
            {item.name}
          </p>
          <p className="text-[11px] font-bold text-[#5A6D60]">
            {FOOD_CATEGORY_META[item.category].label}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={alreadyOnPlate}
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#A8D5A2]/45 text-[#1F5330] hover:bg-[#55A66F] hover:text-white disabled:opacity-40 cursor-pointer"
        aria-label={`Tambah ${item.name} ke piring`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function PlateDropArea({
  plateItems,
  onRemove,
}: {
  plateItems: FoodItem[];
  onRemove: (id: string) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: "healthy-plate" });

  return (
    <div
      ref={setNodeRef}
      className={`relative mx-auto flex min-h-80 w-full max-w-md flex-col items-center justify-center rounded-full border-8 p-6 transition-all ${
        isOver
          ? "border-[#55A66F] bg-[#A8D5A2]/25 scale-[1.02]"
          : "border-[#DCE6D5] bg-white shadow-[0_14px_36px_-10px_rgba(38,53,43,0.14)]"
      }`}
    >
      <div className="pointer-events-none absolute inset-4 rounded-full border-2 border-dashed border-[#A8D5A2]" />

      {plateItems.length === 0 ? (
        <div className="relative z-10 text-center space-y-2 max-w-[220px]">
          <p className="text-3xl">🍽️</p>
          <p className="text-base font-black text-[#26352B]">Piring Masih Kosong</p>
          <p className="text-xs font-semibold text-[#5A6D60]">
            Tarik bahan makanan ke sini atau tekan tombol + di daftar bahan.
          </p>
        </div>
      ) : (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 max-w-xs">
          {plateItems.map((item) => (
            <div
              key={item.id}
              className="animate-pop-in flex items-center gap-1.5 rounded-2xl border-2 border-[#A8D5A2] bg-[#FFF9ED] px-3 py-1.5 shadow-sm"
            >
              <FoodIllustration
                foodKey={item.illustrationKey}
                className="h-8 w-8"
              />
              <span className="text-xs font-extrabold text-[#26352B]">
                {item.name}
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Hapus ${item.name} dari piring`}
                className="ml-0.5 rounded-full p-1 text-[#7A2727] hover:bg-[#F7C8C8]/60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BuildMyPlate({ foods, activeRule }: { foods: FoodItem[]; activeRule: PlateEvaluationRule }) {
  const completeLevel = useGameStore((s) => s.completeLevel);
  const alreadyCompleted = useGameStore(
    (s) =>
      s.levels.find((l) => l.slug === "build-my-plate")?.isCompleted ?? false
  );
  const isUnlocked = useGameStore(
    (s) =>
      s.levels.find((l) => l.slug === "build-my-plate")?.isUnlocked ?? false
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 120, tolerance: 6 },
    })
  );

  const [plateIds, setPlateIds] = React.useState<string[]>([]);
  const [isEvaluating, setIsEvaluating] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [evaluationResult, setEvaluationResult] = React.useState<{
    passed: boolean;
    missingCategories: FoodCategory[];
    score: number;
  } | null>(null);

  const plateItems = foods.filter((f) => plateIds.includes(f.id));
  const presentCategories = Array.from(
    new Set(plateItems.map((i) => i.category))
  );

  const addToPlate = (foodId: string) => {
    setEvaluationResult(null);
    setPlateIds((prev) => (prev.includes(foodId) ? prev : [...prev, foodId]));
  };

  const removeFromPlate = (foodId: string) => {
    setEvaluationResult(null);
    setPlateIds((prev) => prev.filter((id) => id !== foodId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (event.over?.id === "healthy-plate") {
      addToPlate(String(event.active.id));
    }
  };

  const handleEvaluate = async () => {
    setIsEvaluating(true);
    setServerError(null);
    const res = await submitBuildPlateAction({
      foodIds: plateIds,
      alreadyCompletedLocally: alreadyCompleted,
    });
    setIsEvaluating(false);

    if (!res.ok) {
      setServerError(res.message ?? "Gagal mengevaluasi komposisi piring.");
      return;
    }

    setEvaluationResult({
      passed: res.evaluation.passed,
      missingCategories: res.evaluation.missingCategories,
      score: res.evaluation.percentageScore,
    });

    completeLevel(
        "build-my-plate",
        res.evaluation.percentageScore,
        res.pointsAwarded ?? 0, res.evaluation.passed
      );
  };

  const handleReset = () => {
    setPlateIds([]);
    setEvaluationResult(null);
    setServerError(null);
  };

  if (!isUnlocked) {
    return <LockedLevelCard levelNumber={3} title="Build My Plate" />;
  }

  return (
    <div className="space-y-6">
      <LevelHeader
        levelNumber={3}
        title="Build My Plate"
        subtitle="Susun kombinasi makanan seimbang di atas piring balita berdasarkan kriteria edukatif terkonfigurasi."
        score={evaluationResult?.score ?? presentCategories.length * 20}
        progressCurrent={presentCategories.length}
        progressTotal={activeRule.requiredCategories.length}
      />

      {/* Configurable criteria notice */}
      <FeedbackBanner
        variant="info"
        title={activeRule.ruleName}
        description={`${activeRule.referenceNote} Fokus latihan: pastikan piring memuat kelompok ${activeRule.requiredCategories
          .map((c) => FOOD_CATEGORY_META[c].label)
          .join(", ")}.`}
      />

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Plate */}
          <Card className="lg:col-span-6 bg-[#FFFDF7]">
            <CardHeader>
              <CardTitle>Piring Sehat Balita</CardTitle>
              <CardDescription>
                Komposisi saat ini mencakup {presentCategories.length} kelompok
                pangan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <PlateDropArea plateItems={plateItems} onRemove={removeFromPlate} />

              <div className="flex flex-wrap justify-center gap-2">
                {activeRule.requiredCategories.map((cat) => {
                  const has = presentCategories.includes(cat);
                  return (
                    <Badge key={cat} variant={has ? "green" : "neutral"}>
                      {has ? "✓" : "○"} {FOOD_CATEGORY_META[cat].label}
                    </Badge>
                  );
                })}
              </div>

              {evaluationResult ? (
                <FeedbackBanner
                  variant={evaluationResult.passed ? "success" : "warning"}
                  title={
                    evaluationResult.passed
                      ? `Komposisi Piring Seimbang! (Skor ${evaluationResult.score}%)`
                      : `Komposisi Belum Lengkap (Skor ${evaluationResult.score}%)`
                  }
                  description={
                    evaluationResult.passed
                      ? activeRule.feedbackSuccess
                      : `${activeRule.feedbackIncomplete} Kurang: ${evaluationResult.missingCategories
                          .map((c) => FOOD_CATEGORY_META[c].label)
                          .join(", ")}.`
                  }
                />
              ) : null}

              {serverError ? (
                <FeedbackBanner variant="error" title={serverError} />
              ) : null}

              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4" />
                  Revisi / Kosongkan Piring
                </Button>
                <Button
                  variant="primary"
                  disabled={plateItems.length === 0 || isEvaluating}
                  onClick={handleEvaluate}
                >
                  <CheckCircle2 className="h-5 w-5" />
                  {isEvaluating ? "Mengevaluasi..." : "Evaluasi Piring Saya"}
                </Button>
              </div>

              {evaluationResult?.passed ? (
                <div className="flex justify-center pt-1">
                  <Link
                    href="/game/solve-challenge"
                    className={buttonVariants({ variant: "orange", size: "lg" })}
                  >
                    Lanjut ke Level 4: Solve The Challenge
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Ingredients Catalog */}
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Pilih Bahan Makanan</CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <Info className="h-4 w-4 text-[#55A66F]" />
                Tarik ke piring atau ketuk tombol + pada bahan yang diinginkan.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {foods.map((food) => (
                <DraggableIngredient
                  key={food.id}
                  item={food}
                  alreadyOnPlate={plateIds.includes(food.id)}
                  onAdd={() => addToPlate(food.id)}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      </DndContext>
    </div>
  );
}
