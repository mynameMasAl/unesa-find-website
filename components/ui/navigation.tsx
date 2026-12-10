import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const pages: number[] = [];
  const start = Math.max(1, page - 1);
  const end = Math.min(totalPages, page + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <div className="mt-6 flex items-center justify-between gap-2">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={cn(
          "inline-flex h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-blueLight",
          page <= 1 && "pointer-events-none opacity-40",
        )}
      >
        <ChevronLeft className="h-4 w-4" /> Sebelumnya
      </Link>
      <div className="flex items-center gap-1">
        {pages.map((p) => (
          <Link
            key={p}
            href={buildHref(p)}
            className={cn(
              "flex h-10 min-w-10 items-center justify-center rounded-lg px-2 text-sm font-semibold",
              p === page ? "bg-blueLight text-primary" : "text-navy hover:bg-bg",
            )}
          >
            {p}
          </Link>
        ))}
        <span className="px-1 text-xs text-muted">/ {totalPages}</span>
      </div>
      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page >= totalPages}
        className={cn(
          "inline-flex h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-blueLight",
          page >= totalPages && "pointer-events-none opacity-40",
        )}
      >
        Berikutnya <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
  badge,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-bold leading-tight text-navy sm:text-[32px]">{title}</h1>
        {description ? <p className="mt-2 text-[14px] leading-relaxed text-muted sm:text-[15px]">{description}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {badge}
        {action}
      </div>
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
          {index > 0 ? <span aria-hidden>/</span> : null}
          {item.href ? (
            <Link href={item.href} className="hover:text-primary">
              {item.label}
            </Link>
          ) : (
            <span className="text-navy">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
