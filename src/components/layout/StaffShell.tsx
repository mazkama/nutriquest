"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen, CheckSquare, ClipboardList, FileSpreadsheet, Gamepad2, LayoutDashboard, LogOut,
  LifeBuoy, MoreHorizontal, Settings, Users, X, type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/features/auth/actions";
import { cn, ROLE_LABELS } from "@/lib/utils";
import { NutriLogo } from "@/components/illustrations/NutriIllustrations";
import { Tip } from "@/components/help/Tip";
import { QuickGuide, openQuickGuide } from "@/components/help/QuickGuide";
import type { UserProfile } from "@/types";

type NavItem = { href: string; label: string; icon: LucideIcon; group: string; hint: string };

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, group: "Utama", hint: "Statistik peserta dan grafik pre-test dan post-test." },
  { href: "/admin/participants", label: "Peserta & Peran", icon: Users, group: "Utama", hint: "Buat kode peserta, akun staf, ubah peran, dan hapus akun." },
  { href: "/admin/reports", label: "Laporan", icon: FileSpreadsheet, group: "Utama", hint: "Tabel nilai semua peserta dan ekspor PDF, Excel, atau CSV." },
  { href: "/admin/games", label: "Game & Aturan", icon: Gamepad2, group: "Konten", hint: "Atur lima misi, aturan piring, profil balita, dan kartu tantangan." },
  { href: "/admin/education", label: "Materi & Pangan", icon: BookOpen, group: "Konten", hint: "Tambah, ubah, atau hapus artikel, bahan pangan, dan panduan porsi." },
  { href: "/admin/assessments", label: "Instrumen Asesmen", icon: ClipboardList, group: "Konten", hint: "Bank soal pre-test dan post-test, serta indikator keterampilan." },
  { href: "/facilitator", label: "Portal Fasilitator", icon: Users, group: "Pendampingan", hint: "Buat kode peserta dan pantau peserta saat sesi." },
  { href: "/assessment/skills", label: "Nilai Keterampilan", icon: CheckSquare, group: "Pendampingan", hint: "Isi checklist observasi keterampilan ibu." },
  { href: "/education", label: "Lihat Materi", icon: BookOpen, group: "Pendampingan", hint: "Lihat materi edukasi seperti yang tampil untuk peserta." },
  { href: "/admin/settings", label: "Konfigurasi", icon: Settings, group: "Sistem", hint: "Informasi konfigurasi dan keamanan aplikasi." },
];

const FACILITATOR_NAV: NavItem[] = [
  { href: "/facilitator", label: "Peserta", icon: Users, group: "Pendampingan", hint: "Buat kode peserta, pantau progres, dan unduh laporan." },
  { href: "/assessment/skills", label: "Keterampilan", icon: CheckSquare, group: "Pendampingan", hint: "Isi checklist observasi keterampilan ibu." },
  { href: "/education", label: "Materi", icon: BookOpen, group: "Pendampingan", hint: "Lihat materi edukasi gizi balita." },
];

