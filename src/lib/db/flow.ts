import "server-only";

import { getLevels } from "@/lib/content/catalog";
import { computePostTestGate } from "@/lib/game/flow-rules";
import { all, one } from "./core";
import { getFlowSettings } from "./settings";

/**
 * Status of the participant journey: pre-test → missions (played in rounds) → post-test → results.
 * The post-test opens after `minRounds` full playthroughs and `delayHours` after round 1 ended.
 */
export function participantFlow(participantId: string) {
  const taken = (type: "pre_test" | "post_test") =>
    Boolean(one("SELECT 1 FROM assessment_sessions WHERE participant_id=? AND assessment_type=? LIMIT 1", participantId, type));
  const levels = getLevels(participantId);
  const counts = new Map(all<{ level_id: string; n: number }>(
    `SELECT level_id, count(*) AS n FROM game_sessions
     WHERE participant_id = ? AND status = 'completed' GROUP BY level_id`, participantId
  ).map((row) => [row.level_id, row.n]));
  const activeIds = new Set(levels.map((level) => level.id));
  const firstDone = all<{ level_id: string; first_completed_at: string | null }>(
    "SELECT level_id, first_completed_at FROM participant_progress WHERE participant_id = ?", participantId
  ).filter((row) => activeIds.has(row.level_id));
  const levelsDone = levels.length > 0 && levels.every((level) => level.isCompleted);
  const firstAllDoneAt = levelsDone
    ? firstDone.map((row) => row.first_completed_at).filter((at): at is string => Boolean(at)).sort().at(-1) ?? null
    : null;
  const settings = getFlowSettings();
  const gate = computePostTestGate(
    levels.map((level) => Math.max(counts.get(level.id) ?? 0, level.isCompleted ? 1 : 0)),
    firstAllDoneAt,
    settings
  );
  const hasPreTest = taken("pre_test");
  return {
    hasPreTest,
    hasPostTest: taken("post_test"),
    levelsDone,
    settings,
    gate,
    postTestOpen: hasPreTest && gate.open,
    /** Times each mission (by slug) was passed, for "Selesai 2×" labels and picking the next mission. */
    completions: Object.fromEntries(levels.map((level) => [level.slug, counts.get(level.id) ?? (level.isCompleted ? 1 : 0)])),
  };
}

export type ParticipantFlow = ReturnType<typeof participantFlow>;
