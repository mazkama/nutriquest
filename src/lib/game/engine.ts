import type {
  BadgeItem,
  FoodCategory,
  FoodItem,
  MealTime,
  GameLevel,
  PlateEvaluationRule,
} from "@/types";

export interface QuizKeyQuestion {
  id: string;
  points: number;
  correctOptionId: string;
  explanation: string;
}

export interface QuizAnswerResult {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  explanation: string;
}

export interface QuizEvaluationOutput {
  results: QuizAnswerResult[];
  correctCount: number;
  totalQuestions: number;
  pointsEarned: number;
  maxPoints: number;
  percentageScore: number;
  passed: boolean;
}

/**
 * Menghitung skor kuis berbasis kunci jawaban server (dipakai Level 1 & Level 4).
 */
export function evaluateQuizAnswers(
  questions: QuizKeyQuestion[],
  submittedAnswers: Record<string, string>,
  passingScore = 60
): QuizEvaluationOutput {
  let correctCount = 0;
  let pointsEarned = 0;
  let maxPoints = 0;

  const results: QuizAnswerResult[] = questions.map((q) => {
    maxPoints += q.points;
    const selectedOptionId = submittedAnswers[q.id] ?? "";
    const isCorrect =
      selectedOptionId !== "" && selectedOptionId === q.correctOptionId;
    const earned = isCorrect ? q.points : 0;

    if (isCorrect) {
      correctCount += 1;
      pointsEarned += earned;
    }

    return {
      questionId: q.id,
      selectedOptionId,
      isCorrect,
      pointsEarned: earned,
      explanation: q.explanation,
    };
  });

  const totalQuestions = questions.length;
  const percentageScore =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    results,
    correctCount,
    totalQuestions,
    pointsEarned,
    maxPoints,
    percentageScore,
    passed: percentageScore >= passingScore,
  };
}

export interface FoodClassificationOutput {
  correctCount: number;
  totalItems: number;
  percentageScore: number;
  pointsEarned: number;
  passed: boolean;
  itemResults: {
    foodId: string;
    submittedCategory: FoodCategory | null;
    expectedCategory: FoodCategory;
    isCorrect: boolean;
  }[];
}

/**
 * Memvalidasi pengelompokan bahan pangan Level 2 (Food Hunter) di sisi server.
 */
export function evaluateFoodClassification(
  targetFoods: FoodItem[],
  placements: Record<string, FoodCategory>,
  pointsPerCorrectItem = 10,
  passingScore = 60
): FoodClassificationOutput {
  let correctCount = 0;
  const itemResults = targetFoods.map((food) => {
    const submitted = placements[food.id] ?? null;
    const isCorrect = submitted === food.category;
    if (isCorrect) correctCount += 1;
    return {
      foodId: food.id,
      submittedCategory: submitted,
      expectedCategory: food.category,
      isCorrect,
    };
  });

  const totalItems = targetFoods.length;
  const percentageScore =
    totalItems > 0 ? Math.round((correctCount / totalItems) * 100) : 0;

  return {
    correctCount,
    totalItems,
    percentageScore,
    pointsEarned: correctCount * pointsPerCorrectItem,
    passed: percentageScore >= passingScore,
    itemResults,
  };
}

export interface PlateEvaluationOutput {
  passed: boolean;
  presentCategories: FoodCategory[];
  missingCategories: FoodCategory[];
  percentageScore: number;
  pointsEarned: number;
  feedbackMessage: string;
}

/**
 * Mengevaluasi komposisi piring Level 3 (Build My Plate) berdasarkan aturan terkonfigurasi.
 */
export function evaluatePlateComposition(
  selectedFoodIds: string[],
  catalog: FoodItem[],
  rule: PlateEvaluationRule,
  rewardPoints = 100
): PlateEvaluationOutput {
  const uniqueIds = Array.from(new Set(selectedFoodIds));
  const selectedFoods = catalog.filter((item) => uniqueIds.includes(item.id));
  const presentCategories = Array.from(
    new Set(selectedFoods.map((item) => item.category))
  );

  const missingCategories = rule.requiredCategories.filter(
    (cat) => !presentCategories.includes(cat)
  );

  const requiredCount = rule.requiredCategories.length;
  const metCount = requiredCount - missingCategories.length;
  const passed =
    missingCategories.length === 0 &&
    presentCategories.length >= rule.minCategoriesCount;

  const percentageScore =
    requiredCount > 0 ? Math.round((metCount / requiredCount) * 100) : 0;

  return {
    passed,
    presentCategories,
    missingCategories,
    percentageScore,
    pointsEarned: passed ? rewardPoints : 0,
    feedbackMessage: passed ? rule.feedbackSuccess : rule.feedbackIncomplete,
  };
}

/**
 * Mencegah klaim poin ganda untuk level yang sudah pernah diselesaikan.
 */
export function computeNonDuplicatePoints(
  alreadyCompleted: boolean,
  passed: boolean,
  pointsEarned: number
): number {
  if (!passed || alreadyCompleted) return 0;
  return Math.max(0, pointsEarned);
}

/**
 * Menghitung status terkunci/terbuka 5 level secara berurutan.
 */
export function computeSequentialLevelStatus(levels: GameLevel[]): GameLevel[] {
  const sorted = [...levels].sort((a, b) => a.orderNumber - b.orderNumber);
  return sorted.map((lvl, index) => {
    const prevCompleted = index === 0 ? true : Boolean(sorted[index - 1]?.isCompleted);
    return {
      ...lvl,
      isUnlocked: lvl.isCompleted || prevCompleted,
    };
  });
}

