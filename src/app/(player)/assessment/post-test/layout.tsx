import { requirePageRole } from "@/lib/auth/session";
import { participantFlow } from "@/lib/db/flow";
import { formatOpensAt } from "@/lib/game/flow-rules";
import { LockedPanel } from "@/components/ui/locked-panel";

export default async function PostTestLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageRole(["participant"]);
  const flow = session.participantId ? participantFlow(session.participantId) : null;
  if (!flow || flow.hasPostTest || flow.postTestOpen) return children;

  const { gate, settings } = flow;
  const waitDetail = gate.opensAt
    ? `terbuka ${formatOpensAt(gate.opensAt)}`
    : `${settings.delayHours} jam setelah putaran pertama selesai`;
  return (
    <LockedPanel
      title="Post-Test Belum Terbuka"
      description={`Post-test dikerjakan sekali di akhir, setelah ${settings.minRounds} putaran penuh kelima misi dan jeda ${settings.delayHours} jam, supaya terlihat apa yang benar-benar Ibu ingat.`}
      steps={[
        { label: "Pre-test", detail: "ukur pemahaman awal", done: flow.hasPreTest },
        {
          label: `Main ${settings.minRounds} putaran`,
          detail: `putaran ${gate.currentRound}: ${gate.currentRoundDone}/${gate.missionCount} misi`,
          done: gate.roundsMet,
        },
        { label: "Tunggu jeda waktu", detail: waitDetail, done: gate.waitMet },
      ]}
      action={!flow.hasPreTest
        ? { href: "/assessment/pre-test", label: "Kerjakan Pre-Test" }
        : !gate.roundsMet
          ? { href: "/game", label: "Lanjutkan Bermain" }
          : { href: "/education", label: "Baca Materi Sambil Menunggu" }}
    />
  );
}
