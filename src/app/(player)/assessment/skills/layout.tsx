import { requirePageRole } from "@/lib/auth/session";

export default async function AssessmentLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole(["facilitator", "admin"]);
  return children;
}
