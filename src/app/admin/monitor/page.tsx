"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckSquare,
  Download,
  FileSpreadsheet,
  Search,
  Users,
} from "lucide-react";
import type { StaffParticipantSummary } from "@/types";
import { AGE_GROUP_LABELS } from "@/lib/utils";
import { getStaffParticipantReportsAction } from "@/features/admin/actions";
import { ParticipantCodeCreator } from "@/features/auth/ParticipantCodeCreator";
import { Tip } from "@/components/help/Tip";
import { ParticipantCardList } from "@/components/staff/ParticipantCardList";
import {
  exportParticipantsToExcel,
  exportParticipantsToPdf,
} from "@/lib/export/reports";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ParticipantMonitorPage() {
  const [participants, setParticipants] = React.useState<StaffParticipantSummary[]>(
    []
  );
  const [search, setSearch] = React.useState("");

  const loadParticipants = React.useCallback(() => {
    getStaffParticipantReportsAction().then((res) => setParticipants(res.rows));
  }, []);

  React.useEffect(loadParticipants, [loadParticipants]);

  const filtered = participants.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.fullName.toLowerCase().includes(q) ||
      p.participantCode.toLowerCase().includes(q)
    );
  });

  const rowsForExport = filtered.map((p) => ({
    ...p,
    toddlerAgeGroup: AGE_GROUP_LABELS[p.toddlerAgeGroup],
  }));

  return (
    <>
      <div className="space-y-6">
        <div className="nq-card-soft flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="space-y-1.5">
            <Badge variant="orange">
              <Users className="h-3.5 w-3.5" />
              Pantau Peserta
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
              Pantau Peserta
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
              Peserta kini mendaftar sendiri. Pantau progres game, hasil pre/post-test,
              dan isi penilaian keterampilan bila ada pendampingan langsung.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Tip text="Isi checklist observasi keterampilan ibu setelah ia bermain.">
              <Link
                href="/assessment/skills"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                <CheckSquare className="h-4 w-4" />
                Nilai Keterampilan
              </Link>
            </Tip>
            <Tip text="Unduh rekap nilai peserta (sesuai pencarian) sebagai PDF.">
            <Button
              variant="outline"
              size="md"
              onClick={() =>
                exportParticipantsToPdf(
                  rowsForExport,
                  "Laporan Peserta NutriQuest"
                )
              }
            >
              <Download className="h-4 w-4" />
              PDF
            </Button>
            </Tip>
            <Tip text="Unduh rekap nilai peserta sebagai file Excel untuk diolah.">
            <Button
              variant="secondary"
              size="md"
              onClick={() =>
                exportParticipantsToExcel(
                  rowsForExport,
                  "laporan-peserta-nutriquest.xlsx"
                )
              }
            >
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
            </Tip>
          </div>
        </div>

        <ParticipantCodeCreator onCreated={loadParticipants} />

        <Card>
          <CardHeader>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Semua Peserta ({filtered.length})</CardTitle>
                <CardDescription>
                  Semua ibu yang sudah mendaftar, baik daftar sendiri maupun dibuatkan kode.
                </CardDescription>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6D60]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama / kode peserta..."
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <ParticipantCardList className="md:hidden" participants={filtered} actions={(p) => (
              <>
                <Link href={`/admin/monitor/${p.id}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>Detail</Link>
                <Link href={`/assessment/skills?participant=${p.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Evaluasi</Link>
              </>
            )} />
            <table className="hidden w-full min-w-[640px] text-left text-sm md:table">
              <thead>
                <tr className="border-b-2 border-[#E9EFE0] text-xs font-black uppercase text-[#5A6D60]">
                  <th className="py-3 pr-3">Kode</th>
                  <th className="py-3 pr-3">Nama Peserta</th>
                  <th className="py-3 pr-3">Kelompok Usia</th>
                  <th className="py-3 pr-3">Progres</th>
                  <th className="py-3 pr-3">Pre / Post</th>
                  <th className="py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EFE0] font-semibold">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 pr-3 font-extrabold text-[#2F7A48]">
                      {p.participantCode}
                    </td>
                    <td className="py-3.5 pr-3 font-extrabold text-[#26352B]">
                      {p.fullName}
                    </td>
                    <td className="py-3.5 pr-3 text-[#5A6D60]">
                      {AGE_GROUP_LABELS[p.toddlerAgeGroup]}
                    </td>
                    <td className="py-3.5 pr-3">
                      <Badge variant="green">
                        {p.completedLevels}/5 Level • {p.totalPoints} Poin
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-3">
                      {p.preTestScore !== null ? `${p.preTestScore}%` : "-"} →{" "}
                      <span className="font-black text-[#3F8A58]">
                        {p.postTestScore !== null ? `${p.postTestScore}%` : "-"}
                      </span>
                    </td>
                    <td className="py-3.5"><div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/monitor/${p.id}`}
                        className={buttonVariants({
                          variant: "secondary",
                          size: "sm",
                        })}
                      >
                        Detail
                      </Link>
                      <Link
                        href={`/assessment/skills?participant=${p.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Evaluasi
                      </Link>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
