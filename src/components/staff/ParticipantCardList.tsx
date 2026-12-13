import * as React from "react";
import { AGE_GROUP_LABELS } from "@/lib/utils";
import type { StaffParticipantSummary } from "@/types";

/** Phone-friendly replacement for the participant table: one card per participant. */
export function ParticipantCardList({ participants, actions, className }: {
  participants: StaffParticipantSummary[];
  actions: (participant: StaffParticipantSummary) => React.ReactNode;
  className?: string;
}) {
  if (!participants.length) {
    return <p className={`py-6 text-center text-sm font-semibold text-[#8A9C90] ${className ?? ""}`}>Belum ada peserta.</p>;
  }
  return (
    <ul className={`space-y-3 ${className ?? ""}`}>
      {participants.map((p) => (
        <li key={p.id} className="space-y-3 rounded-2xl border-2 border-[#E9EFE0] bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="break-words font-extrabold text-[#26352B]">{p.fullName}</p>
              <p className="break-all text-xs font-extrabold text-[#55A66F]">{p.participantCode}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#FFF9ED] px-2.5 py-1 text-[11px] font-extrabold text-[#5A6D60]">
              {AGE_GROUP_LABELS[p.toddlerAgeGroup] ?? "-"}
            </span>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#FAFBF8] p-2">
              <dt className="text-[10px] font-bold text-[#8A9C90]">Level</dt>
              <dd className="text-sm font-black text-[#26352B]">{p.completedLevels}/5</dd>
            </div>
            <div className="rounded-xl bg-[#FAFBF8] p-2">
              <dt className="text-[10px] font-bold text-[#8A9C90]">Pre-test</dt>
              <dd className="text-sm font-black text-[#26352B]">{p.preTestScore !== null ? `${p.preTestScore}%` : "-"}</dd>
            </div>
            <div className="rounded-xl bg-[#FAFBF8] p-2">
              <dt className="text-[10px] font-bold text-[#8A9C90]">Post-test</dt>
              <dd className="text-sm font-black text-[#3F8A58]">{p.postTestScore !== null ? `${p.postTestScore}%` : "-"}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">{actions(p)}</div>
        </li>
      ))}
    </ul>
  );
}
