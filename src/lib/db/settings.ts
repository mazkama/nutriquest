import "server-only";

import { DEFAULT_FLOW_SETTINGS, type FlowSettings } from "@/lib/game/flow-rules";
import { all, write } from "./core";

const KEYS = { minRounds: "post_test_min_rounds", delayHours: "post_test_delay_hours" } as const;

/** Post-test requirements, falling back to the defaults until an admin changes them. */
export function getFlowSettings(): FlowSettings {
  const rows = all<{ key: string; value: string }>(
    "SELECT key, value FROM app_settings WHERE key IN (?, ?)", KEYS.minRounds, KEYS.delayHours
  );
  const value = (key: string, fallback: number) => {
    const raw = Number(rows.find((row) => row.key === key)?.value);
    return Number.isInteger(raw) && raw >= 0 ? raw : fallback;
  };
  return {
    minRounds: Math.max(1, value(KEYS.minRounds, DEFAULT_FLOW_SETTINGS.minRounds)),
    delayHours: value(KEYS.delayHours, DEFAULT_FLOW_SETTINGS.delayHours),
  };
}

export function saveFlowSettings(settings: FlowSettings) {
  for (const [field, key] of Object.entries(KEYS) as [keyof FlowSettings, string][]) {
    write(`INSERT INTO app_settings VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      key, String(settings[field]));
  }
}
