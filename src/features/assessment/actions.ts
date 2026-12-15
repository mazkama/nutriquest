"use server";

import { randomUUID } from "node:crypto";
import { evaluateKnowledgeAssessment, evaluateSkillAssessmentItems } from "@/lib/assessment/engine";
import { getServerAuthContext } from "@/lib/auth/session";
import { getKnowledgeBank, getSkillIndicators } from "@/lib/content/catalog";
import { participantFlow } from "@/lib/db/flow";
import { all, transaction, write } from "@/lib/db/core";
import { participantReports } from "@/lib/db/participants";
import { submitKnowledgeAssessmentSchema, submitSkillAssessmentSchema } from "@/lib/validations/assessment";
import type { AssessmentSummary, SkillAssessmentRecord } from "@/types";

type AssessmentType = AssessmentSummary["type"];
export interface PublicAssessmentQuestion {
  id: string;
  orderNumber: number;
  questionText: string;
  points: number;
  options: { id: string; text: string }[];
}

export async function getKnowledgeQuestionsAction(type: AssessmentType) {
  const session = await getServerAuthContext();
  if (!session?.participantId || (type !== "pre_test" && type !== "post_test")) return { questions: [] };
  const questions = getKnowledgeBank(type).map((question) => ({
    ...question, options: question.options.map(({ id, text }) => ({ id, text })),
  }));
  return { questions };
}

export async function getAssessmentSnapshotAction() {
  const session = await getServerAuthContext();
  const history = session?.participantId ? all<AssessmentSummary>(`
    SELECT assessment_type AS type, total_score AS totalScore, correct_count AS correctCount,
      total_questions AS totalQuestions, completed_at AS completedAt
    FROM assessment_sessions WHERE participant_id=? ORDER BY completed_at DESC, rowid DESC`, session.participantId) : [];
  // The first attempt is the official result; history is newest first, so take the last match.
  return {
    history,
    preTest: history.findLast((row) => row.type === "pre_test") ?? null,
    postTest: history.findLast((row) => row.type === "post_test") ?? null,
  };
}

export async function submitKnowledgeAssessmentAction(input: unknown): Promise<{
  ok: boolean; message?: string; summary?: AssessmentSummary;
}> {
  const parsed = submitKnowledgeAssessmentSchema.safeParse(input);
  const participantId = (await getServerAuthContext())?.participantId;
  if (!participantId || !parsed.success) return { ok: false, message: "Sesi atau jawaban tidak valid." };
  const { assessmentType, answers } = parsed.data;
  const flow = participantFlow(participantId);
  if (assessmentType === "pre_test" && flow.hasPreTest) {
    return { ok: false, message: "Pre-test sudah dikerjakan. Hasil pertama disimpan sebagai nilai awal." };
  }
  if (assessmentType === "post_test") {
    if (flow.hasPostTest) return { ok: false, message: "Post-test sudah dikerjakan." };
    if (!flow.postTestOpen) {
      return {
        ok: false,
        message: `Post-test terbuka setelah pre-test, ${flow.settings.minRounds} putaran penuh kelima misi, dan ${flow.settings.delayHours} jam sejak putaran pertama selesai.`,
      };
    }
  }
  const bank = getKnowledgeBank(assessmentType);
  if (!bank.length || bank.some((q) => !q.options.some((o) => o.id === answers[q.id]))) {
    return { ok: false, message: "Lengkapi jawaban atau muat ulang soal." };
  }
  const evaluated = evaluateKnowledgeAssessment(bank.map((q) => ({
    id: q.id, points: q.points, correctOptionId: q.options.find((o) => o.isCorrect)!.id,
  })), answers);
  const summary = {
    type: assessmentType, totalScore: evaluated.percentageScore, correctCount: evaluated.correctCount,
    totalQuestions: evaluated.totalQuestions, completedAt: new Date().toISOString(),
  };
  transaction(() => {
    const id = randomUUID();
    write("INSERT INTO assessment_sessions VALUES (?, ?, ?, ?, ?, ?, ?)", id, participantId,
      assessmentType, summary.totalScore, summary.correctCount, summary.totalQuestions, summary.completedAt);
    for (const answer of evaluated.answerResults) {
      write("INSERT INTO assessment_answers VALUES (?, ?, ?, ?)", id, answer.questionId,
        answer.selectedOptionId, Number(answer.isCorrect));
    }
  });
  return { ok: true, summary };
}

export async function submitSkillAssessmentAction(input: unknown): Promise<{
  ok: boolean; message?: string; record?: SkillAssessmentRecord;
}> {
  const parsed = submitSkillAssessmentSchema.safeParse(input);
  const staff = await getServerAuthContext();
  if (!parsed.success || !staff) return { ok: false, message: "Sesi atau nilai tidak valid." };
  const { participantId, items, notes } = parsed.data;
  const [participant] = participantReports(staff, participantId);
  if (!participant) return { ok: false, message: "Peserta di luar penugasan Anda." };
  const indicators = getSkillIndicators();
  const scores = new Map(items.map((item) => [item.indicatorId, item.score]));
  if (!indicators.length || items.length !== indicators.length || indicators.some((indicator) => {
    const score = scores.get(indicator.id);
    return !score || !Number.isInteger(score) || score > indicator.maxScale;
  })) return { ok: false, message: "Lengkapi nilai sesuai skala setiap indikator." };
  const result = evaluateSkillAssessmentItems(indicators, items);
  const id = randomUUID();
  const assessedAt = new Date().toISOString();
  transaction(() => {
    write("INSERT INTO skill_assessments VALUES (?, ?, ?, ?, ?, ?)", id, participantId, staff.userId,
      result.totalScore, notes.trim(), assessedAt);
    result.validatedItems.forEach((item, index) => {
      write("INSERT INTO skill_assessment_items VALUES (?, ?, ?, ?, ?, ?)", id,
        item.indicatorId, item.indicatorName, item.score, indicators[index]!.maxScale, item.notes ?? null);
    });
  });
  return { ok: true, record: {
    id, participantId, participantCode: participant.participantCode, participantName: participant.fullName,
    facilitatorName: staff.fullName, assessedAt, notes: notes.trim(), items: result.validatedItems,
    totalScore: result.totalScore, maxPossibleScore: result.maxPossibleScore,
  } };
}
