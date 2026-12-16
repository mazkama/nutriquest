"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getServerAuthContext } from "@/lib/auth/session";
import {
  getArticles, getFoods, getKnowledgeBank, getLevels, getPlateRule, getPortions, getQuizContent, getSkillIndicators,
} from "@/lib/content/catalog";
import { all, one, transaction, write } from "@/lib/db/core";
import { ensureCatalogSeeded } from "@/lib/db/seed";
import { passwordHash } from "@/lib/auth/password";
import { mealPlans, participantReports, skillRecords } from "@/lib/db/participants";
import {
  createStaffAccountSchema, flowSettingsSchema, importAssessmentQuestionsSchema, deleteContentSchema, setPasswordSchema, updateLevelConfigSchema, updateUserRoleSchema, upsertArticleSchema,
  upsertAssessmentQuestionSchema, upsertFoodItemSchema, upsertGameQuestionSchema,
  upsertPlateRuleSchema, upsertPortionSchema, upsertSkillIndicatorSchema,
} from "@/lib/validations/admin";
import { newCode } from "@/lib/auth/participant-account";
import { questionKey } from "@/lib/assessment/import";
import { saveFlowSettings } from "@/lib/db/settings";
import type { UserRole } from "@/types";

async function adminSession() {
  const actor = await getServerAuthContext();
  if (actor?.role !== "admin") return null;
  ensureCatalogSeeded();
  return actor;
}

function failure(message = "Akses khusus administrator.") {
  return { ok: false as const, message, data: undefined };
}

function success<T>(data: T, message = "Perubahan disimpan.") {
  return { ok: true as const, data, message };
}

/** Errors whose message is safe and useful to show to the admin. */
class UserError extends Error {}

function save<T>(operation: () => T) {
  try {
    const result = transaction(operation);
    revalidatePath("/", "layout");
    return success(result);
  } catch (error) {
    if (error instanceof UserError) return failure(error.message);
    console.error("Penyimpanan SQLite gagal", error);
    return failure("Gagal menyimpan perubahan. Periksa data dan coba lagi.");
  }
}

export async function getAdminCatalogAction() {
  if (!await adminSession()) return failure();
  return success({
    levels: getLevels(null, true), toddlers: getQuizContent("kenali-balita", true),
    challenges: getQuizContent("solve-challenge", true), rule: getPlateRule(),
    articles: getArticles(undefined, true), foods: getFoods(true), portions: getPortions(),
    questions: getKnowledgeBank(), indicators: getSkillIndicators(true),
  }, "Katalog dimuat.");
}

export async function getAdminUsersAction() {
  if (!await adminSession()) return failure();
  return success(all<{ id: string; fullName: string; role: UserRole; email: string; participantCode: string | null }>(
    `SELECT p.id, p.full_name AS fullName, p.role, p.email, u.participant_code AS participantCode
     FROM profiles p LEFT JOIN participants u ON u.profile_id = p.id ORDER BY p.role, p.full_name, p.id`
  ), "Akun dimuat.");
}

export async function updateUserRoleAction(input: unknown) {
  const actor = await adminSession();
  if (!actor) return failure();
  const parsed = updateUserRoleSchema.safeParse(input);
  if (!parsed.success) return failure("Peran tidak valid.");
  const { profileId, role } = parsed.data;
  if (profileId === actor.userId && role !== "admin") return failure("Gunakan akun admin lain untuk mengubah peran ini.");
  return save(() => {
    const current = one<{ role: UserRole }>("SELECT role FROM profiles WHERE id=?", profileId);
    if (!current) throw new UserError("Akun tidak ditemukan.");
    if (role === current.role) return;
    write("UPDATE profiles SET role=? WHERE id=?", role, profileId);
    write("DELETE FROM sessions WHERE profile_id=?", profileId);
    write("DELETE FROM password_resets WHERE profile_id=?", profileId);
    write(`DELETE FROM facilitator_participants WHERE facilitator_id=? OR
      participant_id IN (SELECT id FROM participants WHERE profile_id=?)`, profileId, profileId);
    if (role === "participant" && !one("SELECT 1 FROM participants WHERE profile_id=?", profileId)) {
      // Same NQ-XXXXXX format as sign-up, so the account can actually log in with its code.
      let code = newCode();
      while (one("SELECT 1 FROM participants WHERE participant_code=?", code)) code = newCode();
      write("INSERT INTO participants VALUES (?, ?, ?, NULL)", randomUUID(), profileId, code);
    }
  });
}

