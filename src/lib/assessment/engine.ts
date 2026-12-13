export interface AssessmentKeyQuestion {
  id: string;
  points: number;
  correctOptionId: string;
}

export interface KnowledgeAssessmentOutput {
  correctCount: number;
  totalQuestions: number;
  percentageScore: number;
  pointsEarned: number;
  maxPoints: number;
  answerResults: {
    questionId: string;
    selectedOptionId: string;
    isCorrect: boolean;
  }[];
}

/**
 * Menghitung skor Pre-Test / Post-Test di sisi server berdasarkan kunci jawaban terkonfigurasi.
 */
export function evaluateKnowledgeAssessment(
  questions: AssessmentKeyQuestion[],
  submittedAnswers: Record<string, string>
): KnowledgeAssessmentOutput {
  let correctCount = 0;
  let pointsEarned = 0;
  let maxPoints = 0;

  const answerResults = questions.map((q) => {
    maxPoints += q.points;
    const selectedOptionId = submittedAnswers[q.id] ?? "";
    const isCorrect =
      selectedOptionId !== "" && selectedOptionId === q.correctOptionId;

    if (isCorrect) {
      correctCount += 1;
      pointsEarned += q.points;
    }

    return {
      questionId: q.id,
      selectedOptionId,
      isCorrect,
    };
  });

  const totalQuestions = questions.length;
  const percentageScore =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    correctCount,
    totalQuestions,
    percentageScore,
    pointsEarned,
    maxPoints,
    answerResults,
  };
}

export function computePrePostComparison(
  preScore: number | null,
  postScore: number | null
): {
  difference: number | null;
  status: "meningkat" | "tetap" | "menurun" | "belum_lengkap";
} {
  if (preScore === null || postScore === null) {
    return { difference: null, status: "belum_lengkap" };
  }
  const difference = Number((postScore - preScore).toFixed(2));
  const status =
    difference > 0 ? "meningkat" : difference < 0 ? "menurun" : "tetap";
  return { difference, status };
}

export interface SkillIndicatorSpec {
  id: string;
  indicatorName: string;
  maxScale: number;
}

export interface SkillEvaluationOutput {
  totalScore: number;
  maxPossibleScore: number;
  percentageScore: number;
  validatedItems: {
    indicatorId: string;
    indicatorName: string;
    score: number;
    notes?: string;
  }[];
}

/**
 * Memvalidasi dan menghitung total skor observasi keterampilan praktis fasilitator.
 */
export function evaluateSkillAssessmentItems(
  indicators: SkillIndicatorSpec[],
  submittedItems: { indicatorId: string; score: number; notes?: string }[]
): SkillEvaluationOutput {
  const submittedMap = new Map(
    submittedItems.map((item) => [item.indicatorId, item])
  );

  let totalScore = 0;
  let maxPossibleScore = 0;

  const validatedItems = indicators.map((ind) => {
    maxPossibleScore += ind.maxScale;
    const found = submittedMap.get(ind.id);
    const rawScore = found?.score ?? 1;
    const clampedScore = Math.max(1, Math.min(ind.maxScale, rawScore));
    totalScore += clampedScore;
    return {
      indicatorId: ind.id,
      indicatorName: ind.indicatorName,
      score: clampedScore,
      notes: found?.notes,
    };
  });

  const percentageScore =
    maxPossibleScore > 0
      ? Math.round((totalScore / maxPossibleScore) * 100)
      : 0;

  return {
    totalScore,
    maxPossibleScore,
    percentageScore,
    validatedItems,
  };
}
