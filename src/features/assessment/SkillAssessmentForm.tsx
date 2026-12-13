"use client";

import * as React from "react";
import Link from "next/link";
import { CheckSquare, Save, UserCheck } from "lucide-react";
import type { SkillAssessmentRecord, SkillIndicator, StaffParticipantSummary } from "@/types";
import { getParticipantDetailAction } from "@/features/admin/actions";
import { submitSkillAssessmentAction } from "@/features/assessment/actions";
import { formatDateID } from "@/lib/utils";
import { useGameStore } from "@/stores/useGameStore";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import { FeedbackBanner } from "@/components/ui/toast-banner";

export function SkillAssessmentForm({ indicators, participants, initialParticipant, initialRecords }: {
  indicators: SkillIndicator[];
  participants: StaffParticipantSummary[];
  initialParticipant: string;
  initialRecords: SkillAssessmentRecord[];
}) {
  const preview = useGameStore((state) => state.preview);
  const previewRecords = useGameStore((state) => state.skillRecords);
  const addSkillAssessment = useGameStore((state) => state.addSkillAssessment);
  const [liveRecords, setLiveRecords] = React.useState(initialRecords);
  const [participantId, setParticipantId] = React.useState(initialParticipant);
  const [scores, setScores] = React.useState<Record<string, number>>({});
  const skillRecords = (preview ? previewRecords : liveRecords).filter((record) => record.participantId === participantId);
  const [notes, setNotes] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  async function selectParticipant(id: string) {
    setParticipantId(id);
    setScores({});
    setSavedSuccess(false);
    if (!preview && id) {
      const result = await getParticipantDetailAction(id);
      setLiveRecords((current) => [
        ...current.filter((record) => record.participantId !== id),
        ...(result.skillRecords ?? []),
      ]);
    }
  }

  const selectedParticipant = participants.find(
    (p) => p.id === participantId
  );

  const totalScore = Object.values(scores).reduce((sum, v) => sum + v, 0);
  const maxPossibleScore = indicators.reduce(
    (sum, i) => sum + i.maxScale,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParticipant || isSaving) return;

    setIsSaving(true);
    setErrorMsg(null);
    setSavedSuccess(false);

    const res = await submitSkillAssessmentAction({
      participantId: selectedParticipant.id,
      notes,
      items: indicators.map((ind) => ({
        indicatorId: ind.id,
        score: scores[ind.id] ?? 1,
      })),
    });
    setIsSaving(false);

    if (!res.ok || !res.record) {
      setErrorMsg(res.message ?? "Gagal menyimpan penilaian keterampilan.");
      return;
    }

    if (preview) addSkillAssessment(res.record);
    else setLiveRecords((current) => [res.record!, ...current]);
    setNotes("");
    setSavedSuccess(true);
  };

  return (
    <div className="space-y-6">
      <div className="nq-card-soft flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-1.5">
          <Badge variant="orange">
            <CheckSquare className="h-3.5 w-3.5" />
            Penilaian Keterampilan Praktis (Fasilitator)
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
            Observasi Keterampilan Ibu
          </h1>
          <p className="text-sm sm:text-base font-semibold text-[#5A6D60]">
            Evaluasi 5 indikator keterampilan praktis dengan skala terkonfigurasi
            dan catatan pendampingan.
          </p>
        </div>

        <Link
          href="/facilitator"
          className={buttonVariants({ variant: "outline", size: "md" })}
        >
          <UserCheck className="h-4 w-4" />
          Dashboard Fasilitator
        </Link>
      </div>

      {!indicators.length && <FeedbackBanner variant="info" title="Indikator belum tersedia." />}
      {errorMsg ? <FeedbackBanner variant="error" title={errorMsg} /> : null}

      {savedSuccess ? (
        <FeedbackBanner
          variant="success"
          title="Hasil penilaian keterampilan berhasil disimpan!"
          description={`Total skor ${totalScore}/${maxPossibleScore} untuk ${selectedParticipant?.fullName} telah ditambahkan ke riwayat.`}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Instrumen Observasi ({indicators.length} Indikator)</CardTitle>
            <CardDescription>
              Skor saat ini: {totalScore} / {maxPossibleScore}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold">
                  Pilih Peserta Binaan
                </label>
                <Select
                  value={participantId}
                  onChange={(e) => { void selectParticipant(e.target.value); }}
                >
                  {participants.length === 0 ? (
                    <option value="">Belum ada peserta binaan</option>
                  ) : (
                    participants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.participantCode} — {p.fullName}
                      </option>
                    ))
                  )}
                </Select>
              </div>

              <div className="space-y-4">
                {indicators.map((ind, idx) => (
                  <div
                    key={ind.id}
                    className="rounded-2xl border-2 border-[#E9EFE0] bg-[#F4F6F3]/70 p-4 space-y-2.5"
                  >
                    <div>
                      <p className="text-sm sm:text-base font-extrabold text-[#26352B]">
                        {idx + 1}. {ind.indicatorName}
                      </p>
                      <p className="text-xs font-semibold text-[#5A6D60]">
                        {ind.description}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {ind.scaleLabels.map((label, sIdx) => {
                        const val = sIdx + 1;
                        const active = scores[ind.id] === val;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() =>
                              setScores((prev) => ({
                                ...prev,
                                [ind.id]: val,
                              }))
                            }
                            className={`rounded-xl border-2 px-2.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                              active
                                ? "border-[#55A66F] bg-[#2F7A48] text-white"
                                : "border-[#DCE6D5] bg-white text-[#26352B] hover:border-[#55A66F]"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold">
                  Catatan Fasilitator
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tuliskan umpan balik praktik menyusun menu atau saran pendampingan..."
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSaving || !participantId || !indicators.length || Object.keys(scores).length < indicators.length}
                className="w-full"
              >
                <Save className="h-5 w-5" />
                {isSaving
                  ? "Menyimpan Evaluasi..."
                  : "Simpan Evaluasi Keterampilan"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Assessment History */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Riwayat Penilaian Peserta</CardTitle>
            <CardDescription>
              {skillRecords.length} catatan evaluasi tersimpan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {skillRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border-2 border-[#E9EFE0] bg-[#FFFDF7] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-extrabold text-[#26352B]">
                      {rec.participantName}
                    </p>
                    <p className="text-xs font-bold text-[#5A6D60]">
                      {rec.participantCode} • {formatDateID(rec.assessedAt)}
                    </p>
                  </div>
                  <Badge variant="green">
                    {rec.totalScore}/{rec.maxPossibleScore}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#5A6D60]">
                  Catatan: {rec.notes}
                </p>
                <p className="text-[11px] font-bold text-[#687A6E]">
                  Penilai: {rec.facilitatorName}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
