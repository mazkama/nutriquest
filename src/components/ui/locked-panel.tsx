import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export interface LockedStep {
  label: string;
  detail: string;
  done: boolean;
}

/**
 * Full-width "not open yet" state: says why the page is locked and shows the participant's
 * three-stage journey (pre-test → five levels → post-test) with the next action.
 */
export function LockedPanel({
  title,
  description,
  steps,
  action,
}: {
  title: string;
  description: string;
  steps: LockedStep[];
  action: { href: string; label: string };
}) {
  const nextIndex = steps.findIndex((step) => !step.done);
  return (
    <div className="space-y-6">
      <section className="nq-card-soft flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-7">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFD166]/40 text-[#C2410C]">
          <Lock className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-2xl font-black text-[#26352B] sm:text-3xl">{title}</h1>
          <p className="font-semibold text-[#5A6D60]">{description}</p>
        </div>
        <Link href={action.href} className={buttonVariants({ variant: "primary", className: "w-full sm:w-auto" })}>
          {action.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {steps.map((step, index) => {
          const isNext = index === nextIndex;
          return (
            <li
              key={step.label}
              className={`flex items-start gap-3 rounded-3xl border-2 bg-white p-5 ${
                step.done ? "border-[#A8D5A2]" : isNext ? "border-[#FFA94D]" : "border-[#E9EFE0]"
              }`}
            >
              {step.done ? (
                <CheckCircle2 className="h-7 w-7 shrink-0 text-[#2F7A48]" />
              ) : (
                <Circle className={`h-7 w-7 shrink-0 ${isNext ? "text-[#C2410C]" : "text-[#C9D4C2]"}`} />
              )}
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#687A6E]">Langkah {index + 1}</p>
                <p className="font-black text-[#26352B]">{step.label}</p>
                <p className={`text-sm font-semibold ${step.done ? "text-[#2F7A48]" : isNext ? "text-[#C2410C]" : "text-[#5A6D60]"}`}>
                  {step.done ? "Selesai" : isNext ? `Berikutnya: ${step.detail}` : step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
