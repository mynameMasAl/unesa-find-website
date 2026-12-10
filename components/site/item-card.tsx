import Link from "next/link";
import { cn } from "@/lib/utils";
import { ITEM_LABEL, MODERATION_LABEL, CLAIM_LABEL } from "@/lib/constants";
import type { PublicReport } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ItemImage } from "@/components/ui/item-image";

export function ItemCard({
  report,
  className,
}: {
  report: PublicReport;
  className?: string;
}) {
  const status = report.type === "found" ? report.item_status : null;
  return (
    <Link
      href={`/katalog/${report.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg">
        <ItemImage
          src={report.photo_url}
          alt={report.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3">
          {status ? (
            <StatusBadge status={status} label={ITEM_LABEL[status]} className="shadow-sm" />
          ) : (
            <Badge tone="amber" className="shadow-sm">
              Hilang
            </Badge>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="line-clamp-1 text-[15px] font-bold text-navy sm:text-base">{report.title}</h3>
        <p className="line-clamp-1 text-[12px] text-muted">
          {report.location_name ?? report.campus} • {report.campus.replace("Kampus ", "")}
        </p>
        <p className="mt-auto pt-1 text-[12px] text-muted">{formatDate(report.event_date)}</p>
      </div>
    </Link>
  );
}

export function CompactReportRow({
  report,
  statusLabel,
}: {
  report: Pick<PublicReport, "id" | "title" | "code" | "type" | "item_status" | "created_at" | "photo_url"> & {
    moderation_status?: string;
  };
  statusLabel?: string;
}) {
  const status = report.type === "found" ? report.item_status : report.moderation_status;
  const label =
    statusLabel ??
    (report.type === "found"
      ? status
        ? ITEM_LABEL[status]
        : "Temuan"
      : status
        ? MODERATION_LABEL[status]
        : "Hilang");
  return (
    <Link
      href={`/katalog/${report.id}`}
      className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5 transition hover:border-primary/30"
    >
      <ItemImage src={report.photo_url} alt={report.title} className="h-12 w-12 rounded-lg" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-navy">{report.title}</p>
        <p className="text-[11px] text-muted">{report.code}</p>
      </div>
      <StatusBadge status={status ?? "pending"} label={label} />
    </Link>
  );
}

export function ClaimStatusBadge({ status }: { status: string }) {
  return <StatusBadge status={status} label={CLAIM_LABEL[status] ?? status} />;
}