export async function updateLevelConfigAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = updateLevelConfigSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  return save(() => {
    const result = write("UPDATE levels SET title=?, description=?, passing_score=?, is_active=? WHERE id=?",
      row.title, row.description, row.passingScore, Number(row.isActive), row.id);
    if (!result.changes) throw new Error("Misi tidak ditemukan.");
  });
}

function saveOptions(kind: "game" | "assessment", question: string,
  options: { id?: string; text: string; isCorrect: boolean }[]) {
  const table = kind === "game" ? "answer_options" : "assessment_options";
  const column = kind === "game" ? "answer_text" : "option_text";
  const kept = new Set<string>();
  for (const option of options) {
    const id = option.id || randomUUID();
    if (kept.has(id)) throw new Error("Pilihan ganda.");
    kept.add(id);
    const updated = write(`INSERT INTO ${table} VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET ${column}=excluded.${column}, is_correct=excluded.is_correct
      WHERE question_id=excluded.question_id`, id, question, option.text, Number(option.isCorrect));
    if (!updated.changes) throw new Error("Pilihan tidak sesuai.");
  }
  for (const row of all<{ id: string }>(`SELECT id FROM ${table} WHERE question_id=?`, question)) {
    if (!kept.has(row.id)) write(`DELETE FROM ${table} WHERE id=?`, row.id);
  }
}

export async function upsertGameQuestionAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertGameQuestionSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  const id = row.id || randomUUID();
  return save(() => {
    const level = one<{ id: string }>("SELECT id FROM levels WHERE slug=?", row.levelSlug)!;
    const previous = one<{ scenario_id: string | null; level_id: string }>(
      "SELECT scenario_id, level_id FROM questions WHERE id=?", id);
    if (previous && previous.level_id !== level.id) throw new Error("Misi tidak sesuai.");
    let scenarioId = previous?.scenario_id ?? null;
    if (row.scenario) {
      scenarioId ??= randomUUID();
      write(`INSERT INTO game_scenarios VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET
        title=excluded.title, illustration_url=excluded.illustration_url, profile_data=excluded.profile_data`,
        scenarioId, level.id, row.scenario.title, row.scenario.illustration ?? null, JSON.stringify(row.scenario.details));
    }
    write(`INSERT INTO questions VALUES (?, ?, ?, ?, ?, ?, (SELECT coalesce(max(order_number),0)+1 FROM questions WHERE level_id=?), ?)
      ON CONFLICT(id) DO UPDATE SET scenario_id=excluded.scenario_id, question_text=excluded.question_text,
      explanation=excluded.explanation, points=excluded.points, is_active=excluded.is_active`,
      id, level.id, scenarioId, row.questionText, row.explanation, row.points, level.id, Number(row.isActive));
    saveOptions("game", id, row.options);
    return { id };
  });
}

export async function upsertAssessmentQuestionAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertAssessmentQuestionSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  const id = row.id || randomUUID();
  return save(() => {
    write(`INSERT INTO assessment_questions VALUES (?, ?, ?, (SELECT coalesce(max(order_number),0)+1 FROM assessment_questions), ?, ?)
      ON CONFLICT(id) DO UPDATE SET assessment_type=excluded.assessment_type, question_text=excluded.question_text,
      points=excluded.points, is_active=excluded.is_active`, id, row.assessmentType, row.questionText, row.points, Number(row.isActive));
    saveOptions("assessment", id, row.options);
    return getKnowledgeBank().find((question) => question.id === id)!;
  });
}

/** Saves many new assessment questions at once; all or nothing. Duplicates of existing questions are rejected. */
export async function importAssessmentQuestionsAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = importAssessmentQuestionsSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    const index = issue.path[1];
    return failure(typeof index === "number" ? `Soal ke-${index + 1}: ${issue.message}` : issue.message);
  }
  return save(() => {
    const existing = new Set(all<{ question_text: string }>("SELECT question_text FROM assessment_questions")
      .map((row) => questionKey(row.question_text)));
    for (const row of parsed.data.questions) {
      const key = questionKey(row.questionText);
      if (existing.has(key)) throw new UserError(`Soal sudah ada: "${row.questionText.slice(0, 60)}". Tidak ada yang disimpan.`);
      existing.add(key);
      const id = randomUUID();
      write(`INSERT INTO assessment_questions VALUES (?, ?, ?, (SELECT coalesce(max(order_number),0)+1 FROM assessment_questions), ?, 1)`,
        id, row.assessmentType, row.questionText, row.points);
      saveOptions("assessment", id, row.options);
    }
    return { count: parsed.data.questions.length, questions: getKnowledgeBank() };
  });
}

