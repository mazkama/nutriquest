"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Thin bar at the top of the screen that starts the moment an internal link is
 * clicked and finishes when the new page is shown, so navigation never feels stuck.
 */
function Progress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = React.useState<"idle" | "loading" | "done">("idle");
  const safety = React.useRef<number | undefined>(undefined);

  // Start on clicks that lead to another page of this site.
  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      setState("loading");
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(() => setState("idle"), 15000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Finish when the URL actually changed.
  React.useEffect(() => {
    setState((current) => (current === "loading" ? "done" : current));
    window.clearTimeout(safety.current);
    const hide = window.setTimeout(() => setState((current) => (current === "done" ? "idle" : current)), 300);
    return () => window.clearTimeout(hide);
  }, [pathname, search]);

  if (state === "idle") return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-1" role="progressbar" aria-label="Memuat halaman">
      <div className={state === "loading" ? "nq-nav-progress h-full bg-[#2F7A48]" : "nq-nav-done h-full bg-[#2F7A48]"} />
    </div>
  );
}

export function NavigationProgress() {
  return (
    <React.Suspense fallback={null}>
      <Progress />
    </React.Suspense>
  );
}
