import QRCode from "qrcode";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ensureLoginToken } from "@/lib/auth/participant-account";
import { requirePageRole } from "@/lib/auth/session";
import { ParticipantCard } from "@/features/auth/ParticipantCard";

async function appOrigin() {
  const configured = process.env.NUTRIQUEST_APP_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ baru?: string }> }) {
  const session = await requirePageRole(["participant"]);
  if (!session.participantId || !session.participantCode) redirect("/dashboard");
  const token = ensureLoginToken(session.participantId);
  const qrUrl = `${await appOrigin()}/masuk/${token}`;
  const qrSvg = await QRCode.toString(qrUrl, {
    type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1F2A22", light: "#FFFFFF" },
  });
  const { baru } = await searchParams;
  return (
    <ParticipantCard
      fullName={session.fullName}
      code={session.participantCode}
      ageGroup={session.toddlerAgeGroup ?? "2-3_tahun"}
      qrUrl={qrUrl}
      qrSvg={qrSvg}
      isNew={baru === "1"}
    />
  );
}
