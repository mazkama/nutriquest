import * as React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedbackBannerProps {
  variant: "success" | "error" | "info" | "warning";
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
}

export function FeedbackBanner({
  variant,
  title,
  description,
  className,
  children,
}: FeedbackBannerProps) {
  const styles = {
    success: {
      box: "border-[#55A66F] bg-[#A8D5A2]/30 text-[#1F5330]",
      Icon: CheckCircle2,
    },
    error: {
      box: "border-[#E05252] bg-[#F7C8C8]/45 text-[#7A2727]",
      Icon: AlertCircle,
    },
    warning: {
      box: "border-[#FFA94D] bg-[#FFD166]/30 text-[#6E4B00]",
      Icon: AlertCircle,
    },
    info: {
      box: "border-[#A8D5A2] bg-[#FFF9ED] text-[#26352B]",
      Icon: Info,
    },
  }[variant];

  const Icon = styles.Icon;

  return (
    <div
      role="status"
      className={cn(
        "animate-pop-in flex items-start gap-3 rounded-2xl border-2 p-4",
        styles.box,
        className
      )}
    >
      <Icon className="mt-0.5 h-6 w-6 shrink-0" />
      <div className="flex-1 space-y-1">
        <p className="font-extrabold text-base">{title}</p>
        {description ? (
          <p className="text-sm sm:text-base leading-relaxed opacity-90">
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </div>
  );
}
