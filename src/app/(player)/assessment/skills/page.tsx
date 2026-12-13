import { SkillAssessmentForm } from "@/features/assessment/SkillAssessmentForm";
import { getParticipantDetailAction, getStaffParticipantReportsAction } from "@/features/admin/actions";
import { getSkillIndicators } from "@/lib/content/catalog";

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ participant?: string }>;
}) {
  const { participant } = await searchParams;
  const [reports, indicators] = await Promise.all([getStaffParticipantReportsAction(), getSkillIndicators()]);
  const participants = reports.rows ?? [];
  const initialParticipant = participants.find((item) => item.id === participant)?.id ?? participants[0]?.id ?? "";
  const detail = initialParticipant
    ? await getParticipantDetailAction(initialParticipant)
    : null;
  return <SkillAssessmentForm indicators={indicators} participants={participants}
    initialParticipant={initialParticipant} initialRecords={detail?.skillRecords ?? []} />;
}
