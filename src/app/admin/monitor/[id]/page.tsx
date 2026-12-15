"use client";

import * as React from "react";
import { PageSkeleton } from "@/components/ui/loading";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckSquare, ClipboardList, Utensils } from "lucide-react";
import type {
  MealPlan,
  SkillAssessmentRecord,
  StaffParticipantSummary,
} from "@/types";
import { getParticipantDetailAction } from "@/features/admin/actions";
import { AGE_GROUP_LABELS, MEAL_TIME_LABELS, formatDateID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function FacilitatorParticipantDetailPage() {
  const params = useParams<{ id: string }>();
  const [liveParticipant, setLiveParticipant] =
    React.useState<StaffParticipantSummary | null | undefined>(undefined);
  const [liveMealPlans, setLiveMealPlans] = React.useState<MealPlan[] | null>(
    null
  );
  const [liveSkillRecords, setLiveSkillRecords] = React.useState<
    SkillAssessmentRecord[] | null
  >(null);

  React.useEffect(() => {
    let active = true;
    getParticipantDetailAction(params.id).then((res) => {
      if (!active) return;
      setLiveParticipant(res.participant ?? null);
      setLiveMealPlans(res.mealPlans ?? []);
      setLiveSkillRecords(res.skillRecords ?? []);
    });
    return () => {
      active = false;
    };
  }, [params.id]);

  const participant = liveParticipant;
  const participantSkills = liveSkillRecords ?? [];
  if (participant === undefined) return <PageSkeleton cards={3} label="Memuat data peserta" />;

  if (!participant) {
    return (
      <>
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <h1 className="text-2xl font-black text-[#26352B]">
              Peserta Tidak Ditemukan
            </h1>
            <Link
              href="/admin/monitor"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              Kembali ke Daftar Peserta
            </Link>
          </CardContent>
        </Card>
      </>
    );
  }

  const sampleMealPlan = liveMealPlans?.[0];

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/monitor"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Peserta
          </Link>

          <Link
            href={`/assessment/skills?participant=${params.id}`}
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <CheckSquare className="h-4 w-4" />
            Tambah Penilaian Keterampilan
          </Link>
        </div>

        <Card className="bg-[#FFFDF7]">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="green">{participant.participantCode}</Badge>
              <Badge variant="orange">
                {AGE_GROUP_LABELS[participant.toddlerAgeGroup]}
              </Badge>
            </div>
            <CardTitle className="text-2xl pt-1">
              {participant.fullName}
            </CardTitle>
            <CardDescription>
              Ringkasan progres game, asesmen pengetahuan, rencana menu, dan
              keterampilan praktis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress
              value={participant.completedLevels}
              max={5}
              label={`Progres Level Game (${participant.completedLevels}/5 Level • ${participant.totalPoints} Poin)`}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E9EFE0] bg-white p-4">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#5A6D60]">
                  <ClipboardList className="h-4 w-4 text-[#C2410C]" />
                  Skor Pre-Test
                </p>
                <p className="mt-1 text-2xl font-black text-[#26352B]">
                  {participant.preTestScore !== null
                    ? `${participant.preTestScore}%`
                    : "-"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E9EFE0] bg-white p-4">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#5A6D60]">
                  <ClipboardList className="h-4 w-4 text-[#2F7A48]" />
                  Skor Post-Test
                </p>
                <p className="mt-1 text-2xl font-black text-[#3F8A58]">
                  {participant.postTestScore !== null
                    ? `${participant.postTestScore}%`
                    : "Belum Dikerjakan"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="h-5 w-5 text-[#2F7A48]" />
                Rencana Menu Peserta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {sampleMealPlan ? (
                sampleMealPlan.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-[#E9EFE0] bg-[#F4F6F3] p-3 text-sm"
                  >
                    <div>
                      <p className="font-extrabold text-[#26352B]">
                        {item.foodName ?? item.foodItemId}
                      </p>
                      <p className="text-xs font-semibold text-[#5A6D60]">
                        {item.portionDescription}
                      </p>
                    </div>
                    <Badge variant="green">
                      {MEAL_TIME_LABELS[item.mealTime]}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm font-semibold text-[#5A6D60]">
                  Belum ada rencana menu tersimpan.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-[#C2410C]" />
                Riwayat Penilaian Keterampilan ({participantSkills.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {participantSkills.length === 0 ? (
                <p className="text-sm font-semibold text-[#5A6D60]">
                  Belum ada evaluasi keterampilan untuk peserta ini.
                </p>
              ) : (
                participantSkills.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-[#E9EFE0] bg-[#F4F6F3] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#5A6D60]">
                        {formatDateID(rec.assessedAt)} • {rec.facilitatorName}
                      </span>
                      <Badge variant="green">
                        {rec.totalScore}/{rec.maxPossibleScore}
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold text-[#26352B]">
                      {rec.notes}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
