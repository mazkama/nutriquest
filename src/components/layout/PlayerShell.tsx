"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  Gamepad2,
  Home,
  LifeBuoy,
  LogOut,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import { logoutAction } from "@/features/auth/actions";
import type { getPlayerProgressSnapshotAction } from "@/features/game/actions";
import type { AssessmentSummary } from "@/types";
import { cn } from "@/lib/utils";
import { LoadingScreen } from "@/components/ui/loading";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { StaffShell } from "./StaffShell";
import { Tip } from "@/components/help/Tip";
import { QuickGuide, openQuickGuide } from "@/components/help/QuickGuide";
import { useGameStore } from "@/stores/useGameStore";
import { Badge } from "@/components/ui/badge";

const PLAYER_NAV = [
  { href: "/dashboard", label: "Beranda", icon: Home, hint: "Progres Ibu dan langkah berikutnya." },
  { href: "/game", label: "Peta Game", icon: Gamepad2, hint: "Lima level petualangan. Level terbuka berurutan." },
  { href: "/education", label: "Edukasi", icon: BookOpen, hint: "Materi gizi balita untuk dibaca kapan saja." },
  { href: "/assessment/pre-test", label: "Asesmen", icon: ClipboardCheck, hint: "Pre-test di awal dan post-test di akhir." },
  { href: "/hasil", label: "Hasil", icon: Trophy, hint: "Koin, lencana, nilai, dan unduh menu." },
];

export function PlayerShell({ children, snapshot, preTest, postTest }: {
  children: React.ReactNode;
  snapshot?: Awaited<ReturnType<typeof getPlayerProgressSnapshotAction>>;
  preTest?: AssessmentSummary | null;
  postTest?: AssessmentSummary | null;
}) {
  const pathname = usePathname();
  const profile = useGameStore((state) => state.profile);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (snapshot?.profile) {
      useGameStore.getState().hydrateFromServer({
        profile: snapshot.profile,
        totalPoints: snapshot.totalPoints ?? 0,
        levels: snapshot.levels ?? [],
        earnedBadgeCodes: snapshot.earnedBadgeCodes ?? [],
        mealPlans: snapshot.mealPlans ?? [],
        preTest,
        postTest,
      });
      setReady(true);
    }
  }, [snapshot, preTest, postTest]);

  if (!ready) {
    return <LoadingScreen />;
  }

  // Admin gets the sidebar/bottom-nav staff layout.
  if (profile.role !== "participant") return <StaffShell profile={profile}>{children}</StaffShell>;

  const nav = PLAYER_NAV;

  return (
    <div className="min-h-screen bg-[#F4F6F3] pb-24 lg:pb-10">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#E9EFE0] bg-[#F4F6F3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          <Link href="/dashboard" className="flex min-w-0 shrink items-center gap-2">
            <NutriLogo className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-base sm:text-lg font-black text-[#26352B]">
                NutriQuest
              </span>
              <span className="hidden truncate text-xs font-bold text-[#2F7A48] sm:block">
                Petualangan Piring Sehat
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
              return (
                <Tip key={item.href} text={item.hint} side="bottom">
                <Link
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 whitespace-nowrap rounded-2xl px-3 py-2.5 text-sm font-extrabold transition-colors xl:px-4",
                    active
                      ? "bg-[#2F7A48] text-white"
                      : "text-[#5A6D60] hover:bg-[#A8D5A2]/30 hover:text-[#26352B]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
                </Tip>
              );
            })}
          </nav>

          {/* Points & Role Badge */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {(
              <Tip text="Koin Nutri didapat setiap kali level selesai. Mengulang level tidak menambah koin." side="bottom">
                <Badge variant="yellow" className="px-2.5 py-1.5 sm:px-3" tabIndex={0}>
                  <Sparkles className="h-4 w-4 text-[#B97800]" />
                  <span className="whitespace-nowrap">{profile.totalPoints}<span className="hidden sm:inline"> Koin Nutri</span></span>
                </Badge>
              </Tip>
            )}
            <Tip text="Profil dan Kartu Peserta (kode & QR untuk masuk lagi)." side="bottom">
              <Link href="/profil" aria-label="Profil dan kartu peserta"
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors",
                  pathname.startsWith("/profil")
                    ? "border-[#2F7A48] bg-[#2F7A48] text-white"
                    : "border-[#A8D5A2] bg-white text-[#2F7A48] hover:bg-[#EAF3E7]"
                )}>
                <UserRound className="h-4 w-4" />
              </Link>
            </Tip>
            <Tip text="Buka panduan cepat untuk halaman ini." side="bottom">
              <button type="button" onClick={openQuickGuide} aria-label="Bantuan halaman ini"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#A8D5A2] bg-white text-[#2F7A48] transition-colors hover:bg-[#EAF3E7]">
                <LifeBuoy className="h-4 w-4" />
              </button>
            </Tip>
            <form action={logoutAction}>
              <button
                type="submit"
                title="Keluar"
                aria-label="Keluar dari akun"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#DCE6D5] bg-white text-[#5A6D60] hover:border-[#E05252] hover:text-[#B93838] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6">
        <QuickGuide key={pathname} pathname={pathname} role={profile.role} />
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi utama mobile"
        className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#E9EFE0] bg-white/95 px-2 py-2 backdrop-blur lg:hidden"
      >
        <div className="mx-auto flex max-w-md justify-around gap-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition-colors",
                  active
                    ? "bg-[#2F7A48] text-white"
                    : "text-[#5A6D60] hover:bg-[#F4F6F3]"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
