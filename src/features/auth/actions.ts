"use server";

import { randomInt, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { allowedRolesFor, ROLE_HOME, safeDestination } from "@/lib/auth/routes";
import { createSession, digestToken, endSession, getServerAuthContext } from "@/lib/auth/session";
import { passwordHash, verifyPassword } from "@/lib/auth/password";
import { one, transaction, write } from "@/lib/db/core";
import {
  createParticipantCodeSchema, loginSchema, participantCodeSchema, resetPasswordSchema,
} from "@/lib/validations/auth";
import type { UserRole } from "@/types";

export async function loginAction(input: unknown) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const user = one<{ id: string; role: UserRole; password_hash: string }>(
    "SELECT id, role, password_hash FROM profiles WHERE email = ?", parsed.data.email.toLowerCase()
  );
  const valid = await verifyPassword(parsed.data.password, user?.password_hash);
  if (!user || !valid) return { ok: false, message: "Email atau kata sandi salah." };

  await createSession(user.id);
  const next = safeDestination(parsed.data.redirectTo ?? null, "https://nutriquest.invalid");
  const redirectTo = next && allowedRolesFor(next.pathname)?.includes(user.role) && next.pathname !== "/reset-password"
    ? next.pathname + next.search : ROLE_HOME[user.role];
  return { ok: true, message: "Berhasil masuk.", redirectTo };
}

/** Code-only participant accounts have no usable password; this marker never matches a scrypt hash. */
const CODE_ONLY_PASSWORD = "kode-peserta";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export async function participantCodeLoginAction(input: unknown) {
  const parsed = participantCodeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const user = one<{ id: string }>(`SELECT p.id FROM participants u JOIN profiles p ON p.id = u.profile_id
    WHERE u.participant_code = ? AND p.role = 'participant' AND p.password_hash = ?`,
  parsed.data.code, CODE_ONLY_PASSWORD);
  if (!user) return { ok: false, message: "Kode peserta tidak ditemukan. Tanyakan kode kepada fasilitator." };
  await createSession(user.id);
  return { ok: true, message: "Berhasil masuk.", redirectTo: "/dashboard" };
}

export async function createParticipantCodeAction(input: unknown) {
  const actor = await getServerAuthContext();
  if (actor?.role !== "facilitator" && actor?.role !== "admin") return { ok: false, message: "Akses khusus fasilitator." };
  const parsed = createParticipantCodeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = `NQ-${Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")}`;
    const profileId = randomUUID();
    const participantId = randomUUID();
    const created = transaction(() => {
      if (one("SELECT 1 FROM participants WHERE participant_code = ?", code)) return false;
      write("INSERT INTO profiles (id, full_name, email, password_hash) VALUES (?, ?, ?, ?)",
        profileId, parsed.data.initials, `${code.toLowerCase()}@peserta.nutriquest.local`, CODE_ONLY_PASSWORD);
      write("INSERT INTO participants VALUES (?, ?, ?, ?)", participantId, profileId, code, parsed.data.toddlerAgeGroup);
      if (actor.role === "facilitator") {
        write("INSERT INTO facilitator_participants VALUES (?, ?)", actor.userId, participantId);
      }
      return true;
    });
    if (created) return { ok: true, message: "Kode peserta dibuat.", code };
  }
  return { ok: false, message: "Gagal membuat kode unik. Coba lagi." };
}

export async function logoutAction() {
  await endSession();
  redirect("/login");
}

export async function resetPasswordAction(input: unknown) {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const hash = await passwordHash(parsed.data.password);
  const tokenHash = digestToken(parsed.data.token);
  const replaced = transaction(() => {
    const reset = one<{ profile_id: string }>(
      "DELETE FROM password_resets WHERE token_hash = ? AND expires_at > ? RETURNING profile_id",
      tokenHash, Date.now()
    );
    if (!reset) return false;
    write("UPDATE profiles SET password_hash = ? WHERE id = ?", hash, reset.profile_id);
    write("DELETE FROM sessions WHERE profile_id = ?", reset.profile_id);
    return true;
  });
  if (!replaced) return { ok: false, message: "Tautan sudah digunakan atau kedaluwarsa. Minta tautan baru." };
  await endSession();
  redirect("/login?status=password-updated");
}
