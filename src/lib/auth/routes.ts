import type { UserRole } from "@/types";

export const SESSION_COOKIE = "nutriquest-session";

export const ROLE_HOME: Record<UserRole, string> = {
  participant: "/dashboard",
  facilitator: "/login", // retired role: its sessions are refused
  admin: "/admin",
};

export function isUserRole(value: unknown): value is UserRole {
  return value === "participant" || value === "facilitator" || value === "admin";
}

function matches(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`);
}

export function allowedRolesFor(path: string): UserRole[] | null {
  if (matches(path, "/admin")) return ["admin"];
  if (matches(path, "/assessment/skills")) return ["admin"];
  if (matches(path, "/game") || matches(path, "/assessment") || matches(path, "/hasil") || matches(path, "/profil")) {
    return ["participant"];
  }
  if (matches(path, "/dashboard") || matches(path, "/education") || path === "/reset-password") {
    return ["participant", "admin"];
  }
  return null;
}

export function safeDestination(value: string | null, origin: string) {
  if (!value?.startsWith("/") || /[\\\u0000-\u001f]/.test(value)) return null;

  const url = new URL(value, origin);
  return url.origin === origin ? url : null;
}
