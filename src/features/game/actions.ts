"use server";

import { z } from "zod";
import { getServerAuthContext } from "@/lib/auth/session";
import { getFoods, getHunterFoods, getPlateRule, getQuizContent, getLevels } from "@/lib/content/catalog";
import { randomUUID } from "node:crypto";
import {
  computeNonDuplicatePoints, determineEarnedBadgeCodes, computeSequentialLevelStatus, evaluateDailyMenu, evaluateFoodClassification,
  evaluatePlateComposition, evaluateQuizAnswers,
} from "@/lib/game/engine";
import { all, one, transaction, write } from "@/lib/db/core";
import { participantFlow } from "@/lib/db/flow";
import { mealPlans } from "@/lib/db/participants";
import {
  deleteMealPlanSchema, saveMealPlanSchema, submitBuildPlateSchema,
  submitFoodHunterSchema, submitQuizGameSchema,
} from "@/lib/validations/game";
import type { BadgeItem, FoodCategory, GameLevel, MealPlan, UserProfile } from "@/types";

function failure(message: string) {
  return { ok: false as const, message };
}

function unlockedLevel(participant: string, slug: GameLevel["slug"]) {
  return computeSequentialLevelStatus(getLevels(participant)).find((level) => level.slug === slug && level.isUnlocked);
}

type Evaluation = { percentageScore: number; pointsEarned: number; passed: boolean };
type Answer = { question_id: string; option_id: string | null; correct: boolean; points: number };

function recordOutcome<T extends Evaluation>(
  participant: string, level: GameLevel, evaluation: T, metadata: Record<string, unknown>, answers: Answer[] = []
) {
  const session = randomUUID();
  const now = new Date().toISOString();
  const passed = evaluation.passed && evaluation.percentageScore >= level.passingScore;
  const pointsAwarded = computeNonDuplicatePoints(level.isCompleted, passed, evaluation.pointsEarned);
  write("INSERT INTO game_sessions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    session, participant, level.id, pointsAwarded, Math.max(100, evaluation.pointsEarned),
    passed ? "completed" : "abandoned", Number(pointsAwarded > 0),
    JSON.stringify({ ...metadata, percentageScore: evaluation.percentageScore }), now);
  for (const answer of answers) {
    write("INSERT INTO game_answers VALUES (?, ?, ?, ?, ?)", session, answer.question_id,
      answer.option_id, Number(answer.correct), answer.points);
  }
  write(`INSERT INTO participant_progress VALUES (?, ?, ?, ?, 1, ?)
    ON CONFLICT(participant_id, level_id) DO UPDATE SET
      is_completed=max(is_completed, excluded.is_completed), best_score=max(best_score, excluded.best_score),
      attempts_count=attempts_count+1, first_completed_at=coalesce(first_completed_at, excluded.first_completed_at)`,
    participant, level.id, Number(passed), evaluation.percentageScore, passed ? now : null);
  const newlyEarnedBadges = determineEarnedBadgeCodes(getLevels(participant, true)).filter((code) =>
    write("INSERT OR IGNORE INTO participant_badges VALUES (?, ?, ?)", participant, code, now).changes > 0);
  return { ok: true as const, evaluation: { ...evaluation, passed }, pointsAwarded, newlyEarnedBadges };
}

function saveOutcome<T extends Evaluation>(
  participant: string, slug: GameLevel["slug"], evaluation: T, metadata: Record<string, unknown>, answers?: Answer[]
) {
  return transaction(() => {
    if (!participantFlow(participant).hasPreTest) return failure("Kerjakan pre-test sebelum bermain.");
    const level = unlockedLevel(participant, slug);
    if (!level) return failure("Selesaikan misi sebelumnya terlebih dahulu.");
    return recordOutcome(participant, level, evaluation, metadata, answers);
  });
}

const reviewAnswerSchema = z.object({
  levelSlug: z.enum(["kenali-balita", "solve-challenge"]),
  questionId: z.string().min(1).max(100),
  optionId: z.string().min(1).max(100),
});

