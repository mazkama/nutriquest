/** Pure rules for when the post-test opens; kept free of database code so it can be unit-tested. */

export interface FlowSettings {
  /** Full playthroughs of all missions needed before the post-test. */
  minRounds: number;
  /** Hours to wait after the first time all missions were finished. */
  delayHours: number;
}

export const DEFAULT_FLOW_SETTINGS: FlowSettings = { minRounds: 2, delayHours: 24 };

export interface PostTestGate {
  /** Completed full playthroughs (each mission finished at least this many times). */
  rounds: number;
  /** Round the participant is working on now, capped at minRounds. */
  currentRound: number;
  /** Missions finished in the current round. */
  currentRoundDone: number;
  missionCount: number;
  roundsMet: boolean;
  /** When the waiting period ends; null until every mission was finished once. */
  opensAt: string | null;
  waitMet: boolean;
  open: boolean;
}

/**
 * @param completions how many times each active mission was passed (one entry per mission)
 * @param firstAllDoneAt ISO time the last mission was first finished, i.e. when round 1 ended
 */
export function computePostTestGate(
  completions: number[],
  firstAllDoneAt: string | null,
  settings: FlowSettings,
  now: Date = new Date()
): PostTestGate {
  const missionCount = completions.length;
  const rounds = missionCount ? Math.min(...completions) : 0;
  const roundsMet = missionCount > 0 && rounds >= settings.minRounds;
  const currentRound = Math.min(rounds + 1, Math.max(settings.minRounds, 1));
  const currentRoundDone = completions.filter((count) => count >= currentRound).length;
  const opensAt = firstAllDoneAt
    ? new Date(new Date(firstAllDoneAt).getTime() + settings.delayHours * 3_600_000).toISOString()
    : null;
  const waitMet = opensAt !== null && now.getTime() >= new Date(opensAt).getTime();
  return { rounds, currentRound, currentRoundDone, missionCount, roundsMet, opensAt, waitMet, open: roundsMet && waitMet };
}

/** Serializable journey state handed from server pages to client views. */
export interface Journey {
  hasPreTest: boolean;
  hasPostTest: boolean;
  postTestOpen: boolean;
  settings: FlowSettings;
  gate: PostTestGate;
  completions: Record<string, number>;
}

/** "Selasa, 16 Desember pukul 08.00 WIB" in the participants' time zone. */
export function formatOpensAt(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
  }).format(new Date(iso)) + " WIB";
}
