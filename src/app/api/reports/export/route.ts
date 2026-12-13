import { NextResponse } from "next/server";
import { getStaffParticipantReportsAction } from "@/features/admin/actions";
import { getServerAuthContext } from "@/lib/auth/session";
import { AGE_GROUP_LABELS } from "@/lib/utils";

function escapeCsvCell(val: string): string {
  const trimmed = val.trimStart();
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${val}` : val;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const actor = await getServerAuthContext();
  if (!actor || actor.role === "participant") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: actor ? 403 : 401 });
  }
  const { rows } = await getStaffParticipantReportsAction();
  const { searchParams } = new URL(request.url);
  if (searchParams.get("format") === "csv") {
    const header =
      "Kode Peserta,Nama Peserta,Usia Balita,Level Selesai,Total Poin,Pre-Test (%),Post-Test (%)";
    const lines = rows.map((r) =>
      [
        escapeCsvCell(r.participantCode),
        escapeCsvCell(r.fullName),
        escapeCsvCell(AGE_GROUP_LABELS[r.toddlerAgeGroup]),
        escapeCsvCell(`${r.completedLevels}/5`),
        r.totalPoints,
        r.preTestScore ?? "",
        r.postTestScore ?? "",
      ].join(",")
    );
    return new NextResponse(`\uFEFF${[header, ...lines].join("\n")}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="laporan-nutriquest.csv"',
      },
    });
  }

  return NextResponse.json({
    count: rows.length,
    rows,
  });
}
