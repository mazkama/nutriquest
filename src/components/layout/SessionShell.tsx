import { getPlayerProgressSnapshotAction } from "@/features/game/actions";
import { getAssessmentSnapshotAction } from "@/features/assessment/actions";
import { requirePageRole } from "@/lib/auth/session";
import { PlayerShell } from "./PlayerShell";
import type { UserRole } from "@/types";

export async function SessionShell({ children, roles }: {
  children: React.ReactNode;
  roles?: UserRole[];
}) {
  const session = await requirePageRole(roles);
  const [snapshot, assessments] = await Promise.all([
    getPlayerProgressSnapshotAction(),
    session.role === "participant" ? getAssessmentSnapshotAction() : null,
  ]);

  return (
    <PlayerShell key={session.userId} snapshot={snapshot}
      preTest={assessments?.preTest} postTest={assessments?.postTest}>
      {children}
    </PlayerShell>
  );
}
