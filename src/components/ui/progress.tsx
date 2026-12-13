import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  indicatorClassName?: string;
  label?: string;
}

export function Progress({
  value,
  max = 100,
  className,
  indicatorClassName,
  label,
}: ProgressProps) {
  const pct =
    max <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#5A6D60]">
          <span>{label}</span>
          <span className="text-[#26352B]">{pct}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          "h-4 w-full overflow-hidden rounded-full bg-[#E9EFE0] p-0.5",
          className
        )}
      >
        <div
          className={cn(
            "h-full rounded-full bg-[#55A66F] transition-all duration-500 ease-out",
            indicatorClassName
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
