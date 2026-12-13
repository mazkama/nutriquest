import "server-only";

import { all, one } from "@/lib/db/core";
import { ensureCatalogSeeded } from "@/lib/db/seed";
import { FOOD_ITEMS } from "@/data/mock-data";
import type {
  AssessmentQuestion, ChallengeScenario, EducationalArticle, FoodItem, GameLevel, PlateEvaluationRule,
  PortionGuideline, QuizOption, SkillIndicator, ToddlerProfileScenario,
} from "@/types";

type QuizLevel = Extract<GameLevel["slug"], "kenali-balita" | "solve-challenge">;
type FoodRow = {
  id: string; name: string; category: FoodItem["category"]; image_url: string; description: string;
  default_portion_hint: string | null; is_active: number;
};
type PlateRow = {
  id: string; rule_name: string; required_categories: string; min_categories_count: number;
  feedback_template_success: string; feedback_template_incomplete: string; reference_note: string | null;
};
type ArticleRow = {
  id: string; slug: string; title: string; summary: string; content: string; category: EducationalArticle["category"];
  source_reference: string; published_at: string | null; is_published: number;
};
type PortionRow = {
  id: string; toddler_age_group: PortionGuideline["ageGroup"]; category: PortionGuideline["category"];
  recommended_portion_text: string; reference_note: string | null;
};
type OptionRow = { id: string; text: string; is_correct: number };

export function getFoods(includeInactive = false): FoodItem[] {
  ensureCatalogSeeded();
  return all<FoodRow>("SELECT * FROM food_items WHERE ? OR is_active = 1 ORDER BY name, id", Number(includeInactive))
    .map((row) => ({
      id: row.id, name: row.name, category: row.category, illustrationKey: row.image_url,
      description: row.description, defaultPortionHint: row.default_portion_hint ?? "", isActive: Boolean(row.is_active),
    }));
}

const CORE_FOOD_IDS = new Set(FOOD_ITEMS.map((food) => food.id));

/** Two foods per category for Level 2, preferring the original catalog so added foods don't reshuffle it. */
export function getHunterFoods(foods: FoodItem[]) {
  const countByCategory = new Map<FoodItem["category"], number>();
  const ordered = [...foods].sort((a, b) => Number(CORE_FOOD_IDS.has(b.id)) - Number(CORE_FOOD_IDS.has(a.id)));
  return ordered.filter((food) => {
    const count = countByCategory.get(food.category) ?? 0;
    countByCategory.set(food.category, count + 1);
    return count < 2;
  });
}

export function getPlateRule(): PlateEvaluationRule | null {
  ensureCatalogSeeded();
  const row = one<PlateRow>("SELECT * FROM plate_evaluation_rules WHERE is_active = 1 ORDER BY updated_at DESC, id LIMIT 1");
  return row ? {
    id: row.id, ruleName: row.rule_name, requiredCategories: JSON.parse(row.required_categories),
    minCategoriesCount: row.min_categories_count,
    feedbackSuccess: row.feedback_template_success, feedbackIncomplete: row.feedback_template_incomplete,
    referenceNote: row.reference_note ?? "",
  } : null;
}

export function getPortions(): PortionGuideline[] {
  ensureCatalogSeeded();
  return all<PortionRow>("SELECT * FROM portion_guidelines WHERE is_active = 1 ORDER BY toddler_age_group, category")
    .map((row) => ({ id: row.id, ageGroup: row.toddler_age_group, category: row.category,
      recommendedPortionText: row.recommended_portion_text, referenceNote: row.reference_note ?? "",
    }));
}

export function getArticles(slug?: string, includeUnpublished = false): EducationalArticle[] {
  ensureCatalogSeeded();
  return all<ArticleRow>(`SELECT * FROM educational_materials WHERE (? OR is_published = 1)
    AND (? IS NULL OR slug = ?) ORDER BY published_at DESC, title, id`, Number(includeUnpublished), slug ?? null, slug ?? null)
    .map((row) => ({
      id: row.id, slug: row.slug, title: row.title, summary: row.summary,
      content: row.content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
      category: row.category, sourceReference: row.source_reference, isPublished: Boolean(row.is_published),
      readTimeMinutes: Math.max(1, Math.ceil(row.content.trim().split(/\s+/).length / 175)),
      publishedAt: row.published_at ?? "",
    }));
}

export function getPublishedArticles(slug?: string) {
  return getArticles(slug);
}

export function getSkillIndicators(includeInactive = false): SkillIndicator[] {
  ensureCatalogSeeded();
  return all<{
    id: string; indicator_name: string; description: string; max_scale: number; scale_labels: string; is_active: number;
  }>("SELECT * FROM skill_indicators WHERE ? OR is_active = 1 ORDER BY order_number, id", Number(includeInactive))
    .map((row) => ({
      id: row.id, indicatorName: row.indicator_name, description: row.description, maxScale: row.max_scale,
      scaleLabels: JSON.parse(row.scale_labels), isActive: Boolean(row.is_active),
    }));
}

