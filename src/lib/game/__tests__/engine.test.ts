import test from "node:test";
import assert from "node:assert/strict";
import {
  computeNonDuplicatePoints,
  computeSequentialLevelStatus,
  determineEarnedBadgeCodes,
  evaluateDailyMenu,
  evaluateFoodClassification,
  evaluatePlateComposition,
  evaluateQuizAnswers,
} from "../engine.ts";
import { computePostTestGate } from "../flow-rules.ts";
import type { FoodCategory, FoodItem, GameLevel, MealTime, PlateEvaluationRule } from "../../../types/index.ts";

const SAMPLE_FOODS: FoodItem[] = [
  {
    id: "f1",
    name: "Nasi",
    category: "karbohidrat",
    illustrationKey: "nasi",
    description: "Energi",
    defaultPortionHint: "3 sdm",
  },
  {
    id: "f2",
    name: "Telur",
    category: "protein_hewani",
    illustrationKey: "telur",
    description: "Protein",
    defaultPortionHint: "1 butir",
  },
  {
    id: "f3",
    name: "Bayam",
    category: "sayuran",
    illustrationKey: "bayam",
    description: "Serat",
    defaultPortionHint: "2 sdm",
  },
  {
    id: "f4",
    name: "Pisang",
    category: "buah_buahan",
    illustrationKey: "pisang",
    description: "Vitamin",
    defaultPortionHint: "1 buah",
  },
];

test("evaluateQuizAnswers menghitung skor dan kelulusan dengan tepat", () => {
  const questions = [
    { id: "q1", points: 25, correctOptionId: "a", explanation: "Penjelasan 1" },
    { id: "q2", points: 25, correctOptionId: "b", explanation: "Penjelasan 2" },
    { id: "q3", points: 25, correctOptionId: "c", explanation: "Penjelasan 3" },
  ];

  const result = evaluateQuizAnswers(questions, { q1: "a", q2: "b", q3: "x" }, 60);
  assert.equal(result.correctCount, 2);
  assert.equal(result.pointsEarned, 50);
  assert.equal(result.percentageScore, 67);
  assert.equal(result.passed, true);
});

test("evaluateFoodClassification memvalidasi kategori bahan pangan", () => {
  const result = evaluateFoodClassification(
    SAMPLE_FOODS,
    {
      f1: "karbohidrat",
      f2: "protein_hewani",
      f3: "buah_buahan", // salah
      f4: "buah_buahan",
    },
    10,
    60
  );

  assert.equal(result.correctCount, 3);
  assert.equal(result.percentageScore, 75);
  assert.equal(result.pointsEarned, 30);
  assert.equal(result.passed, true);
});

test("evaluatePlateComposition mengevaluasi piring sesuai aturan terkonfigurasi", () => {
  const rule: PlateEvaluationRule = {
    id: "r1",
    ruleName: "Aturan Uji",
    requiredCategories: ["karbohidrat", "protein_hewani", "sayuran", "buah_buahan"],
    minCategoriesCount: 4,
    feedbackSuccess: "Lengkap",
    feedbackIncomplete: "Kurang",
    referenceNote: "Uji",
  };

  const incomplete = evaluatePlateComposition(["f1", "f2"], SAMPLE_FOODS, rule, 100);
  assert.equal(incomplete.passed, false);
  assert.equal(incomplete.pointsEarned, 0);
  assert.deepEqual(incomplete.missingCategories, ["sayuran", "buah_buahan"]);

  const complete = evaluatePlateComposition(["f1", "f2", "f3", "f4"], SAMPLE_FOODS, rule, 100);
  assert.equal(complete.passed, true);
  assert.equal(complete.pointsEarned, 100);
  assert.equal(complete.missingCategories.length, 0);
});

test("computeNonDuplicatePoints mencegah klaim poin ganda saat level diulang", () => {
  assert.equal(computeNonDuplicatePoints(false, true, 100), 100);
  assert.equal(computeNonDuplicatePoints(true, true, 100), 0);
  assert.equal(computeNonDuplicatePoints(false, false, 100), 0);
});

test("computeSequentialLevelStatus dan determineEarnedBadgeCodes konsisten", () => {
  const levels: GameLevel[] = [
    {
      id: "1",
      orderNumber: 1,
      slug: "kenali-balita",
      title: "L1",
      subtitle: "",
      description: "",
      passingScore: 60,
      isCompleted: true,
      isUnlocked: true,
      bestScore: 100,
      attemptsCount: 1,
    },
    {
      id: "2",
      orderNumber: 2,
      slug: "food-hunter",
      title: "L2",
      subtitle: "",
      description: "",
      passingScore: 60,
      isCompleted: true,
      isUnlocked: false,
      bestScore: 80,
      attemptsCount: 1,
    },
    {
      id: "3",
      orderNumber: 3,
      slug: "build-my-plate",
      title: "L3",
      subtitle: "",
      description: "",
      passingScore: 60,
      isCompleted: false,
      isUnlocked: false,
      bestScore: 0,
      attemptsCount: 0,
    },
    {
      id: "4",
      orderNumber: 4,
      slug: "solve-challenge",
      title: "L4",
      subtitle: "",
      description: "",
      passingScore: 60,
      isCompleted: false,
      isUnlocked: false,
      bestScore: 0,
      attemptsCount: 0,
    },
    {
      id: "5",
      orderNumber: 5,
      slug: "nutrition-plan",
      title: "L5",
      subtitle: "",
      description: "",
      passingScore: 60,
      isCompleted: false,
      isUnlocked: false,
      bestScore: 0,
      attemptsCount: 0,
    },
  ];

  const seq = computeSequentialLevelStatus(levels);
  assert.equal(seq[2]!.isUnlocked, true); // Level 3 terbuka setelah Level 2 selesai
  assert.equal(seq[3]!.isUnlocked, false); // Level 4 masih terkunci

  assert.deepEqual(determineEarnedBadgeCodes(seq), ["food_explorer"]);

  const allDone = seq.map((l) => ({ ...l, isCompleted: true }));
  assert.deepEqual(determineEarnedBadgeCodes(allDone), [
    "food_explorer",
    "healthy_plate",
    "nutrition_hero",
  ]);
});

