"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, LayoutGrid, Plus, Search, UserRound, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Beranda", icon: Home, exact: true },
  { href: "/katalog", label: "Katalog", icon: LayoutGrid },
  { href: "/lapor/hilang", label: "Lapor", icon: Plus, accent: true },
  { href: "/riwayat", label: "Riwayat", icon: Clock3 },
  { href: "/akun", label: "Akun", icon: UserRound },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-1">
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          if (item.accent) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-1 flex-col items-center justify-center gap-0.5"
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                    active ? "bg-primary text-white" : "bg-blueLight text-primary",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <span className={cn("text-[10px] font-medium", active ? "text-primary" : "text-muted")}>
                  {item.label}
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium",
                active ? "text-primary" : "text-muted",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function SearchShortcut() {
  return (
    <Link
      href="/katalog"
      className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-sm text-muted"
    >
      <Search className="h-4 w-4" />
      Cari barang
    </Link>
  );
}

export function BellLink({ unread = 0 }: { unread?: number }) {
  return (
    <Link
      href="/notifikasi"
      className="relative flex h-10 w-10 items-center justify-center rounded-xl text-navy hover:bg-bg"
      aria-label="Notifikasi"
    >
      <Bell className="h-5 w-5" strokeWidth={1.9} />
      {unread > 0 ? (
        <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red px-1 text-[9px] font-bold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}
