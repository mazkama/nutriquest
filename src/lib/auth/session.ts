import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { one, transaction, write } from "@/lib/db/core";
import { ROLE_HOME, SESSION_COOKIE } from "@/lib/auth/routes";
import type { ToddlerAgeGroup, UserRole } from "@/types";

const sessionDuration = 60 * 60 * 24 * 7;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

export interface AuthenticatedContext {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  participantId: string | null;
  participantCode?: string;
  toddlerAgeGroup?: ToddlerAgeGroup;
}

export function digestToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function issueToken() {
  return randomBytes(32).toString("base64url");
}

export const getServerAuthContext = cache(async function getServerAuthContext(): Promise<AuthenticatedContext | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !tokenPattern.test(token)) return null;
  const result = one<{
    id: string; email: string; full_name: string; role: UserRole;
    participant_id: string | null; participant_code: string | null; toddler_age_group: ToddlerAgeGroup | null;
  }>(`SELECT p.id, p.email, p.full_name, p.role, u.id AS participant_id, u.participant_code, u.toddler_age_group
      FROM sessions s JOIN profiles p ON p.id = s.profile_id
      LEFT JOIN participants u ON u.profile_id = p.id AND p.role = 'participant'
      WHERE s.token_hash = ? AND s.expires_at > ? AND p.role <> 'facilitator'`, digestToken(token), Date.now());
  if (!result) return null;

  return {
    userId: result.id, fullName: result.full_name, email: result.email, role: result.role,
    participantId: result.participant_id, participantCode: result.participant_code ?? undefined,
    toddlerAgeGroup: result.toddler_age_group ?? undefined,
  };
});

export async function requirePageRole(allowedRoles?: UserRole[]) {
  const session = await getServerAuthContext();
  if (!session) redirect("/login");
  if (allowedRoles && !allowedRoles.includes(session.role)) redirect(ROLE_HOME[session.role]);
  return session;
}

export async function createSession(profileId: string) {
  const cookieStore = await cookies();
  const previous = cookieStore.get(SESSION_COOKIE)?.value;
  const token = issueToken();
  const now = Date.now();
  transaction(() => {
    if (previous) write("DELETE FROM sessions WHERE token_hash = ?", digestToken(previous));
    write("DELETE FROM sessions WHERE expires_at <= ?", now);
    write("INSERT INTO sessions VALUES (?, ?, ?)", digestToken(token), profileId, now + sessionDuration * 1000);
  });
  cookieStore.set(SESSION_COOKIE, token, {
    path: "/", httpOnly: true, sameSite: "lax", maxAge: sessionDuration,
    secure: process.env.NUTRIQUEST_APP_URL?.startsWith("https://") ?? false,
  });
}

export async function endSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) write("DELETE FROM sessions WHERE token_hash = ?", digestToken(token));
  cookieStore.delete(SESSION_COOKIE);
}
