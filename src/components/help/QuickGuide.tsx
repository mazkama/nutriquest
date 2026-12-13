"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Lightbulb, X } from "lucide-react";
import { getGuide } from "@/lib/help/guides";
import type { UserRole } from "@/types";

export const OPEN_GUIDE_EVENT = "nq-open-guide";
const storageKey = (id: string) => `nq-guide-hidden-${id}`;

/** Asks the quick guide on the current page to open (used by the "Bantuan" buttons). */
export function openQuickGuide() {
  window.dispatchEvent(new Event(OPEN_GUIDE_EVENT));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Collapsible step-by-step help for the current page and role.
 * Open on first visit; once closed it stays closed for that page until "Bantuan" is pressed.
 */
export function QuickGuide({ pathname, role }: { pathname: string; role: UserRole }) {
  const guide = getGuide(pathname, role);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!guide) return;
    setOpen(localStorage.getItem(storageKey(guide.id)) !== "1");
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_GUIDE_EVENT, reopen);
    return () => window.removeEventListener(OPEN_GUIDE_EVENT, reopen);
  }, [guide]);

  if (!guide) return null;

  const toggle = (next: boolean) => {
    setOpen(next);
    if (next) localStorage.removeItem(storageKey(guide.id));
    else localStorage.setItem(storageKey(guide.id), "1");
  };

  return (
    <section aria-label="Panduan cepat" className="mb-5 rounded-2xl border-2 border-[#FFD166] bg-[#FFFBEF]">
      <button type="button" onClick={() => toggle(!open)} aria-expanded={open}
        className="flex w-full cursor-pointer items-center gap-2 px-4 py-3 text-left">
        <Lightbulb className="h-5 w-5 shrink-0 text-[#C28200]" />
        <span className="flex-1 text-sm font-extrabold text-[#26352B]">
          Panduan cepat: {guide.title}
        </span>
        <span className="text-xs font-bold text-[#8A6A00]">{open ? "Sembunyikan" : "Tampilkan"}</span>
        {open ? <X className="h-4 w-4 text-[#8A6A00]" /> : <ChevronDown className="h-4 w-4 text-[#8A6A00]" />}
      </button>
      {open ? (
        <div className="space-y-2 px-4 pb-4">
          <ol className="space-y-1.5">
            {guide.steps.map((step, index) => (
              <li key={step} className="flex gap-2.5 text-sm font-semibold text-[#4A3B00]">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFD166] text-[11px] font-black text-[#26352B]">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="pt-1 text-xs font-semibold text-[#8A6A00]">
            Tip: arahkan kursor (atau ketuk di HP) ke ikon ? untuk penjelasan singkat.{" "}
            <Link href="/panduan" className="font-extrabold underline">Panduan lengkap</Link>
          </p>
        </div>
      ) : null}
    </section>
  );
}