export async function reviewQuizAnswerAction(input: unknown) {
  const parsed = reviewAnswerSchema.safeParse(input);
  if (!parsed.success) return failure("Jawaban tidak valid.");
  const participant = (await getServerAuthContext())?.participantId;
  if (!participant) return failure("Masuk sebagai peserta.");

  const { levelSlug, questionId, optionId } = parsed.data;
  if (!unlockedLevel(participant, levelSlug)) return failure("Misi terkunci.");
  const content = getQuizContent(levelSlug);
  const question = content.find((item) => item.id === questionId);
  const chosen = question?.options.find((option) => option.id === optionId);
  if (!question || !chosen) return failure("Soal atau pilihan telah berubah. Muat ulang halaman.");

  return {
    ok: true as const, correct: chosen.isCorrect, explanation: question.explanation,
    correctOptionId: question.options.find((option) => option.isCorrect)?.id,
  };
}

export async function submitQuizGameAction(input: unknown) {
  const parsed = submitQuizGameSchema.safeParse(input);
  if (!parsed.success) return failure("Jawaban kuis tidak valid.");
  const participant = (await getServerAuthContext())?.participantId;
  if (!participant) return failure("Masuk sebagai peserta.");

  const { levelSlug, answers } = parsed.data;
  const content = getQuizContent(levelSlug);
  const passingScore = unlockedLevel(participant, levelSlug)?.passingScore ?? null;
  if (!content.length || passingScore === null) return failure("Bank soal misi belum tersedia.");
  if (content.some((question) => !question.options.some((option) => option.id === answers[question.id]))) {
    return failure("Jawab semua soal. Muat ulang halaman jika isi misi berubah.");
  }

  const evaluation = evaluateQuizAnswers(content.map((question) => ({
    id: question.id, explanation: question.explanation, points: question.points,
    correctOptionId: question.options.find((option) => option.isCorrect)?.id ?? "",
  })), answers, passingScore);

  return saveOutcome(participant, levelSlug, evaluation,
    { correctCount: evaluation.correctCount },
    evaluation.results.map((answer) => ({
      question_id: answer.questionId, option_id: answer.selectedOptionId || null,
      correct: answer.isCorrect, points: answer.pointsEarned,
    }))
  );
}

export async function submitFoodHunterAction(input: unknown) {
  const parsed = submitFoodHunterSchema.safeParse(input);
  if (!parsed.success) return failure("Klasifikasi bahan tidak valid.");
  const participant = (await getServerAuthContext())?.participantId;
  if (!participant) return failure("Masuk sebagai peserta.");

  const catalog = getFoods();
  const passingScore = unlockedLevel(participant, "food-hunter")?.passingScore ?? null;
  const foods = getHunterFoods(catalog);
  if (!foods.length || passingScore === null) return failure("Bahan pangan untuk misi belum tersedia.");
  if (foods.some((food) => !parsed.data.placements[food.id])) {
    return failure("Kelompokkan semua bahan pangan. Muat ulang halaman jika daftar bahan berubah.");
  }
  const evaluation = evaluateFoodClassification(foods, parsed.data.placements, 10, passingScore);
  return saveOutcome(participant, "food-hunter", evaluation,
    { correctCount: evaluation.correctCount, classifications: evaluation.itemResults });
}

export async function submitBuildPlateAction(input: unknown) {
  const parsed = submitBuildPlateSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const participant = (await getServerAuthContext())?.participantId;
  if (!participant) return failure("Masuk sebagai peserta.");

  const [catalog, rule] = await Promise.all([getFoods(), getPlateRule()]);
  if (!catalog.length || !rule) return failure("Bahan pangan atau aturan piring belum tersedia.");
  if (parsed.data.foodIds.some((id) => !catalog.some((food) => food.id === id))) {
    return failure("Ada bahan pangan yang sudah tidak tersedia.");
  }
  const evaluation = evaluatePlateComposition(parsed.data.foodIds, catalog, rule);
  return saveOutcome(participant, "build-my-plate", evaluation,
    { ruleId: rule.id, foodIds: parsed.data.foodIds, presentCategories: evaluation.presentCategories });
}