export async function upsertPlateRuleAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertPlateRuleSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  return save(() => {
    write("UPDATE plate_evaluation_rules SET is_active=0 WHERE is_active=1");
    write(`INSERT INTO plate_evaluation_rules VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(id) DO UPDATE SET rule_name=excluded.rule_name, required_categories=excluded.required_categories,
      min_categories_count=excluded.min_categories_count, feedback_template_success=excluded.feedback_template_success,
      feedback_template_incomplete=excluded.feedback_template_incomplete, reference_note=excluded.reference_note,
      is_active=1, updated_at=excluded.updated_at`, row.id || randomUUID(), row.ruleName,
      JSON.stringify([...new Set(row.requiredCategories)]), row.minCategoriesCount, row.feedbackSuccess,
      row.feedbackIncomplete, row.referenceNote, new Date().toISOString());
    return getPlateRule()!;
  });
}

export async function upsertFoodItemAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertFoodItemSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  const id = row.id || randomUUID();
  return save(() => {
    write(`INSERT INTO food_items VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, category=excluded.category, image_url=excluded.image_url, description=excluded.description,
      default_portion_hint=excluded.default_portion_hint, is_active=excluded.is_active`,
      id, row.name, row.category, row.illustrationKey, row.description, row.defaultPortionHint, Number(row.isActive));
    return { ...row, id };
  });
}

export async function upsertPortionAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertPortionSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  const id = row.id || randomUUID();
  return save(() => {
    write(`INSERT INTO portion_guidelines VALUES (?, ?, ?, ?, ?, 1)
      ON CONFLICT(id) DO UPDATE SET toddler_age_group=excluded.toddler_age_group, category=excluded.category,
      recommended_portion_text=excluded.recommended_portion_text, reference_note=excluded.reference_note`,
      id, row.ageGroup, row.category, row.recommendedPortionText, row.referenceNote);
    return { ...row, id };
  });
}

export async function upsertArticleAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertArticleSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  const id = row.id || randomUUID();
  return save(() => {
    write(`INSERT INTO educational_materials VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, title=excluded.title, summary=excluded.summary,
      content=excluded.content, category=excluded.category, source_reference=excluded.source_reference,
      is_published=excluded.is_published, published_at=excluded.published_at`,
      id, row.slug, row.title, row.summary, row.content, row.category, row.sourceReference,
      Number(row.isPublished), row.isPublished ? new Date().toISOString() : null);
    return getArticles(row.slug, true)[0]!;
  });
}

export async function deleteArticleAction(id: string) {
  if (!await adminSession()) return failure();
  return save(() => {
    if (!write("DELETE FROM educational_materials WHERE id=?", id).changes) throw new Error("Artikel tidak ditemukan.");
  });
}

export async function upsertSkillIndicatorAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = upsertSkillIndicatorSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const row = parsed.data;
  const id = row.id || randomUUID();
  const scaleLabels = row.scaleLabels ?? Array.from({ length: row.maxScale }, (_, i) => "Skala " + (i + 1));
  if (scaleLabels.length !== row.maxScale) return failure("Lengkapi semua label skala.");
  return save(() => {
    write(`INSERT INTO skill_indicators VALUES (?, ?, ?, ?, ?, (SELECT coalesce(max(order_number),0)+1 FROM skill_indicators), ?)
      ON CONFLICT(id) DO UPDATE SET indicator_name=excluded.indicator_name, description=excluded.description,
      max_scale=excluded.max_scale, scale_labels=excluded.scale_labels, is_active=excluded.is_active`,
      id, row.indicatorName, row.description, row.maxScale, JSON.stringify(scaleLabels), Number(row.isActive));
    return { ...row, id, scaleLabels };
  });
}

export async function getStaffParticipantReportsAction() {
  const actor = await getServerAuthContext();
  return { rows: actor ? participantReports(actor) : [] };
}

export async function getParticipantDetailAction(participantId: string) {
  const actor = await getServerAuthContext();
  const participant = actor && typeof participantId === "string" ? participantReports(actor, participantId)[0] : null;
  return participant
    ? { participant, mealPlans: mealPlans(participant.id), skillRecords: skillRecords(participant) }
    : { participant: null, mealPlans: [], skillRecords: [] };
}

