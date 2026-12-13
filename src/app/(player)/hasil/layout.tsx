import { requirePageRole } from "@/lib/auth/session";

export default async function ResultLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole(["participant"]);
  return children;
}
