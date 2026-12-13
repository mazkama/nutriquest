"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "right";

const EDGE = 8;
const GAP = 10;

type Placement = { left: number; top: number; side: Side };

/** Where the bubble's anchor point goes, relative to the trigger. */
function anchor(rect: DOMRect, side: Side): Placement {
  if (side === "right") return { side, left: rect.right + GAP + 8, top: rect.top + rect.height / 2 };
  if (side === "bottom") return { side, left: rect.left + rect.width / 2, top: rect.bottom + GAP };
  return { side, left: rect.left + rect.width / 2, top: rect.top - GAP };
}

const TRANSFORM: Record<Side, string> = {
  right: "translate(0, -50%)",
  bottom: "translate(-50%, 0)",
  top: "translate(-50%, -100%)",
};

/**
 * Shows a short explanation when the pointer rests on the wrapped element,
 * or when it receives keyboard focus / a tap on touch screens.
 * The bubble is rendered in a portal with fixed positioning, so it never
 * changes the size of a scrolling container (no flicker, no extra scrollbar)
 * and is kept inside the viewport.
 */
export function Tip({ text, side = "top", delay = 200, className, children }: {
  text: string;
  side?: Side;
  /** Milliseconds the pointer has to rest before the bubble appears. */
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const trigger = React.useRef<HTMLSpanElement>(null);
  const bubble = React.useRef<HTMLSpanElement>(null);
  const timer = React.useRef<number | undefined>(undefined);
  const [place, setPlace] = React.useState<Placement | null>(null);

  const hide = React.useCallback(() => {
    window.clearTimeout(timer.current);
    setPlace(null);
  }, []);

  const show = (wait: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const el = trigger.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Not enough room above: open below instead.
      const chosen = side === "top" && rect.top < 80 ? "bottom" : side;
      setPlace(anchor(rect, chosen));
    }, wait);
  };

  // Keep the bubble inside the viewport once its size is known.
  React.useLayoutEffect(() => {
    const el = bubble.current;
    if (!place || !el) return;
    el.style.marginLeft = "0px";
    const rect = el.getBoundingClientRect();
    const limit = document.documentElement.clientWidth - EDGE;
    const shift = rect.right > limit ? limit - rect.right : rect.left < EDGE ? EDGE - rect.left : 0;
    el.style.marginLeft = `${shift}px`;
  }, [place]);

  // A fixed bubble would drift away from its trigger: close it on scroll or resize.
  React.useEffect(() => {
    if (!place) return;
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [place, hide]);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <span ref={trigger} className={cn("relative inline-flex min-w-0", className)}
      onMouseEnter={() => show(delay)} onMouseLeave={hide} onFocus={() => show(0)} onBlur={hide}>
      {children}
      {place
        ? createPortal(
            <span ref={bubble} role="tooltip"
              style={{ left: place.left, top: place.top, transform: TRANSFORM[place.side] }}
              className="nq-tip pointer-events-none fixed z-[70] block w-max max-w-[min(16rem,calc(100vw-1rem))] whitespace-normal rounded-xl bg-[#26352B] px-3 py-2 text-left text-xs font-semibold normal-case leading-snug tracking-normal text-white shadow-lg">
              {text}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}

/** A small "?" icon: hover, focus or tap it to read how a field or button works. */
export function HelpTip({ text, side = "top", className }: { text: string; side?: Side; className?: string }) {
  return (
    <Tip text={text} side={side} delay={80} className={cn("shrink-0", className)}>
      <button type="button" aria-label={`Bantuan: ${text}`}
        className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full text-[#687A6E] transition-colors hover:text-[#2F7A48] focus:text-[#2F7A48] focus:outline-none">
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
