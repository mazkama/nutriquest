import { redirect } from "next/navigation";
import { requirePageRole } from "@/lib/auth/session";
import { participantFlow } from "@/lib/db/flow";
import { DashboardView } from "./DashboardView";

export default async function DashboardPage() {
  const session = await requirePageRole(["participant"]);
  if (!session.participantId) redirect("/login");
  const { hasPreTest, hasPostTest, postTestOpen, settings, gate, completions } = participantFlow(session.participantId);
  return <DashboardView journey={{ hasPreTest, hasPostTest, postTestOpen, settings, gate, completions }} />;
}
