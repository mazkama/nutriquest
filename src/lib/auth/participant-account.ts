import "server-only";

import { randomInt, randomUUID } from "node:crypto";
import { issueToken } from "@/lib/auth/session";
import { one, transaction, write } from "@/lib/db/core";
import type { ToddlerAgeGroup } from "@/types";

/** Code-only participant accounts have no usable password; this marker never matches a scrypt hash. */
export const CODE_ONLY_PASSWORD = "kode-peserta";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const LOGIN_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function newCode() {
  return `NQ-${Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;
}

/** Creates a participant with a fresh unique code and QR token. Returns null if no unique code was found. */
export function createParticipantAccount(fullName: string, toddlerAgeGroup: ToddlerAgeGroup) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    const profileId = randomUUID();
    const participantId = randomUUID();
    const created = transaction(() => {
      if (one("SELECT 1 FROM participants WHERE participant_code = ?", code)) return false;
      write("INSERT INTO profiles (id, full_name, email, password_hash) VALUES (?, ?, ?, ?)",
        profileId, fullName, `${code.toLowerCase()}@peserta.nutriquest.local`, CODE_ONLY_PASSWORD);
      write("INSERT INTO participants VALUES (?, ?, ?, ?)", participantId, profileId, code, toddlerAgeGroup);
      write("INSERT INTO participant_login_tokens VALUES (?, ?, ?)", participantId, issueToken(), new Date().toISOString());
      return true;
    });
    if (created) return { profileId, participantId, code };
  }
  return null;
}

/** The participant's current QR token, created on first use for accounts made before QR login existed. */
export function ensureLoginToken(participantId: string) {
  const existing = one<{ token: string }>("SELECT token FROM participant_login_tokens WHERE participant_id = ?", participantId);
  if (existing) return existing.token;
  const token = issueToken();
  write("INSERT OR IGNORE INTO participant_login_tokens VALUES (?, ?, ?)", participantId, token, new Date().toISOString());
  return one<{ token: string }>("SELECT token FROM participant_login_tokens WHERE participant_id = ?", participantId)!.token;
}

/** Replaces the QR token; the old QR stops working immediately. */
export function rotateLoginToken(participantId: string) {
  const token = issueToken();
  write(`INSERT INTO participant_login_tokens VALUES (?, ?, ?)
    ON CONFLICT(participant_id) DO UPDATE SET token = excluded.token, created_at = excluded.created_at`,
    participantId, token, new Date().toISOString());
  return token;
}

/** Profile behind a QR token, or undefined when the token is unknown or replaced. */
export function findByLoginToken(token: string) {
  if (!LOGIN_TOKEN_PATTERN.test(token)) return undefined;
  return one<{ profileId: string; fullName: string; code: string }>(
    `SELECT p.id AS profileId, p.full_name AS fullName, u.participant_code AS code
     FROM participant_login_tokens t JOIN participants u ON u.id = t.participant_id
     JOIN profiles p ON p.id = u.profile_id WHERE t.token = ? AND p.role = 'participant'`, token);
}