test("evaluateQuizAnswers menandai gagal saat skor < 60% atau jawaban kosong", () => {
  const questions = [
    { id: "q1", points: 25, correctOptionId: "a", explanation: "P1" },
    { id: "q2", points: 25, correctOptionId: "b", explanation: "P2" },
    { id: "q3", points: 25, correctOptionId: "c", explanation: "P3" },
  ];

  const failed = evaluateQuizAnswers(questions, { q1: "a", q2: "wrong", q3: "wrong" }, 60);
  assert.equal(failed.correctCount, 1);
  assert.equal(failed.percentageScore, 33);
  assert.equal(failed.passed, false);

  const empty = evaluateQuizAnswers(questions, {}, 60);
  assert.equal(empty.correctCount, 0);
  assert.equal(empty.percentageScore, 0);
  assert.equal(empty.passed, false);
});

test("evaluateFoodClassification menangani penempatan kosong dan nilai batas", () => {
  const result = evaluateFoodClassification(SAMPLE_FOODS, {}, 10, 60);
  assert.equal(result.correctCount, 0);
  assert.equal(result.percentageScore, 0);
  assert.equal(result.passed, false);
});

test("evaluateDailyMenu: full balanced day scores 100", () => {
  const cat: Record<string, FoodCategory> = { nasi: "karbohidrat", telur: "protein_hewani", tempe: "protein_nabati", bayam: "sayuran", pisang: "buah_buahan" };
  const main = (mealTime: MealTime, lauk: string) => ["nasi", lauk, "bayam", "pisang"].map((foodItemId) => ({ mealTime, foodItemId }));
  const items = [
    ...main("sarapan", "telur"), ...main("makan_siang", "tempe"), ...main("makan_malam", "telur"),
    { mealTime: "selingan_pagi" as const, foodItemId: "pisang" }, { mealTime: "selingan_sore" as const, foodItemId: "tempe" },
  ];
  const result = evaluateDailyMenu(items, (id) => cat[id]);
  assert.equal(result.totalScore, 100);
  assert.equal(result.passed, true);
  assert.deepEqual(result.tips, []);
});

test("evaluateDailyMenu: partial meals, staple-only snack, unknown foods ignored", () => {
  const cat: Record<string, FoodCategory> = { nasi: "karbohidrat", ayam: "protein_hewani" };
  const result = evaluateDailyMenu([
    { mealTime: "sarapan", foodItemId: "nasi" }, { mealTime: "sarapan", foodItemId: "ayam" },
    { mealTime: "makan_siang", foodItemId: "nasi" }, { mealTime: "makan_siang", foodItemId: "ayam" },
    { mealTime: "makan_malam", foodItemId: "nasi" }, { mealTime: "makan_malam", foodItemId: "ayam" },
    { mealTime: "selingan_pagi", foodItemId: "nasi" }, { mealTime: "selingan_sore", foodItemId: "hilang" },
  ], (id) => cat[id]);
  assert.deepEqual(result.meals.map((meal) => meal.score), [10, 10, 10, 0, 10]);
  assert.equal(result.totalScore, 40);
  assert.equal(result.passed, false);
  assert.match(result.meals[0]!.feedback, /sayur, buah/);
  assert.equal(result.tips.length, 1); // same protein side three times
});

test("computePostTestGate: needs both rounds and the waiting time", () => {
  const settings = { minRounds: 2, delayHours: 24 };
  const done = "2026-12-15T08:00:00.000Z";
  // Round 1 finished, round 2 half way: not open, shows round 2 progress.
  const mid = computePostTestGate([2, 2, 1, 1, 1], done, settings, new Date("2026-12-17T08:00:00Z"));
  assert.equal(mid.rounds, 1);
  assert.equal(mid.currentRound, 2);
  assert.equal(mid.currentRoundDone, 2);
  assert.equal(mid.open, false);
  assert.equal(mid.waitMet, true);
  // Two rounds but only 23 hours later: still closed until opensAt.
  const early = computePostTestGate([2, 2, 2, 2, 3], done, settings, new Date("2026-12-16T07:00:00Z"));
  assert.equal(early.roundsMet, true);
  assert.equal(early.opensAt, "2026-12-16T08:00:00.000Z");
  assert.equal(early.open, false);
  // Both met.
  assert.equal(computePostTestGate([2, 2, 2, 2, 2], done, settings, new Date("2026-12-16T08:00:00Z")).open, true);
  // Nothing played yet: no opening time, round 1 in progress.
  const fresh = computePostTestGate([0, 0, 0, 0, 0], null, settings);
  assert.deepEqual([fresh.opensAt, fresh.currentRound, fresh.currentRoundDone, fresh.open], [null, 1, 0, false]);
});
