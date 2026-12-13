import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-bold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#55A66F]/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[#55A66F] text-white shadow-[0_4px_0_0_#3F8A58] hover:bg-[#499562]",
        orange:
          "bg-[#FFA94D] text-[#26352B] shadow-[0_4px_0_0_#E0892F] hover:bg-[#ff9c33]",
        yellow:
          "bg-[#FFD166] text-[#26352B] shadow-[0_4px_0_0_#DFB042] hover:bg-[#ffc84a]",
        secondary:
          "bg-[#A8D5A2]/45 text-[#26352B] border-2 border-[#A8D5A2] hover:bg-[#A8D5A2]/65",
        outline:
          "bg-white text-[#26352B] border-2 border-[#DCE6D5] hover:border-[#55A66F] hover:bg-[#FFF9ED]",
        ghost: "bg-transparent text-[#26352B] hover:bg-[#A8D5A2]/25",
        danger:
          "bg-[#E05252] text-white shadow-[0_4px_0_0_#B93838] hover:bg-[#cc4545]",
      },
      size: {
        sm: "min-h-10 px-4 text-sm",
        md: "min-h-12 px-5 text-base",
        lg: "min-h-14 px-7 text-lg",
        icon: "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
