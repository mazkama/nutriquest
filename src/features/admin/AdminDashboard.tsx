"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, FileSpreadsheet, Search, ShieldCheck } from "lucide-react";
import type { StaffParticipantSummary } from "@/types";
import { AGE_GROUP_LABELS } from "@/lib/utils";
import {
  exportParticipantsToExcel,
  exportParticipantsToPdf,
} from "@/lib/export/reports";
import type { getAdminCatalogAction, getAdminUsersAction } from "@/features/admin/actions";
import { AdminEducationFoodPanel } from "@/features/admin/AdminEducationFoodPanel";
import {
  AdminAssessmentPanel,
  AdminGamePanel,
} from "@/features/admin/AdminGameAssessmentPanel";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";
import { AdminAccountsPanel } from "@/features/admin/AdminAccountsPanel";
import { FlowSettingsForm } from "@/features/admin/FlowSettingsForm";
import type { FlowSettings } from "@/lib/game/flow-rules";
import { ParticipantCardList } from "@/components/staff/ParticipantCardList";

export type AdminTab =
  | "overview"
  | "participants"
  | "games"
  | "education"
  | "assessments"
  | "reports"
  | "settings";

type Catalog = NonNullable<Awaited<ReturnType<typeof getAdminCatalogAction>>["data"]>;
type Account = NonNullable<Awaited<ReturnType<typeof getAdminUsersAction>>["data"]>[number];

