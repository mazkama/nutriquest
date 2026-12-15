"use server";

import { redirect } from "next/navigation";
import { allowedRolesFor, ROLE_HOME, safeDestination } from "@/lib/auth/routes";
import { createSession, digestToken, endSession, getServerAuthContext } from "@/lib/auth/session";
import { passwordHash, verifyPassword } from "@/lib/auth/password";
import { one, transaction, write } from "@/lib/db/core";
import {
  CODE_ONLY_PASSWORD, createParticipantAccount, findByLoginToken, rotateLoginToken,
} from "@/lib/auth/participant-account";
import { clientIp, takeToken } from "@/lib/auth/rate-limit";
import {
  createParticipantCodeSchema, loginSchema, loginTokenSchema, participantCodeSchema,
  registerParticipantSchema, resetPasswordSchema,
} from "@/lib/validations/auth";
import type { UserRole } from "@/types";

export async function loginAction(input: unknown) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (!takeToken(`staff-login:${await clientIp()}`, 10, 10 * 60_000)) {
    return { ok: false, message: "Terlalu banyak percobaan masuk. Coba lagi 10 menit lagi." };
  }
  const user = one<{ id: string; role: UserRole; password_hash: string }>(
    "SELECT id, role, password_hash FROM profiles WHERE email = ?", parsed.data.email.toLowerCase()
  );
  const valid = await verifyPassword(parsed.data.password, user?.password_hash);
  if (!user || !valid) return { ok: false, message: "Email atau kata sandi salah." };
  if (user.role === "facilitator") {
    return { ok: false, message: "Akun fasilitator sudah tidak digunakan. Hubungi admin bila perlu akses." };
  }

  await createSession(user.id);
  const next = safeDestination(parsed.data.redirectTo ?? null, "https://nutriquest.invalid");
  const redirectTo = next && allowedRolesFor(next.pathname)?.includes(user.role) && next.pathname !== "/reset-password"
    ? next.pathname + next.search : ROLE_HOME[user.role];
  return { ok: true, message: "Berhasil masuk.", redirectTo };
}

export async function participantCodeLoginAction(input: unknown) {
  const parsed = participantCodeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (!takeToken(`code-login:${await clientIp()}`, 10, 10 * 60_000)) {
    return { ok: false, message: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." };
  }
  const user = one<{ id: string }>(`SELECT p.id FROM participants u JOIN profiles p ON p.id = u.profile_id
    WHERE u.participant_code = ? AND p.role = 'participant' AND p.password_hash = ?`,
  parsed.data.code, CODE_ONLY_PASSWORD);
  if (!user) return { ok: false, message: "Kode peserta tidak ditemukan. Periksa lagi kode di Kartu Peserta Ibu." };
  await createSession(user.id);
  return { ok: true, message: "Berhasil masuk.", redirectTo: "/dashboard" };
}

/** Open sign-up: anyone can create a participant account and gets a login code and QR card. */
export async function registerParticipantAction(input: unknown) {
  const parsed = registerParticipantSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (!takeToken(`register:${await clientIp()}`, 5, 60 * 60_000)) {
    return { ok: false, message: "Terlalu banyak pendaftaran dari perangkat ini. Coba lagi 1 jam lagi." };
  }
  const account = createParticipantAccount(parsed.data.fullName, parsed.data.toddlerAgeGroup);
  if (!account) return { ok: false, message: "Gagal membuat akun. Coba lagi." };
  await createSession(account.profileId);
  return { ok: true, message: "Akun dibuat.", redirectTo: "/profil?baru=1" };
}

/** Signs in with the token inside a participant's QR link (after the person confirms on /masuk). */
export async function qrLoginAction(input: unknown) {
  const parsed = loginTokenSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (!takeToken(`qr-login:${await clientIp()}`, 20, 10 * 60_000)) {
    return { ok: false, message: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." };
  }
  const account = findByLoginToken(parsed.data.token);
  if (!account) return { ok: false, message: "QR sudah tidak berlaku. Masuk dengan kode atau minta QR baru." };
  await createSession(account.profileId);
  return { ok: true, message: "Berhasil masuk.", redirectTo: "/dashboard" };
}

/** Replaces the signed-in participant's QR token, so a lost or shared card stops working. */
export async function rotateLoginTokenAction() {
  const session = await getServerAuthContext();
  if (!session?.participantId) return { ok: false as const, message: "Masuk sebagai peserta." };
  rotateLoginToken(session.participantId);
  return { ok: true as const };
}

/** Lets a participant fix the name or toddler age group they typed when signing up. */
export async function updateParticipantProfileAction(input: unknown) {
  const session = await getServerAuthContext();
  if (!session?.participantId) return { ok: false as const, message: "Masuk sebagai peserta." };
  const parsed = registerParticipantSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: parsed.error.issues[0]!.message };
  transaction(() => {
    write("UPDATE profiles SET full_name = ? WHERE id = ?", parsed.data.fullName, session.userId);
    write("UPDATE participants SET toddler_age_group = ? WHERE id = ?", parsed.data.toddlerAgeGroup, session.participantId);
  });
  return { ok: true as const };
}

/** Admin creates an account on someone's behalf (e.g. a mother without a phone at hand). */
export async function createParticipantCodeAction(input: unknown) {
  const actor = await getServerAuthContext();
  if (actor?.role !== "admin") return { ok: false, message: "Akses khusus admin." };
  const parsed = createParticipantCodeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const account = createParticipantAccount(parsed.data.initials, parsed.data.toddlerAgeGroup);
  return account
    ? { ok: true, message: "Kode peserta dibuat.", code: account.code }
    : { ok: false, message: "Gagal membuat kode unik. Coba lagi." };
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
