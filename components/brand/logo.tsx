import Link from "next/link";
import { Search } from "lucide-react";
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
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full">
        <Search
          className={cn("h-8 w-8 -rotate-12", light ? "text-accent" : "text-primary")}
          strokeWidth={2.4}
        />
        <span className="absolute bottom-1 right-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-white/80 group-hover:scale-110 transition-transform" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[11px] font-bold tracking-[0.08em]",
            light ? "text-accent" : "text-primary",
          )}
        >
          UNESA
        </span>
        <span
          className={cn(
            "mt-0.5 text-[16px] font-bold tracking-tight",
            light ? "text-white" : "text-navy",
          )}
        >
          Find &amp; Return
        </span>
        {!compact ? <span className="sr-only">UNESA Find &amp; Return</span> : null}
      </span>
    </Link>
  );
}
