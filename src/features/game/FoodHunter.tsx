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
import { ArrowRight, CheckCircle2, RotateCcw, X } from "lucide-react";
import type { FoodCategory, FoodItem } from "@/types";
import { FOOD_CATEGORY_META } from "@/lib/utils";
import { submitFoodHunterAction } from "@/features/game/actions";
import { useGameStore } from "@/stores/useGameStore";
import { FoodIllustration } from "@/components/illustrations/NutriIllustrations";
import { LevelHeader, LockedLevelCard } from "@/components/game/LevelHeader";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackBanner } from "@/components/ui/toast-banner";

const CATEGORIES: FoodCategory[] = [
  "karbohidrat",
  "protein_hewani",
  "protein_nabati",
  "sayuran",
  "buah_buahan",
];

function DraggableFoodCard({
  item,
  isSelected,
  onSelect,
}: {
  item: FoodItem;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: item.id,
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`flex flex-col items-center gap-2 rounded-2xl border-2 bg-white p-3 text-center transition-all touch-none cursor-grab active:cursor-grabbing ${
        isDragging ? "z-30 scale-105 shadow-xl border-[#55A66F]" : ""
      } ${
        isSelected
          ? "border-[#FFA94D] bg-[#F4F6F3] ring-3 ring-[#FFA94D]/40"
          : "border-[#DCE6D5] hover:border-[#55A66F]"
      }`}
    >
      <FoodIllustration foodKey={item.illustrationKey} className="h-12 w-12" />
      <span className="text-xs sm:text-sm font-extrabold text-[#26352B]">
        {item.name}
      </span>
    </div>
  );
}

