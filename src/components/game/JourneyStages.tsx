import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, Gamepad2, Lock, Trophy } from "lucide-react";
import { formatOpensAt, type Journey } from "@/lib/game/flow-rules";
import type { AssessmentSummary } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type Status = "done" | "active" | "locked";

function Stage({
  number, title, status, icon: Icon, children,
}: {
  number: number; title: string; status: Status; icon: typeof Gamepad2; children: React.ReactNode;
}) {
  return (
    <li
      className={`flex flex-col gap-3 rounded-3xl border-2 bg-white p-5 ${
        status === "done" ? "border-[#A8D5A2]" : status === "active" ? "border-[#FFA94D] shadow-[0_10px_28px_-14px_rgba(194,65,12,0.4)]" : "border-[#E9EFE0]"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
            status === "done" ? "bg-[#2F7A48] text-white" : status === "active" ? "bg-[#FFD166]/50 text-[#C2410C]" : "bg-[#F4F6F3] text-[#687A6E]"
          }`}
        >
          {status === "done" ? <CheckCircle2 className="h-6 w-6" /> : status === "locked" ? <Lock className="h-5 w-5" /> : <Icon className="h-6 w-6" />}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#687A6E]">Tahap {number}</p>
          <h3 className="font-black text-[#26352B]">{title}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 text-sm font-semibold text-[#5A6D60]">{children}</div>
    </li>
  );
}

function Requirement({ met, children }: { met: boolean; children: React.ReactNode }) {
  return (
    <li className={`flex items-start gap-2 ${met ? "text-[#2F7A48]" : "text-[#5A6D60]"}`}>
      {met ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]" />}
      <span>{children}</span>
    </li>
  );
}

/** The participant's three stages — pre-test, missions (in rounds), post-test — with what to do next. */
export function JourneyStages({
  journey, preTest, postTest, nextMissionHref,
}: {
  journey: Journey;
  preTest: AssessmentSummary | null;
  postTest: AssessmentSummary | null;
  nextMissionHref: string;
}) {
  const { gate, settings } = journey;
  const gameStatus: Status = !preTest ? "locked" : gate.roundsMet ? "done" : "active";
  const postStatus: Status = postTest ? "done" : journey.postTestOpen ? "active" : "locked";

  return (
    <ol className="grid grid-cols-1 gap-4 lg:grid-cols-3" aria-label="Tahapan NutriQuest">
      <Stage number={1} title="Pre-test" status={preTest ? "done" : "active"} icon={ClipboardCheck}>
        {preTest ? (
          <p>Nilai awal Ibu: <strong className="text-[#26352B]">{preTest.totalScore}%</strong> ({preTest.correctCount}/{preTest.totalQuestions} benar).</p>
        ) : (
          <>
            <p>Jawab beberapa soal singkat untuk mengukur pemahaman awal. Dikerjakan sekali.</p>
            <Link href="/assessment/pre-test" className={buttonVariants({ variant: "primary", size: "sm", className: "mt-auto w-full" })}>
              Kerjakan Pre-test <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        )}
      </Stage>

      <Stage number={2} title="Rangkaian Game" status={gameStatus} icon={Gamepad2}>
        {!preTest ? (
          <p>Terbuka setelah pre-test selesai.</p>
        ) : gate.roundsMet ? (
          <p>{settings.minRounds} putaran kelima misi sudah selesai. Ibu tetap boleh bermain lagi kapan saja.</p>
        ) : (
          <>
            <p>
              Mainkan kelima misi sebanyak <strong className="text-[#26352B]">{settings.minRounds} putaran</strong>.
              {gate.currentRound > 1 ? " Putaran berikutnya mengulang misi yang sama agar materinya makin melekat." : ""}
            </p>
            <Progress
              value={gate.currentRoundDone}
              max={gate.missionCount || 5}
              label={`Putaran ${gate.currentRound} dari ${settings.minRounds}: ${gate.currentRoundDone}/${gate.missionCount} misi`}
            />
            <Link href={nextMissionHref} className={buttonVariants({ variant: "primary", size: "sm", className: "mt-auto w-full" })}>
              Lanjut Bermain <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        )}
      </Stage>

      <Stage number={3} title="Post-test" status={postStatus} icon={Trophy}>
        {postTest ? (
          <>
            <p>
              Nilai akhir: <strong className="text-[#26352B]">{postTest.totalScore}%</strong>
              {preTest ? ` (awal ${preTest.totalScore}%).` : "."}
            </p>
            <Link href="/hasil" className={buttonVariants({ variant: "secondary", size: "sm", className: "mt-auto w-full" })}>
              Lihat Hasil Akhir <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        ) : journey.postTestOpen ? (
          <>
            <p>Semua syarat terpenuhi. Kerjakan post-test untuk melihat perkembangan Ibu.</p>
            <Link href="/assessment/post-test" className={buttonVariants({ variant: "primary", size: "sm", className: "mt-auto w-full" })}>
              Kerjakan Post-test <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        ) : (
          <>
            <p>Terbuka jika kedua syarat ini terpenuhi:</p>
            <ul className="space-y-1.5">
              <Requirement met={gate.roundsMet}>
                Main {settings.minRounds} putaran penuh ({Math.min(gate.rounds, settings.minRounds)}/{settings.minRounds})
              </Requirement>
              <Requirement met={gate.waitMet}>
                {gate.opensAt
                  ? gate.waitMet
                    ? `Jeda ${settings.delayHours} jam sudah lewat`
                    : `Tunggu hingga ${formatOpensAt(gate.opensAt)}`
                  : `Tunggu ${settings.delayHours} jam setelah putaran pertama selesai`}
              </Requirement>
            </ul>
          </>
        )}
      </Stage>
    </ol>
  );
}

/** Next mission to play: the first one not yet finished in the current round. */
export function nextMissionSlug(journey: Journey, orderedSlugs: string[]) {
  const target = journey.gate.roundsMet ? 1 : journey.gate.currentRound;
  return orderedSlugs.find((slug) => (journey.completions[slug] ?? 0) < target) ?? orderedSlugs[0];
}
