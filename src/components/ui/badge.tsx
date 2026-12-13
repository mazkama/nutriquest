import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs sm:text-sm font-bold",
  {
    variants: {
      variant: {
        green: "border-[#A8D5A2] bg-[#A8D5A2]/35 text-[#1F5330]",
        orange: "border-[#FFA94D] bg-[#FFA94D]/25 text-[#7B3B00]",
        yellow: "border-[#FFD166] bg-[#FFD166]/40 text-[#6E4B00]",
        pink: "border-[#F7C8C8] bg-[#F7C8C8]/50 text-[#7A2727]",
        neutral: "border-[#DCE6D5] bg-[#F4F6F3] text-[#5A6D60]",
      },
    },
    defaultVariants: {
      variant: "green",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
