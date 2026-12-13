import Link from "next/link";
import { Lock } from "lucide-react";
import { requirePageRole } from "@/lib/auth/session";
import { participantFlow } from "@/lib/db/flow";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function PostTestLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageRole(["participant"]);
  const flow = session.participantId ? participantFlow(session.participantId) : null;
  if (!flow || flow.hasPostTest || (flow.hasPreTest && flow.levelsDone)) return children;

  const next = flow.hasPreTest
    ? { href: "/game", label: "Lanjutkan Peta Game", text: "Selesaikan kelima level petualangan terlebih dahulu." }
    : { href: "/assessment/pre-test", label: "Kerjakan Pre-Test", text: "Mulai dari pre-test, lalu selesaikan kelima level." };
  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Lock className="h-5 w-5 text-[#C2410C]" />Post-Test Belum Terbuka</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-semibold text-[#5A6D60]">{next.text} Post-test dikerjakan satu kali di akhir petualangan.</p>
        <Link href={next.href} className={buttonVariants({ variant: "primary" })}>{next.label}</Link>
      </CardContent>
    </Card>
  );
}