/**
 * Menentukan kode lencana yang berhak diperoleh berdasarkan progres level.
 */
export function determineEarnedBadgeCodes(
  levels: Pick<GameLevel, "slug" | "isCompleted">[]
): BadgeItem["code"][] {
  const completedSlugs = new Set(
    levels.filter((l) => l.isCompleted).map((l) => l.slug)
  );
  const earned: BadgeItem["code"][] = [];

  if (completedSlugs.has("food-hunter")) {
    earned.push("food_explorer");
  }
  if (completedSlugs.has("build-my-plate")) {
    earned.push("healthy_plate");
  }
  if (
    completedSlugs.has("kenali-balita") &&
    completedSlugs.has("food-hunter") &&
    completedSlugs.has("build-my-plate") &&
    completedSlugs.has("solve-challenge") &&
    completedSlugs.has("nutrition-plan")
  ) {
    earned.push("nutrition_hero");
  }

  return earned;
}

// ---------------------------------------------------------------------------
// Level 5 — My Nutrition Plan: score a day of meals, max 100.
// ---------------------------------------------------------------------------

export const DAILY_MEAL_TIMES = [
  "sarapan", "selingan_pagi", "makan_siang", "selingan_sore", "makan_malam",
] as const satisfies readonly MealTime[];

export const MAIN_MEALS: ReadonlySet<MealTime> = new Set(["sarapan", "makan_siang", "makan_malam"]);

/** Each meal is worth 20; a main meal splits that over the four parts of a balanced plate. */
export const MEAL_MAX_SCORE = 20;
const MAIN_PART_SCORE = 5;

export type MealPart = "pokok" | "lauk" | "sayur" | "buah";

export const MEAL_PART_CATEGORIES: Record<MealPart, FoodCategory[]> = {
  pokok: ["karbohidrat"],
  lauk: ["protein_hewani", "protein_nabati"],
  sayur: ["sayuran"],
  buah: ["buah_buahan"],
};

const PART_LABELS: Record<MealPart, string> = {
  pokok: "makanan pokok", lauk: "lauk", sayur: "sayur", buah: "buah",
};

export interface MealScore {
  mealTime: MealTime;
  score: number;
  maxScore: number;
  /** Parts present in the meal (main meals) — drives the checklist in the UI. */
  parts: Record<MealPart, boolean>;
  feedback: string;
}

export interface DailyMenuEvaluation {
  meals: MealScore[];
  totalScore: number;
  passed: boolean;
  tips: string[];
}

/**
 * Scores a daily menu. Main meals (sarapan, makan siang, makan malam) earn 5 points each
 * for a staple, a protein side, a vegetable and a fruit. Snacks earn 20 when they include
 * fruit or protein, 10 when they are only a staple, 0 when empty. Total is capped at 100.
 */
export function evaluateDailyMenu(
  items: { mealTime: MealTime; foodItemId: string }[],
  categoryOf: (foodId: string) => FoodCategory | undefined,
  passingScore = 60
): DailyMenuEvaluation {
  const meals = DAILY_MEAL_TIMES.map<MealScore>((mealTime) => {
    const categories = new Set(
      items.filter((item) => item.mealTime === mealTime)
        .map((item) => categoryOf(item.foodItemId))
        .filter((category): category is FoodCategory => Boolean(category))
    );
    const parts = Object.fromEntries(
      (Object.keys(MEAL_PART_CATEGORIES) as MealPart[]).map((part) => [
        part, MEAL_PART_CATEGORIES[part].some((category) => categories.has(category)),
      ])
    ) as Record<MealPart, boolean>;

    if (MAIN_MEALS.has(mealTime)) {
      const missing = (Object.keys(parts) as MealPart[]).filter((part) => !parts[part]);
      const score = (4 - missing.length) * MAIN_PART_SCORE;
      const feedback = categories.size === 0
        ? "Belum diisi."
        : missing.length === 0
          ? "Lengkap: ada makanan pokok, lauk, sayur, dan buah."
          : `Belum ada ${missing.map((part) => PART_LABELS[part]).join(", ")}.`;
      return { mealTime, score, maxScore: MEAL_MAX_SCORE, parts, feedback };
    }

    const nourishing = parts.buah || parts.lauk || parts.sayur;
    const score = nourishing ? MEAL_MAX_SCORE : parts.pokok ? MEAL_MAX_SCORE / 2 : 0;
    const feedback = nourishing
      ? "Selingan bergizi."
      : parts.pokok
        ? "Tambahkan buah atau kudapan berprotein agar lebih bergizi."
        : "Belum diisi.";
    return { mealTime, score, maxScore: MEAL_MAX_SCORE, parts, feedback };
  });

  const tips: string[] = [];
  const mainSides = items
    .filter((item) => MAIN_MEALS.has(item.mealTime) && MEAL_PART_CATEGORIES.lauk.includes(categoryOf(item.foodItemId)!))
    .map((item) => item.foodItemId);
  if (mainSides.length >= 3 && new Set(mainSides).size === 1) {
    tips.push("Lauk makan utama selalu sama. Coba variasikan, misalnya telur, ikan, dan tempe.");
  }
  if (!items.some((item) => categoryOf(item.foodItemId) === "protein_hewani")) {
    tips.push("Belum ada protein hewani hari ini. Balita perlu telur, ikan, ayam, atau daging setiap hari.");
  }

  const totalScore = Math.min(100, meals.reduce((sum, meal) => sum + meal.score, 0));
  return { meals, totalScore, passed: totalScore >= passingScore, tips };
}