export function AdminDashboard({ activeTab, participants, initialUsers, catalog, message, currentUserId, flowSettings }: {
  activeTab: AdminTab;
  participants: StaffParticipantSummary[];
  initialUsers: Account[];
  catalog?: Catalog;
  message?: string;
  currentUserId?: string;
  flowSettings?: FlowSettings;
}) {
  const [search, setSearch] = React.useState("");
  const [ageFilter, setAgeFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const pageSize = 5;


  const filteredParticipants = participants.filter((p) => {
    const matchesAge = ageFilter === "all" || p.toddlerAgeGroup === ageFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.fullName.toLowerCase().includes(q) ||
      p.participantCode.toLowerCase().includes(q);
    return matchesAge && matchesSearch;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredParticipants.length / pageSize)
  );
  const paginatedParticipants = filteredParticipants.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const totalParticipants = participants.length;
  const totalCompletedGames = participants.filter(
    (p) => p.completedLevels === 5
  ).length;
  const preTested = participants.filter((p) => p.preTestScore !== null);
  const avgPreTest =
    preTested.length > 0
      ? Math.round(
          preTested.reduce((s, p) => s + (p.preTestScore ?? 0), 0) /
            preTested.length
        )
      : 0;
  const postTested = participants.filter((p) => p.postTestScore !== null);
  const avgPostTest =
    postTested.length > 0
      ? Math.round(
          postTested.reduce((s, p) => s + (p.postTestScore ?? 0), 0) /
            postTested.length
        )
      : 0;
  const completionRate =
    totalParticipants > 0
      ? Math.round(
          (participants.reduce((s, p) => s + p.completedLevels, 0) /
            (totalParticipants * 5)) *
            100
        )
      : 0;

  const chartData = participants.map((p) => ({
    name: p.fullName.replace("Ibu ", ""),
    "Pre-Test": p.preTestScore ?? 0,
    "Post-Test": p.postTestScore ?? 0,
  }));

  const exportRows = filteredParticipants.map((p) => ({
    ...p,
    toddlerAgeGroup: AGE_GROUP_LABELS[p.toddlerAgeGroup],
  }));

  return (
    <>
      <div className="space-y-6">
        <div className="nq-card-soft flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="space-y-1">
            <Badge variant="green">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Dashboard NutriQuest
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
              Pusat Manajemen &amp; Pelaporan
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
              Kelola peserta, 5 level game, materi edukasi, basis data pangan,
              instrumen asesmen, dan ekspor laporan PDF/Excel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeTab === "reports" && <a href="/api/reports/export?format=csv" className={buttonVariants({ variant: "outline", size: "sm" })}>Ekspor CSV</a>}
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportParticipantsToPdf(exportRows)}
            >
              <Download className="h-4 w-4" />
              Ekspor PDF
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => exportParticipantsToExcel(exportRows)}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Ekspor Excel
            </Button>
          </div>
        </div>

        {message && <FeedbackBanner variant="error" title={message} />}

        {activeTab === "overview" ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Peserta</CardDescription>
                  <CardTitle className="text-3xl">{totalParticipants}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Tamat 5 Level</CardDescription>
                  <CardTitle className="text-3xl text-[#2F7A48]">
                    {totalCompletedGames}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Rata-rata Pre-Test</CardDescription>
                  <CardTitle className="text-3xl text-[#C2410C]">
                    {avgPreTest}%
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Rata-rata Post-Test</CardDescription>
                  <CardTitle className="text-3xl text-[#3F8A58]">
                    {avgPostTest}%
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="col-span-2 lg:col-span-1">
                <CardHeader className="pb-2">
                  <CardDescription>Tingkat Penyelesaian</CardDescription>
                  <CardTitle className="text-3xl">{completionRate}%</CardTitle>
                </CardHeader>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Perbandingan Skor Pre-Test vs Post-Test</CardTitle>
                <CardDescription>
                  Visualisasi peningkatan pengetahuan gizi balita peserta.
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EFE0" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="Pre-Test"
                      fill="#FFA94D"
                      radius={[8, 8, 0, 0]}
                    />
                    <Bar
                      dataKey="Post-Test"
                      fill="#55A66F"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {activeTab === "participants" ? (
          <AdminAccountsPanel initialUsers={initialUsers} currentUserId={currentUserId} />
        ) : null}

        {(activeTab === "participants" || activeTab === "reports") ? (
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>Manajemen Peserta &amp; Progres</CardTitle>
                  <CardDescription>
                    Cari, filter usia balita, dan ekspor laporan (PDF / Excel /
                    CSV API).
                  </CardDescription>
                </div>
                <div className="flex w-full flex-wrap gap-2 md:w-auto">
                  <div className="relative min-w-0 flex-1 md:w-56 md:flex-none">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6D60]" />
                    <Input
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Cari peserta..."
                      className="pl-9"
                    />
                  </div>
                  <Select
                    value={ageFilter}
                    onChange={(e) => {
                      setAgeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-36 shrink-0 md:w-44"
                  >
                    <option value="all">Semua Usia</option>
                    <option value="1-2_tahun">1–2 Tahun</option>
                    <option value="2-3_tahun">2–3 Tahun</option>
                    <option value="3-5_tahun">3–5 Tahun</option>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 overflow-x-auto">
              <ParticipantCardList className="md:hidden" participants={paginatedParticipants} actions={(p) => (
                <Link href={`/admin/monitor/${p.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Detail</Link>
              )} />
              <table className="hidden w-full min-w-[640px] text-left text-sm md:table">
                <thead>
                  <tr className="border-b-2 border-[#E9EFE0] text-xs font-black uppercase text-[#5A6D60]">
                    <th className="py-3 pr-3">Kode</th>
                    <th className="py-3 pr-3">Nama</th>
                    <th className="py-3 pr-3">Usia Balita</th>
                    <th className="py-3 pr-3">Progres Level</th>
                    <th className="py-3 pr-3">Pre-Test</th>
                    <th className="py-3 pr-3">Post-Test</th>
                    <th className="py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9EFE0] font-semibold">
                  {paginatedParticipants.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3 font-extrabold text-[#2F7A48]">
                        {p.participantCode}
                      </td>
                      <td className="py-3 pr-3 font-extrabold">{p.fullName}</td>
                      <td className="py-3 pr-3 text-[#5A6D60]">
                        {AGE_GROUP_LABELS[p.toddlerAgeGroup]}
                      </td>
                      <td className="py-3 pr-3">
                        <Badge variant="green">
                          {p.completedLevels}/5 • {p.totalPoints} poin
                        </Badge>
                      </td>
                      <td className="py-3 pr-3">
                        {p.preTestScore !== null ? `${p.preTestScore}%` : "-"}
                      </td>
                      <td className="py-3 pr-3 font-black text-[#3F8A58]">
                        {p.postTestScore !== null ? `${p.postTestScore}%` : "-"}
                      </td>
                      <td className="py-3">
                        <Link
                          href={`/admin/monitor/${p.id}`}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs font-bold text-[#5A6D60]">
                <span>
                  Halaman {page} dari {totalPages} ({filteredParticipants.length}{" "}
                  peserta)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Sebelumnya
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Berikutnya
                  </Button>
                </div>
              </div>

            </CardContent>
          </Card>
        ) : null}

        {activeTab === "games" ? catalog && <AdminGamePanel catalog={catalog} /> : null}
        {activeTab === "education" ? catalog && <AdminEducationFoodPanel catalog={catalog} /> : null}
        {activeTab === "assessments" ? catalog && <AdminAssessmentPanel catalog={catalog} /> : null}

        {activeTab === "settings" && flowSettings ? <FlowSettingsForm initial={flowSettings} /> : null}

        {activeTab === "settings" ? (
          <Card>
            <CardHeader>
              <CardTitle>Konfigurasi Aplikasi &amp; Keamanan</CardTitle>
              <CardDescription>
                Pengaturan operasional NutriQuest.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm font-semibold text-[#5A6D60]">
              <div className="rounded-2xl border border-[#E9EFE0] bg-[#F4F6F3] p-4">
                <p className="font-extrabold text-[#26352B]">
                  Mode Operasi Saat Ini
                </p>
                <p className="mt-1">
                  Pengaturan dan hasil peserta tersimpan di SQLite.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E9EFE0] bg-[#F4F6F3] p-4">
                <p className="font-extrabold text-[#26352B]">
                  Endpoint Laporan CSV/JSON
                </p>
                <p className="mt-1">
                  Tersedia di <code>/api/reports/export</code> dan{" "}
                  <code>/api/reports/export?format=csv</code> khusus untuk
                  Administrator.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </>
  );
}