/** Content kinds an admin can delete, with the table and whether it can be soft-disabled. */
const CONTENT_TABLES = {
  article: { table: "educational_materials", inactive: "is_published=0", label: "Artikel" },
  food: { table: "food_items", inactive: "is_active=0", label: "Bahan pangan" },
  portion: { table: "portion_guidelines", inactive: "is_active=0", label: "Panduan porsi" },
  game_question: { table: "questions", inactive: "is_active=0", label: "Skenario" },
  assessment_question: { table: "assessment_questions", inactive: "is_active=0", label: "Soal" },
  indicator: { table: "skill_indicators", inactive: "is_active=0", label: "Indikator" },
} as const;

/**
 * Deletes a content row. If participant history still references it (foreign key),
 * the row is deactivated instead so recorded results stay intact.
 */
export async function deleteContentAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = deleteContentSchema.safeParse(input);
  if (!parsed.success) return failure("Data yang dihapus tidak valid.");
  const { kind, id } = parsed.data;
  const { table, inactive, label } = CONTENT_TABLES[kind];
  try {
    const deleted = transaction(() => {
      const scenario = kind === "game_question"
        ? one<{ scenario_id: string | null }>("SELECT scenario_id FROM questions WHERE id=?", id)?.scenario_id : null;
      const changes = write(`DELETE FROM ${table} WHERE id=?`, id).changes;
      if (scenario && !one("SELECT 1 FROM questions WHERE scenario_id=?", scenario)) {
        write("DELETE FROM game_scenarios WHERE id=?", scenario);
      }
      return changes;
    });
    revalidatePath("/", "layout");
    return deleted ? success({ id, deactivated: false }, `${label} dihapus.`) : failure(`${label} tidak ditemukan.`);
  } catch {
    // Still referenced by participant answers or plans: keep the row, hide it.
    try {
      transaction(() => write(`UPDATE ${table} SET ${inactive} WHERE id=?`, id));
      revalidatePath("/", "layout");
      return success({ id, deactivated: true },
        `${label} sudah dipakai di riwayat peserta, jadi dinonaktifkan (disembunyikan), bukan dihapus permanen.`);
    } catch (error) {
      console.error("Penghapusan konten gagal", error);
      return failure(`${label} gagal dihapus.`);
    }
  }
}

export async function createStaffAccountAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = createStaffAccountSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const { fullName, email, password, role } = parsed.data;
  const hash = await passwordHash(password);
  const id = randomUUID();
  return save(() => {
    const created = write(`INSERT INTO profiles (id, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(email) DO NOTHING`, id, fullName, email, hash, role);
    if (!created.changes) throw new UserError("Email sudah terdaftar.");
    return { id, fullName, role };
  });
}

export async function setUserPasswordAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = setPasswordSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  const hash = await passwordHash(parsed.data.password);
  return save(() => {
    const target = one<{ role: UserRole; password_hash: string }>("SELECT role, password_hash FROM profiles WHERE id=?", parsed.data.profileId);
    if (!target) throw new UserError("Akun tidak ditemukan.");
    if (target.role === "participant") throw new UserError("Peserta masuk dengan kode, tidak memakai kata sandi.");
    write("UPDATE profiles SET password_hash=? WHERE id=?", hash, parsed.data.profileId);
    write("DELETE FROM sessions WHERE profile_id=?", parsed.data.profileId);
  });
}

export async function deleteUserAction(profileId: unknown) {
  const actor = await adminSession();
  if (!actor) return failure();
  if (typeof profileId !== "string" || !profileId) return failure("Akun tidak valid.");
  if (profileId === actor.userId) return failure("Akun yang sedang dipakai tidak bisa dihapus.");
  try {
    const changes = transaction(() => write("DELETE FROM profiles WHERE id=?", profileId).changes);
    revalidatePath("/", "layout");
    return changes ? success({ id: profileId }, "Akun dan seluruh datanya dihapus.") : failure("Akun tidak ditemukan.");
  } catch {
    return failure("Akun ini sudah pernah menilai keterampilan peserta, jadi tidak bisa dihapus. Ubah perannya saja bila perlu.");
  }
}

export async function saveFlowSettingsAction(input: unknown) {
  if (!await adminSession()) return failure();
  const parsed = flowSettingsSchema.safeParse(input);
  if (!parsed.success) return failure(parsed.error.issues[0]!.message);
  saveFlowSettings(parsed.data);
  return success(parsed.data, "Syarat post-test disimpan. Berlaku langsung untuk semua peserta.");
}
