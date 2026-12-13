import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { cn } from "@/lib/utils";

/** A grey block that gently pulses while content loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-xl bg-[#E4EBE0] motion-reduce:animate-none", className)} />;
}

/** Full-screen splash shown while the app shell gets its first data. */
export function LoadingScreen({ label = "Memuat NutriQuest" }: { label?: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#F4F6F3] px-6" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="relative">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#A8D5A2]/50 motion-reduce:animate-none" />
          <NutriLogo className="relative h-16 w-16" />
        </div>
        <div className="space-y-2">
          <p className="text-lg font-black text-[#26352B]">NutriQuest</p>
          <p className="text-sm font-bold text-[#5A6D60]">{label}…</p>
        </div>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-[#E4EBE0]">
          <div className="nq-loading-bar h-full w-1/3 rounded-full bg-[#2F7A48]" />
        </div>
      </div>
    </main>
  );
}

/** Placeholder for a page body: a header card and a grid of cards. Shown inside the existing layout. */
export function PageSkeleton({ cards = 3, label = "Memuat halaman" }: { cards?: number; label?: string }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}…</span>
      <div className="space-y-4 rounded-3xl border-2 border-[#E9EFE0] bg-white p-6">
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-9 w-3/4 max-w-md" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-4 w-2/3 max-w-lg" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="space-y-3 rounded-3xl border-2 border-[#E9EFE0] bg-white p-5">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-3xl border-2 border-[#E9EFE0] bg-white p-5">
        <Skeleton className="h-5 w-48" />
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}
      </div>
    </div>
  );
}
