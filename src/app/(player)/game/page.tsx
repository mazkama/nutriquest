import { redirect } from "next/navigation";
import { requirePageRole } from "@/lib/auth/session";
import { participantFlow } from "@/lib/db/flow";
import { GameMapView } from "./GameMapView";

export default async function GameMapPage() {
  const session = await requirePageRole(["participant"]);
  if (!session.participantId) redirect("/login");
  const { hasPreTest, hasPostTest, postTestOpen, settings, gate, completions } = participantFlow(session.participantId);
  return <GameMapView journey={{ hasPreTest, hasPostTest, postTestOpen, settings, gate, completions }} />;
}
