import { requirePageRole } from "@/lib/auth/session";
import { participantFlow } from "@/lib/db/flow";
import { LockedPanel } from "@/components/ui/locked-panel";

export default async function PostTestLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageRole(["participant"]);
  const flow = session.participantId ? participantFlow(session.participantId) : null;
  if (!flow || flow.hasPostTest || (flow.hasPreTest && flow.levelsDone)) return children;

  return (
    <LockedPanel
      title="Post-Test Belum Terbuka"
      description="Post-test dikerjakan satu kali di akhir petualangan, setelah pre-test dan kelima level selesai."
      steps={[
        { label: "Pre-test", detail: "ukur pemahaman awal", done: flow.hasPreTest },
        { label: "Lima level petualangan", detail: "selesaikan Misi 1 sampai 5", done: flow.levelsDone },
        { label: "Post-test", detail: "ukur pemahaman akhir", done: false },
      ]}
      action={flow.hasPreTest
        ? { href: "/game", label: "Lanjutkan Peta Game" }
        : { href: "/assessment/pre-test", label: "Kerjakan Pre-Test" }}
    />
  );
}
