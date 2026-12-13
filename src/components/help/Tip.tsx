"use client";

import * as React from "react";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "right";

const BUBBLE_POSITION: Record<Side, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  right: "left-full top-1/2 ml-3 -translate-y-1/2",
};

const EDGE = 8;

/**
 * Shows a short explanation when the pointer hovers over the wrapped element,
 * or when it receives keyboard focus / a tap on touch screens.
 * The bubble is display:none while hidden (so it never widens the page) and is
 * nudged back inside the viewport when shown near a screen edge.
 */
export function Tip({ text, side = "top", className, children }: {
  text: string;
  side?: Side;
  className?: string;
  children: React.ReactNode;
}) {
  const bubble = React.useRef<HTMLSpanElement>(null);

  const keepInside = () => requestAnimationFrame(() => {
    const el = bubble.current;
    if (!el) return;
    el.style.marginLeft = "0px";
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const limit = document.documentElement.clientWidth - EDGE;
    const shift = rect.right > limit ? limit - rect.right : rect.left < EDGE ? EDGE - rect.left : 0;
    el.style.marginLeft = `${shift}px`;
  });

  return (
    <span className={cn("group/tip relative inline-flex min-w-0", className)} onMouseEnter={keepInside} onFocus={keepInside}>
      {children}
      <span ref={bubble} role="tooltip"
        className={cn(
          "pointer-events-none absolute z-[60] hidden w-max max-w-[min(16rem,calc(100vw-1rem))] whitespace-normal rounded-xl bg-[#26352B] px-3 py-2 text-left text-xs font-semibold normal-case leading-snug tracking-normal text-white shadow-lg",
          "group-hover/tip:block group-focus-within/tip:block",
          BUBBLE_POSITION[side],
        )}>
        {text}
      </span>
    </span>
  );
}

/** A small "?" icon: hover, focus or tap it to read how a field or button works. */
export function HelpTip({ text, side = "top", className }: { text: string; side?: Side; className?: string }) {
  return (
    <Tip text={text} side={side} className={cn("shrink-0", className)}>
      <button type="button" aria-label={`Bantuan: ${text}`}
        className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full text-[#8A9C90] hover:text-[#55A66F] focus:text-[#55A66F] focus:outline-none">
        <HelpCircle className="h-4 w-4" />
      </button>
    </Tip>
  );
}

/** Field label with an optional help icon. */
export function FieldLabel({ label, help, children, className }: {
  label: string;
  help?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid min-w-0 gap-1 text-sm font-bold", className)}>
      <span className="flex min-w-0 items-center gap-1"><span className="min-w-0">{label}</span>{help ? <HelpTip text={help} /> : null}</span>
      {children}
    </label>
  );
}
