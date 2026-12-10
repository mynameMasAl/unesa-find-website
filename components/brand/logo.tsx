import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  compact = false,
  light = false,
  className,
}: {
  compact?: boolean;
  light?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/brand/unesa-logo.png"
        alt="Lambang Universitas Negeri Surabaya"
        width={39}
        height={43}
        className={cn(
          "w-auto shrink-0 object-contain transition-transform group-hover:scale-[1.03]",
          compact ? "h-9" : "h-11",
        )}
      />
      <span
        className={cn(
          "h-7 w-px shrink-0",
          light ? "bg-white/20" : "bg-line",
        )}
        aria-hidden
      />
      <span
        className={cn(
          "whitespace-nowrap font-bold leading-none tracking-tight",
          light ? "text-[13px] text-white" : "text-[15px] text-navy sm:text-[16px]",
        )}
      >
        UNESA Find &amp; Return
      </span>
    </Link>
  );
}
