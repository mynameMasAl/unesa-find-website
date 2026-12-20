import Link from "next/link";
import { Clock3, LogOut, UserRound } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { DesktopNav } from "@/components/site/desktop-nav";
import { BellLink } from "@/components/site/mobile-nav";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import type { Profile } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/constants";
import { initials } from "@/lib/format";

export function SiteHeader({
  profile,
  unread,
}: {
  profile: Profile | null;
  unread: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <DesktopNav />
        <div className="flex items-center gap-1.5">
          <BellLink unread={unread} />
          {profile ? (
            <>
              <Link
                href="/riwayat"
                aria-label="Riwayat aktivitas"
                title="Riwayat aktivitas"
                className="hidden h-10 w-10 items-center justify-center rounded-xl text-navy hover:bg-bg md:flex"
              >
                <Clock3 className="h-5 w-5" strokeWidth={1.9} />
              </Link>
              <Link
                href={profile.role === "admin" ? "/admin" : profile.role === "security" ? "/security" : "/akun"}
                className="hidden items-center gap-2 rounded-xl border border-line px-2.5 py-1.5 hover:bg-bg sm:flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blueLight text-[11px] font-bold text-primary">
                  {initials(profile.full_name)}
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="max-w-[130px] truncate text-[12px] font-semibold text-navy">
                    {profile.full_name}
                  </span>
                  <span className="text-[10px] text-muted">{ROLE_LABEL[profile.role]}</span>
                </span>
              </Link>
              {(profile.role === "security" || profile.role === "admin") && (
                <Link href={profile.role === "admin" ? "/admin" : "/security"} className={buttonStyles({ size: "sm" })}>
                  Ruang kerja
                </Link>
              )}
            </>
          ) : (
            <Link href="/login" className={buttonStyles({ size: "md", className: "h-10 px-3 sm:px-4" })}>
              <span className="hidden sm:inline">Masuk dengan SSO</span>
              <span className="sm:hidden">Masuk</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function AccountMenu({ profile }: { profile: Profile }) {
  return (
    <div className="flex items-center gap-3">
      <Badge tone="blue">{ROLE_LABEL[profile.role]}</Badge>
      <span className="text-sm text-muted">{profile.email}</span>
    </div>
  );
}

export const accountIcons = { UserRound, LogOut };
