import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export type BadgeTone = "blue" | "green" | "amber" | "red" | "navy" | "muted" | "yellow";

const tones: Record<BadgeTone, string> = {
  blue: "bg-blueLight text-primary",
  green: "bg-greenLight text-green",
  amber: "bg-amberLight text-amber",
  red: "bg-redLight text-red",
  navy: "bg-navy text-white",
  muted: "bg-bg text-muted",
  yellow: "bg-accent text-navy",
};

export function Badge({
  children,
  tone = "blue",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const itemTone: Record<string, BadgeTone> = {
  with_finder: "muted",
  stored: "blue",
  claimed: "amber",
  returned: "green",
  archived: "muted",
  pending: "amber",
  published: "green",
  rejected: "red",
  approved: "green",
  cancelled: "muted",
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label: string;
  className?: string;
}) {
  return (
    <Badge tone={itemTone[status] ?? "blue"} className={className}>
      {label}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const label =
    role === "admin"
      ? "Admin kampus"
      : role === "security"
        ? "Security"
        : role === "dosen"
          ? "Dosen"
          : role === "staf"
            ? "Staf"
            : "Mahasiswa";
  return <Badge tone={role === "admin" ? "navy" : role === "security" ? "blue" : "muted"}>{label}</Badge>;
}
