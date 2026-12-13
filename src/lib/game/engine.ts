import type {
  BadgeItem,
  FoodCategory,
  FoodItem,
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
