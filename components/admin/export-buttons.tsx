"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Format = "pdf" | "csv" | "xlsx";

const meta: Record<Format, { title: string; description: string; icon: React.ElementType }> = {
  pdf: {
    title: "Laporan siap diekspor",
    description: "Buka tampilan cetak lalu pilih Simpan sebagai PDF. Kontak pribadi dan jawaban verifikasi tidak disertakan.",
    icon: Printer,
  },
  csv: {
    title: "Unduh rekap CSV",
    description: "Berkas CSV mengikuti filter aktif. Aman dibuka di Excel; sel berbahaya telah dinetralkan.",
    icon: FileText,
  },
  xlsx: {
    title: "Unduh rekap Excel",
    description: "Berkas Excel mengikuti filter aktif dengan kolom yang sama seperti CSV.",
    icon: FileSpreadsheet,
  },
};

export function ExportButtons({
  csvUrl,
  xlsxUrl,
  printUrl,
  count,
  periodLabel,
}: {
  csvUrl: string;
  xlsxUrl: string;
  printUrl: string;
  count: number;
  periodLabel: string;
}) {
  const [format, setFormat] = useState<Format | null>(null);
  const info = format ? meta[format] : null;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => setFormat("pdf")}>
          <Printer className="h-4 w-4" /> Ekspor PDF
        </Button>
        <Button variant="soft" onClick={() => setFormat("csv")}>
          <FileText className="h-4 w-4" /> CSV
        </Button>
        <Button variant="soft" onClick={() => setFormat("xlsx")}>
          <FileSpreadsheet className="h-4 w-4" /> Excel
        </Button>
      </div>

      <Modal
        open={Boolean(format)}
        onClose={() => setFormat(null)}
        title={info?.title ?? ""}
        description={info?.description}
        footer={null}
      >
        <div className="rounded-xl bg-bg p-4 text-[13px]">
          <p className="font-semibold text-navy">{count} laporan</p>
          <p className="mt-0.5 text-muted">Periode {periodLabel}</p>
          <p className="text-muted">Filter: mengikuti pilihan pada halaman rekap</p>
        </div>
        <div className="mt-3 rounded-xl bg-blueLight px-4 py-3 text-[11px] leading-relaxed text-primary">
          SIMULASI ANTARMUKA — tombol menghasilkan berkas nyata dari data demo. Setiap ekspor tercatat
          pada log audit.
        </div>
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="soft" onClick={() => setFormat(null)}>Batal</Button>
          {format === "pdf" ? (
            <a href={printUrl} target="_blank" rel="noreferrer" className={cn("inline-flex")}>
              <Button type="button"><Printer className="h-4 w-4" /> Buka tampilan PDF</Button>
            </a>
          ) : (
            <a href={format === "csv" ? csvUrl : xlsxUrl} download className={cn("inline-flex")}>
              <Button type="button" onClick={() => setFormat(null)}>
                <Download className="h-4 w-4" /> Unduh {format === "csv" ? "CSV" : "Excel"}
              </Button>
            </a>
          )}
        </div>
      </Modal>
    </>
  );
}
