import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blueLight text-primary">
        {icon ?? <Search className="h-6 w-6" />}
      </div>
      <h3 className="text-lg font-bold text-navy">{title}</h3>
      {description ? <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Alert({
  children,
  tone = "blue",
  className,
}: {
  children: ReactNode;
  tone?: "blue" | "amber" | "green" | "red";
  className?: string;
}) {
  const map = {
    blue: "border-[#cfe0f7] bg-blueLight text-[#1e4fa3]",
    amber: "border-[#f5e1a6] bg-amberLight text-amber",
    green: "border-[#c8e9d8] bg-greenLight text-green",
    red: "border-[#f2c9c9] bg-redLight text-red",
  } as const;
  return (
    <div className={cn("rounded-xl border px-4 py-3 text-[13px] leading-relaxed", map[tone], className)}>
      {children}
    </div>
  );
}

export function Delta({
  before,
  after,
  className,
}: {
  before?: string | null;
  after?: string | null;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1.5 text-[12px] text-muted", className)}>
      <span>{before ?? "—"}</span>
      <span aria-hidden>→</span>
      <span className="font-semibold text-navy">{after ?? "—"}</span>
    </span>
  );
}
