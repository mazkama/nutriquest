import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "min-h-12 w-full rounded-2xl border-2 border-[#DCE6D5] bg-white px-4 py-2.5 text-base text-[#26352B] placeholder:text-[#687A6E] transition-colors focus:border-[#55A66F] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-24 w-full rounded-2xl border-2 border-[#DCE6D5] bg-white px-4 py-3 text-base text-[#26352B] placeholder:text-[#687A6E] transition-colors focus:border-[#55A66F] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "min-h-12 w-full rounded-2xl border-2 border-[#DCE6D5] bg-white px-4 py-2.5 text-base font-semibold text-[#26352B] transition-colors focus:border-[#55A66F] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