function CategoryDropZone({
  category,
  items,
  checked,
  selectedFoodId,
  onTapPlace,
  onRemoveItem,
}: {
  category: FoodCategory;
  items: FoodItem[];
  checked: boolean;
  selectedFoodId: string | null;
  onTapPlace: (cat: FoodCategory) => void;
  onRemoveItem: (foodId: string) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: category });
  const meta = FOOD_CATEGORY_META[category];

  return (
    <div
      ref={setNodeRef}
      onClick={() => {
        if (selectedFoodId && !checked) onTapPlace(category);
      }}
      className={`flex min-h-40 flex-col rounded-3xl border-2 p-4 transition-all ${
        meta.borderClass
      } ${isOver ? "bg-[#A8D5A2]/30 scale-[1.01]" : "bg-white"} ${
        selectedFoodId && !checked
          ? "cursor-pointer ring-2 ring-[#FFA94D]/45"
          : ""
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-xs font-black ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
        <span className="text-xs font-bold text-[#5A6D60]">
          {items.length} item
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-[#E9EFE0] p-3 text-center text-xs font-bold text-[#687A6E]">
          {selectedFoodId
            ? `Ketuk di sini untuk memasukkan ke ${meta.label}`
            : "Tarik bahan makanan ke kotak ini"}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => {
            const isCorrect = item.category === category;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold ${
                  checked
                    ? isCorrect
                      ? "border-[#55A66F] bg-[#A8D5A2]/30 text-[#1F5330]"
                      : "border-[#E05252] bg-[#F7C8C8]/45 text-[#7A2727]"
                    : "border-[#E9EFE0] bg-[#F4F6F3] text-[#26352B]"
                }`}
              >
                <FoodIllustration
                  foodKey={item.illustrationKey}
                  className="h-6 w-6 shrink-0"
                />
                <span>{item.name}</span>
                {!checked ? (
                  <button
                    type="button"
                    aria-label={`Keluarkan ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveItem(item.id);
                    }}
                    className="rounded-full p-0.5 hover:bg-black/10 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FoodHunter({ foods }: { foods: FoodItem[] }) {
  const passingScore = useGameStore((state) => state.levels.find((level) => level.slug === "food-hunter")?.passingScore ?? 60);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const alreadyCompleted = useGameStore(
    (s) => s.levels.find((l) => l.slug === "food-hunter")?.isCompleted ?? false
  );
  const isUnlocked = useGameStore(
    (s) => s.levels.find((l) => l.slug === "food-hunter")?.isUnlocked ?? false
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 120, tolerance: 6 },
    })
  );

  const [placements, setPlacements] = React.useState<
    Record<string, FoodCategory>
  >({});
  const [selectedFoodId, setSelectedFoodId] = React.useState<string | null>(
    null
  );
  const [checked, setChecked] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [serverStats, setServerStats] = React.useState<{
    correctCount: number;
    pctScore: number;
    sessionScore: number;
    passed: boolean;
  } | null>(null);

  const unplacedFoods = foods.filter((f) => !placements[f.id]);
  const placedCount = Object.keys(placements).length;
  const correctCount = serverStats?.correctCount ?? 0;
  const sessionScore = serverStats?.sessionScore ?? 0;
  const pctScore = serverStats?.pctScore ?? 0;
  const passed = checked && Boolean(serverStats?.passed);

  const assignFood = (foodId: string, category: FoodCategory) => {
    if (checked) return;
    setPlacements((prev) => ({ ...prev, [foodId]: category }));
    setSelectedFoodId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || checked) return;
    const foodId = String(active.id);
    const category = String(over.id) as FoodCategory;
    if (CATEGORIES.includes(category)) {
      assignFood(foodId, category);
    }
  };

  const handleCheck = async () => {
    setIsSubmitting(true);
    setServerError(null);
    const res = await submitFoodHunterAction({
      placements,
      alreadyCompletedLocally: alreadyCompleted,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setServerError(res.message ?? "Gagal memvalidasi klasifikasi di server.");
      return;
    }

    setServerStats({
      correctCount: res.evaluation.correctCount,
      pctScore: res.evaluation.percentageScore,
      sessionScore: res.evaluation.pointsEarned,
      passed: res.evaluation.passed,
    });
    setChecked(true);
    completeLevel(
        "food-hunter",
        res.evaluation.percentageScore,
        res.pointsAwarded ?? 0, res.evaluation.passed
      );
  };

  const handleRetry = () => {
    setPlacements({});
    setSelectedFoodId(null);
    setChecked(false);
    setServerStats(null);
    setServerError(null);
  };

  if (!isUnlocked) {
    return <LockedLevelCard levelNumber={2} title="Food Hunter" />;
  }

  return (
    <div className="space-y-6">
      <LevelHeader
        levelNumber={2}
        title="Food Hunter"
        subtitle="Kelompokkan 10 bahan pangan ke dalam 5 kategori gizi (tarik atau ketuk bahan lalu ketuk kategori)."
        score={checked ? sessionScore : placedCount * 5}
        progressCurrent={placedCount}
        progressTotal={foods.length}
      />

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        {/* Pool of unplaced foods */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">
                Daftar Bahan Makanan ({unplacedFoods.length} tersisa)
              </CardTitle>
              {selectedFoodId ? (
                <Badge variant="orange">
                  Bahan dipilih! Ketuk kotak kategori di bawah untuk menempatkan.
                </Badge>
              ) : null}
            </div>
          </CardHeader>
          <CardContent>
            {unplacedFoods.length === 0 ? (
              <p className="rounded-2xl bg-[#A8D5A2]/25 p-4 text-center text-sm font-bold text-[#1F5330]">
                Semua bahan makanan sudah ditempatkan! Tekan &ldquo;Periksa
                Klasifikasi&rdquo; di bawah untuk melihat hasil.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {unplacedFoods.map((food) => (
                  <DraggableFoodCard
                    key={food.id}
                    item={food}
                    isSelected={selectedFoodId === food.id}
                    onSelect={() =>
                      setSelectedFoodId((prev) =>
                        prev === food.id ? null : food.id
                      )
                    }
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 5 Category Drop Zones */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <CategoryDropZone
              key={category}
              category={category}
              items={foods.filter((f) => placements[f.id] === category)}
              checked={checked}
              selectedFoodId={selectedFoodId}
              onTapPlace={(cat) => {
                if (selectedFoodId) assignFood(selectedFoodId, cat);
              }}
              onRemoveItem={(foodId) =>
                setPlacements((prev) => {
                  const next = { ...prev };
                  delete next[foodId];
                  return next;
                })
              }
            />
          ))}
        </div>
      </DndContext>

      {checked ? (
        <div className="space-y-4">
          <FeedbackBanner
            variant={passed ? "success" : "warning"}
            title={
              passed
                ? `Hebat! ${correctCount}/${foods.length} bahan benar (${pctScore}%) • +${sessionScore} Poin`
                : `Baru ${correctCount}/${foods.length} bahan benar (${pctScore}%). Minimal ${passingScore}% untuk membuka Level 3.`
            }
            description={
              passed
                ? "Anda meraih lencana Food Explorer dan membuka Level 3: Build My Plate!"
                : "Perhatikan kartu berwarna merah, lalu tekan Coba Lagi untuk menyempurnakan klasifikasi."
            }
          />

          {/* Explanations for each food */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Penjelasan Kelompok Bahan Makanan</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {foods.map((food) => (
                <div
                  key={food.id}
                  className="flex items-start gap-3 rounded-2xl border border-[#E9EFE0] bg-[#F4F6F3] p-3"
                >
                  <FoodIllustration
                    foodKey={food.illustrationKey}
                    className="h-9 w-9 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-extrabold text-[#26352B]">
                      {food.name} →{" "}
                      <span className="text-[#2F7A48]">
                        {FOOD_CATEGORY_META[food.category].label}
                      </span>
                    </p>
                    <p className="text-xs font-semibold text-[#5A6D60]">
                      {food.description}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {serverError ? (
        <FeedbackBanner variant="error" title={serverError} />
      ) : null}

      <div className="flex flex-wrap justify-end gap-3">
        {checked ? (
          <>
            <Button variant="outline" size="lg" onClick={handleRetry}>
              <RotateCcw className="h-4 w-4" />
              Coba Lagi
            </Button>
            {passed ? (
              <Link
                href="/game/build-my-plate"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                Lanjut ke Level 3: Build My Plate
                <ArrowRight className="h-5 w-5" />
              </Link>
            ) : null}
          </>
        ) : (
          <Button
            variant="primary"
            size="lg"
            disabled={placedCount < foods.length || isSubmitting}
            onClick={handleCheck}
            className="w-full sm:w-auto"
          >
            <CheckCircle2 className="h-5 w-5" />
            {isSubmitting
              ? "Memeriksa di Server..."
              : `Periksa Klasifikasi (${placedCount}/${foods.length})`}
          </Button>
        )}
      </div>
    </div>
  );
}
