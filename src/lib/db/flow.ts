import "server-only";

import { getLevels } from "@/lib/content/catalog";
import { one } from "./core";

/** Status of the fixed participant flow: pre-test → levels 1–5 → post-test → final results. */
export function participantFlow(participantId: string) {
  const taken = (type: "pre_test" | "post_test") =>
    Boolean(one("SELECT 1 FROM assessment_sessions WHERE participant_id=? AND assessment_type=? LIMIT 1", participantId, type));
  const levels = getLevels(participantId);
  return {
    hasPreTest: taken("pre_test"),
    hasPostTest: taken("post_test"),
    levelsDone: levels.length > 0 && levels.every((level) => level.isCompleted),
  };
}
