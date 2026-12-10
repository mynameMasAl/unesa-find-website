"use client";

import { useTransition } from "react";
import { Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logPrintExportAction } from "@/lib/actions/exports";

export function PrintButton({
  count,
  filters,
}: {
  count: number;
  filters: Record<string, string | undefined>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      className="no-print"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await logPrintExportAction(count, filters);
          window.print();
        })
      }
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
      Cetak / Simpan PDF
    </Button>
  );
}
