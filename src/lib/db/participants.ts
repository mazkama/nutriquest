import "server-only";
import { all } from "./core";
import type { AuthenticatedContext } from "@/lib/auth/session";
import type { MealPlan, MealPlanItem, SkillAssessmentRecord, StaffParticipantSummary } from "@/types";

export function participantReports(actor: AuthenticatedContext, id?: string) {
  if (actor.role === "participant") return [];
  return all<StaffParticipantSummary>(`
    SELECT p.id, u.id AS profileId, u.full_name AS fullName, p.participant_code AS participantCode,
      p.toddler_age_group AS toddlerAgeGroup,
      (SELECT count(*) FROM participant_progress WHERE participant_id=p.id AND is_completed=1) AS completedLevels,
      (SELECT coalesce(sum(score),0) FROM game_sessions WHERE participant_id=p.id AND points_awarded=1) AS totalPoints,
      (SELECT total_score FROM assessment_sessions WHERE participant_id=p.id AND assessment_type='pre_test'
        ORDER BY completed_at, rowid LIMIT 1) AS preTestScore,
      (SELECT total_score FROM assessment_sessions WHERE participant_id=p.id AND assessment_type='post_test'
        ORDER BY completed_at, rowid LIMIT 1) AS postTestScore
    FROM participants p JOIN profiles u ON u.id=p.profile_id
    WHERE u.role='participant' AND (? IS NULL OR p.id=?)
      AND (?='admin' OR EXISTS (SELECT 1 FROM facilitator_participants f WHERE f.participant_id=p.id AND f.facilitator_id=?))
    ORDER BY u.full_name, p.id`, id ?? null, id ?? null, actor.role, actor.userId);
}

export function mealPlans(participantId: string): MealPlan[] {
  const plans = all<Omit<MealPlan, "items">>(`
    SELECT id, plan_name AS planName, toddler_age_group AS toddlerAgeGroup, updated_at AS updatedAt
    FROM meal_plans WHERE participant_id=? ORDER BY updated_at DESC`, participantId);
  return plans.map((plan) => ({
    ...plan,
    items: all<MealPlanItem>(`
      SELECT i.id, i.meal_time AS mealTime, i.food_item_id AS foodItemId, f.name AS foodName,
        i.portion_description AS portionDescription FROM meal_plan_items i JOIN food_items f ON f.id=i.food_item_id
      WHERE i.meal_plan_id=? ORDER BY i.rowid`, plan.id),
  }));
}

export function skillRecords(participant: StaffParticipantSummary): SkillAssessmentRecord[] {
  const records = all<Pick<SkillAssessmentRecord, "id" | "facilitatorName" | "totalScore" | "notes" | "assessedAt">>(`
    SELECT s.id, p.full_name AS facilitatorName, s.total_score AS totalScore, s.notes, s.assessed_at AS assessedAt
    FROM skill_assessments s JOIN profiles p ON s.facilitator_id=p.id
    WHERE participant_id=? ORDER BY assessed_at DESC`, participant.id);
  return records.map((record) => {
    const items = all<SkillAssessmentRecord["items"][number] & { maxScale: number }>(`
      SELECT indicator_id AS indicatorId, indicator_name AS indicatorName, score, notes, max_scale AS maxScale
      FROM skill_assessment_items WHERE assessment_id=? ORDER BY rowid`, record.id);
    return {
      ...record, participantId: participant.id, participantName: participant.fullName,
      participantCode: participant.participantCode, items,
      maxPossibleScore: items.reduce((total, item) => total + item.maxScale, 0),
    };
  });
}
