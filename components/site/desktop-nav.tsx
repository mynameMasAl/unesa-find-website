"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda", exact: true },
  { href: "/katalog", label: "Katalog" },
  { href: "/cara-kerja", label: "Cara kerja" },
];

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
              active ? "bg-blueLight text-primary" : "text-navy hover:bg-bg",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