/** Number of items shown directly in the mobile bottom bar; the rest go into "Lainnya". */
const MOBILE_SLOTS = 4;

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function StaffShell({ profile, children }: { profile: UserProfile; children: React.ReactNode }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const nav = profile.role === "admin" ? ADMIN_NAV : FACILITATOR_NAV;
  const groups = [...new Set(nav.map((item) => item.group))];
  const overflow = nav.length > MOBILE_SLOTS + 1;
  const primary = overflow ? nav.slice(0, MOBILE_SLOTS) : nav;
  const secondary = overflow ? nav.slice(MOBILE_SLOTS) : [];
  const secondaryActive = secondary.some((item) => isActive(pathname, item.href));

  React.useEffect(() => setMoreOpen(false), [pathname]);

  const logout = (
    <form action={logoutAction}>
      <button type="submit" className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold text-[#B93838] hover:bg-[#F7C8C8]/40">
        <LogOut className="h-4 w-4" />Keluar
      </button>
    </form>
  );

  return (
    <div className="min-h-screen bg-[#FFF9ED]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto border-r-2 border-[#E9EFE0] bg-white lg:flex">
        <Link href={nav[0]!.href} className="flex items-center gap-2.5 px-5 py-5">
          <NutriLogo className="h-10 w-10" />
          <div className="leading-tight">
            <span className="block text-lg font-black text-[#26352B]">NutriQuest</span>
            <span className="block text-xs font-bold text-[#55A66F]">{ROLE_LABELS[profile.role]}</span>
          </div>
        </Link>
        <nav aria-label="Navigasi staf" className="flex-1 space-y-5 px-3 pb-4">
          {groups.map((group) => (
            <div key={group} className="space-y-1">
              <p className="px-3 text-[11px] font-black uppercase tracking-wider text-[#8A9C90]">{group}</p>
              {nav.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                return (
                  <Tip key={item.href} text={item.hint} side="right" className="flex w-full">
                    <Link href={item.href} aria-current={active ? "page" : undefined}
                      className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold transition-colors",
                        active ? "bg-[#55A66F] text-white" : "text-[#5A6D60] hover:bg-[#A8D5A2]/25 hover:text-[#26352B]")}>
                      <Icon className="h-4 w-4" />{item.label}
                    </Link>
                  </Tip>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t-2 border-[#E9EFE0] p-3">
          <p className="truncate px-3 pb-2 text-sm font-bold text-[#26352B]">{profile.fullName}</p>
          <button type="button" onClick={openQuickGuide}
            className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold text-[#8A6A00] hover:bg-[#FFD166]/30">
            <LifeBuoy className="h-4 w-4" />Bantuan halaman ini
          </button>
          {logout}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b-2 border-[#E9EFE0] bg-[#FFF9ED]/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href={nav[0]!.href} className="flex items-center gap-2">
          <NutriLogo className="h-9 w-9" />
          <span className="text-base font-black text-[#26352B]">NutriQuest</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#55A66F]">{ROLE_LABELS[profile.role]}</span>
          <button type="button" onClick={openQuickGuide} aria-label="Bantuan halaman ini"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFD166] bg-white text-[#8A6A00]">
            <LifeBuoy className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:ml-64 lg:px-8 lg:pb-10">
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          <QuickGuide key={pathname} pathname={pathname} role={profile.role} />
          {children}
        </div>
      </main>

      {/* Mobile "more" sheet */}
      {moreOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu lainnya">
          <button type="button" aria-label="Tutup menu" className="absolute inset-0 bg-[#26352B]/40" onClick={() => setMoreOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 space-y-1 rounded-t-3xl bg-white p-4 pb-8">
            <div className="flex items-center justify-between px-3 pb-2">
              <p className="font-black text-[#26352B]">Menu Lainnya</p>
              <button type="button" aria-label="Tutup" onClick={() => setMoreOpen(false)} className="rounded-full p-1.5 text-[#5A6D60] hover:bg-[#FFF9ED]">
                <X className="h-5 w-5" />
              </button>
            </div>
            {secondary.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href);
              return (
                <Link key={item.href} href={item.href}
                  className={cn("flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-extrabold",
                    active ? "bg-[#55A66F] text-white" : "text-[#26352B] hover:bg-[#FFF9ED]")}>
                  <Icon className="h-5 w-5" />{item.label}
                </Link>
              );
            })}
            <div className="border-t-2 border-[#E9EFE0] pt-2">{logout}</div>
          </div>
        </div>
      ) : null}

      {/* Mobile bottom navigation */}
      <nav aria-label="Navigasi staf mobile" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#E9EFE0] bg-white/95 px-2 py-2 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md justify-around gap-1">
          {primary.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href}
                className={cn("flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-extrabold",
                  active ? "bg-[#55A66F] text-white" : "text-[#5A6D60]")}>
                <Icon className="h-5 w-5" /><span className="truncate">{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
          {overflow ? (
            <button type="button" onClick={() => setMoreOpen(true)} aria-expanded={moreOpen}
              className={cn("flex min-h-12 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-extrabold",
                secondaryActive ? "bg-[#55A66F] text-white" : "text-[#5A6D60]")}>
              <MoreHorizontal className="h-5 w-5" /><span>Lainnya</span>
            </button>
          ) : (
            <form action={logoutAction} className="flex flex-1">
              <button type="submit" className="flex min-h-12 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-extrabold text-[#B93838]">
                <LogOut className="h-5 w-5" /><span>Keluar</span>
              </button>
            </form>
          )}
        </div>
      </nav>
    </div>
  );
}