export function getKnowledgeBank(type?: "pre_test" | "post_test"): AssessmentQuestion[] {
  ensureCatalogSeeded();
  const rows = all<{
    id: string; question_text: string; order_number: number; points: number;
    assessment_type: NonNullable<AssessmentQuestion["assessmentType"]>; is_active: number;
  }>(`SELECT * FROM assessment_questions
    WHERE (? IS NULL OR (is_active = 1 AND assessment_type IN (?, 'both'))) ORDER BY order_number, id`, type ?? null, type ?? null);
  return rows.map((row) => ({
    id: row.id, questionText: row.question_text, orderNumber: row.order_number, points: row.points,
    assessmentType: row.assessment_type, isActive: Boolean(row.is_active),
    options: all<OptionRow>("SELECT id, option_text AS text, is_correct FROM assessment_options WHERE question_id = ? ORDER BY text, id", row.id)
      .map((option) => ({ id: option.id, text: option.text, isCorrect: Boolean(option.is_correct) })),
  }));
}

export function getLevels(participantId: string | null = null, includeInactive = false): GameLevel[] {
  ensureCatalogSeeded();
  return all<{
    id: string; slug: GameLevel["slug"]; title: string; description: string; order_number: number; passing_score: number;
    is_active: number; is_completed: number | null; best_score: number | null; attempts_count: number | null;
  }>(`SELECT l.*, p.is_completed, p.best_score, p.attempts_count FROM levels l
      LEFT JOIN participant_progress p ON p.level_id = l.id AND p.participant_id = ?
      WHERE ? OR l.is_active = 1 ORDER BY l.order_number`, participantId, Number(includeInactive))
    .map((row) => ({
      id: row.id, slug: row.slug, title: row.title, description: row.description,
      subtitle: `Misi ${row.order_number}`, orderNumber: row.order_number, passingScore: row.passing_score,
      isActive: Boolean(row.is_active), isCompleted: Boolean(row.is_completed), isUnlocked: false,
      bestScore: row.best_score ?? 0, attemptsCount: row.attempts_count ?? 0,
    }));
}

export function getQuizContent(slug: "kenali-balita", includeInactive?: boolean): ToddlerProfileScenario[];
export function getQuizContent(slug: "solve-challenge", includeInactive?: boolean): ChallengeScenario[];
export function getQuizContent(slug: QuizLevel, includeInactive?: boolean): (ToddlerProfileScenario | ChallengeScenario)[];
export function getQuizContent(slug: QuizLevel, includeInactive = false): (ToddlerProfileScenario | ChallengeScenario)[] {
  ensureCatalogSeeded();
  const rows = all<{
    id: string; question_text: string; explanation: string; points: number; is_active: number;
    title: string | null; illustration_url: string | null; profile_data: string | null;
  }>(`SELECT q.*, s.title, s.illustration_url, s.profile_data FROM questions q
      JOIN levels l ON l.id = q.level_id LEFT JOIN game_scenarios s ON s.id = q.scenario_id
      WHERE l.slug = ? AND (? OR (l.is_active = 1 AND q.is_active = 1))
      ORDER BY q.order_number, q.id`, slug, Number(includeInactive));

  return rows.flatMap<ToddlerProfileScenario | ChallengeScenario>((row) => {
    const options = all<OptionRow>("SELECT id, answer_text AS text, is_correct FROM answer_options WHERE question_id = ? ORDER BY text, id", row.id)
      .map((option) => ({ id: option.id, text: option.text, isCorrect: Boolean(option.is_correct) }));
    if (!includeInactive && (options.length < 2 || options.filter((option) => option.isCorrect).length !== 1)) return [];
    const details = JSON.parse(row.profile_data ?? "{}") as Partial<ToddlerProfileScenario & ChallengeScenario>;
    const common = { id: row.id, points: row.points, explanation: row.explanation, isActive: Boolean(row.is_active), options };
    return slug === "kenali-balita" ? [{
      ...common, question: row.question_text, childName: details.childName ?? row.title ?? "Profil balita",
      ageLabel: details.ageLabel ?? "", avatarKey: row.illustration_url ?? "", eatingHabits: details.eatingHabits ?? "",
      favoriteFoods: details.favoriteFoods ?? [], dislikedFoods: details.dislikedFoods ?? [], feedingDifficulties: details.feedingDifficulties ?? "",
    }] : [{
      ...common, title: row.title ?? "Tantangan makan", situation: row.question_text,
      topicTag: details.topicTag ?? "Pemberian makan", illustrationKey: row.illustration_url ?? "",
    }];
  });
}

export function publicQuizQuestion<T extends { options: QuizOption[]; explanation: string }>(
  { options, explanation, ...publicQuestion }: T
): Omit<T, "options" | "explanation"> & { options: Pick<QuizOption, "id" | "text">[] } {
  void explanation;
  return { ...publicQuestion, options: options.map(({ id, text }) => ({ id, text })) };
}