export async function saveMealPlanAction(input: unknown) {
  const parsed = saveMealPlanSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const participant = (await getServerAuthContext())?.participantId;
  if (!participant) return failure("Masuk sebagai peserta.");
  const { id, planName, toddlerAgeGroup, items } = parsed.data;
  getFoods();
  return transaction(() => {
    if (!participantFlow(participant).hasPreTest) return failure("Kerjakan pre-test sebelum bermain.");
    const level = unlockedLevel(participant, "nutrition-plan");
    if (!level) return failure("Selesaikan misi sebelumnya terlebih dahulu.");
    if (id && !one("SELECT 1 FROM meal_plans WHERE id=? AND participant_id=?", id, participant)) {
      return failure("Rencana menu tidak ditemukan.");
    }
    const categories = new Map<string, FoodCategory>();
    for (const item of items) {
      const food = one<{ category: FoodCategory }>(`SELECT category FROM food_items WHERE id=? AND (is_active=1 OR EXISTS
        (SELECT 1 FROM meal_plan_items WHERE food_item_id=food_items.id AND meal_plan_id=?))`,
        item.foodItemId, id ?? null);
      if (!food) return failure("Bahan pangan tidak tersedia.");
      categories.set(item.foodItemId, food.category);
    }
    const planId = id || randomUUID();
    const now = new Date().toISOString();
    if (id) {
      write("UPDATE meal_plans SET toddler_age_group=?, plan_name=?, updated_at=? WHERE id=?", toddlerAgeGroup, planName, now, id);
      write("DELETE FROM meal_plan_items WHERE meal_plan_id=?", id);
    } else {
      write("INSERT INTO meal_plans VALUES (?, ?, ?, ?, ?)", planId, participant, toddlerAgeGroup, planName, now);
    }
    for (const item of items) {
      write("INSERT INTO meal_plan_items VALUES (?, ?, ?, ?, ?)", randomUUID(), planId,
        item.mealTime, item.foodItemId, item.portionDescription);
    }
    // Score is recomputed here from the stored categories; the client's own preview is never trusted.
    const menu = evaluateDailyMenu(items, (foodId) => categories.get(foodId), level.passingScore);
    const result = recordOutcome(participant, level,
      { percentageScore: menu.totalScore, pointsEarned: 100, passed: menu.passed }, { planId });
    const plan = mealPlans(participant).find((item) => item.id === planId)!;
    return { ...result, score: menu.totalScore, menu, passed: result.evaluation.passed, passingScore: level.passingScore, plan };
  });
}

export async function deleteMealPlanAction(input: unknown) {
  const parsed = deleteMealPlanSchema.safeParse(input);
  const participant = (await getServerAuthContext())?.participantId;
  if (!parsed.success || !participant) return failure("Sesi atau menu tidak valid.");
  const removed = write("DELETE FROM meal_plans WHERE participant_id=? AND id=?", participant, parsed.data.planId);
  return removed.changes ? { ok: true as const } : failure("Menu tidak ditemukan.");
}

export async function getPlayerProgressSnapshotAction(): Promise<{
  profile?: UserProfile; totalPoints?: number; levels?: GameLevel[];
  earnedBadgeCodes?: BadgeItem["code"][]; mealPlans?: MealPlan[];
}> {
  const session = await getServerAuthContext();
  if (!session) return {};
  const participant = session.participantId;
  const totalPoints = one<{ total: number }>(
    "SELECT coalesce(sum(score),0) AS total FROM game_sessions WHERE participant_id=? AND points_awarded=1", participant
  )!.total;
  return {
    profile: {
      id: session.userId, fullName: session.fullName, email: session.email, role: session.role,
      participantCode: session.participantCode, toddlerAgeGroup: session.toddlerAgeGroup, totalPoints,
    },
    totalPoints,
    levels: participant ? computeSequentialLevelStatus(getLevels(participant)) : [],
    earnedBadgeCodes: all<{ badge_code: BadgeItem["code"] }>(
      "SELECT badge_code FROM participant_badges WHERE participant_id=?", participant
    ).map((badge) => badge.badge_code),
    mealPlans: participant ? mealPlans(participant) : [],
  };
}
