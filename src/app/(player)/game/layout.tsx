import { redirect } from "next/navigation";
import { requirePageRole } from "@/lib/auth/session";
import { participantFlow } from "@/lib/db/flow";

export default async function GameLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageRole(["participant"]);
  // Brief flow: the pre-test comes before the first level.
  if (session.participantId && !participantFlow(session.participantId).hasPreTest) {
    redirect("/assessment/pre-test?wajib=1");
  }
  return children;
}
