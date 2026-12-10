"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Home,
  LayoutGrid,
  Menu,
  Plus,
  ScrollText,
  ShieldCheck,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SimulationStrip } from "@/components/site/simulation-strip";
import type { Profile } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/constants";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

type MenuItem = { href: string; label: string; icon: React.ElementType; exact?: boolean };

const securityMenu: MenuItem[] = [
  { href: "/security", label: "Dasbor", icon: Home, exact: true },
  { href: "/security/inventaris", label: "Inventaris barang", icon: LayoutGrid },
  { href: "/security/klaim", label: "Verifikasi klaim", icon: ShieldCheck },
  { href: "/security/input", label: "Input temuan", icon: Plus },
];

const adminMenu: MenuItem[] = [
  { href: "/admin", label: "Moderasi laporan", icon: ShieldCheck, exact: true },
  { href: "/admin/rekap", label: "Rekapitulasi", icon: BarChart3 },
  { href: "/admin/audit", label: "Log audit", icon: ScrollText },
];

function breadcrumb(pathname: string, mode: "security" | "admin") {
  if (mode === "admin") {
    if (pathname.startsWith("/admin/rekap")) return "Pengelolaan / Rekapitulasi & ekspor";
    if (pathname.startsWith("/admin/audit")) return "Pengelolaan / Log audit";
    return "Pengelolaan / Moderasi laporan";
  }
  if (pathname.startsWith("/security/inventaris")) return "Pos Ketintang / Inventaris & serah terima";
  if (pathname.startsWith("/security/klaim")) return "Pos Ketintang / Verifikasi klaim";
  if (pathname.startsWith("/security/input")) return "Pos Ketintang / Input temuan cepat";
  return "Pos Ketintang / Dasbor security";
}

export function StaffShell({
  profile,
  unread,
  mode,
  children,
}: {
  profile: Profile;
  unread: number;
  mode: "security" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = mode === "admin" ? adminMenu : securityMenu;
  const tip =
    mode === "admin"
      ? {
          title: "Moderasi bertanggung jawab",
          body: "Setiap keputusan tercatat dalam jejak audit.",
        }
      : {
          title: "Aman di tangan petugas",
          body: "Kontak & ciri khusus hanya untuk verifikasi.",
        };

  return (
    <div className="min-h-screen bg-bg lg:flex">
      <aside className="hidden w-[232px] shrink-0 flex-col bg-navy lg:flex">
        <div className="px-5 py-5">
          <Logo light />
        </div>
        <div className="px-5 pb-3 pt-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
            Ruang {mode === "admin" ? "admin" : "security"}
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {menu.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition",
                  active ? "bg-primary text-white shadow-sm" : "text-white/75 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={2} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3">
          <div className="rounded-xl bg-[#1b407a] p-3.5">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <p className="mt-2 text-[12px] font-bold text-white">{tip.title}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-white/65">{tip.body}</p>
          </div>
          <Link href="/akun" className="mt-3 flex items-center gap-2 rounded-lg px-2 py-2 text-white/70 hover:bg-white/5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold">
              {initials(profile.full_name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-semibold text-white">{profile.full_name}</span>
              <span className="block text-[9px] text-white/50">{ROLE_LABEL[profile.role]}</span>
            </span>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-white px-4 lg:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-navy hover:bg-bg lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <p className="hidden text-[13px] text-muted lg:block">{breadcrumb(pathname, mode)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-amberLight px-2 py-1 text-[10px] font-bold tracking-wide text-amber">
              SIMULASI
            </span>
            <Link href="/notifikasi" className="relative rounded-lg p-2 text-navy hover:bg-bg" aria-label="Notifikasi">
              <Bell className="h-4 w-4" />
              {unread > 0 ? (
                <span className="absolute right-1 top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-red px-0.5 text-[8px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blueLight text-[10px] font-bold text-primary">
                {initials(profile.full_name)}
              </span>
              <span className="text-right leading-tight">
                <span className="block text-[11px] font-semibold text-navy">{profile.full_name}</span>
                <span className="block text-[9px] text-muted">
                  {mode === "admin" ? "Admin kampus" : "Petugas • Shift pagi"}
                </span>
              </span>
            </div>
          </div>
        </header>
        <SimulationStrip />
        <main className="flex-1 px-4 py-5 lg:px-7 lg:py-6">{children}</main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-navy/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-[270px] flex-col bg-navy p-4 shadow-float animate-fade-up">
            <div className="flex items-center justify-between">
              <Logo light />
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-white/70 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-6 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
              Ruang {mode === "admin" ? "admin" : "security"}
            </p>
            <nav className="mt-2 space-y-1">
              {menu.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold",
                      active ? "bg-primary text-white" : "text-white/75 hover:bg-white/5",
                    )}
                  >
                    <Icon className="h-4 w-4" /> {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-auto rounded-xl bg-[#1b407a] p-3.5">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <p className="mt-2 text-[12px] font-bold text-white">{tip.title}</p>
              <p className="mt-1 text-[10px] leading-relaxed text-white/65">{tip.body}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
