import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function ItemTimeline({
  status,
  compact = false,
}: {
  status: string | null;
  compact?: boolean;
}) {
  const order = ["stored", "claimed", "returned"];
  const currentIndex = status === "with_finder" ? -1 : status ? order.indexOf(status) : -1;

  return (
    <div className={cn("flex items-center", compact ? "gap-1" : "gap-2")}>
      {["Disimpan", "Diklaim", "Diserahkan"].map((label, index) => {
        const done = index < currentIndex || status === "returned";
        const active = index === currentIndex && status !== "returned";
        return (
          <div key={label} className="flex flex-1 items-center gap-1.5">
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px]",
                done && "border-green bg-green text-white",
                active && "border-primary bg-primary text-white",
                !done && !active && "border-[#cbd5e1] bg-white text-transparent",
              )}
            >
              {done ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : "•"}
            </span>
            <span
              className={cn(
                "whitespace-nowrap text-[11px]",
                done && "text-green",
                active && "font-semibold text-primary",
                !done && !active && "text-muted",
                compact && "text-[10px]",
              )}
            >
              {label}
            </span>
            {index < 2 ? (
              <span className={cn("h-px flex-1", done ? "bg-green/50" : "bg-line")} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
