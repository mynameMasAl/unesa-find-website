import { getRecap } from "@/lib/data";
import { ITEM_LABEL, MODERATION_LABEL } from "@/lib/constants";
import { formatDate, formatDateTimeWIB, isValidDateRange, todayISO } from "@/lib/format";
import { PrintButton } from "@/components/admin/print-button";

export const metadata = { title: "Cetak rekap" };

export default async function RecapPrintPage({
  searchParams,
}: {
  searchParams: Promise<{
    dateFrom?: string;
    dateTo?: string;
    type?: string;
    category?: string;
    status?: string;
    campus?: string;
    moderation?: string;
  }>;
}) {
  const sp = await searchParams;
  const today = todayISO();
  const hasDateParams = "dateFrom" in sp || "dateTo" in sp;
  const dateFrom = hasDateParams ? (sp.dateFrom ?? "").trim() : `${today.slice(0, 8)}01`;
  const dateTo = hasDateParams ? (sp.dateTo ?? "").trim() : today;

  if (!isValidDateRange(dateFrom, dateTo)) {
    return (
      <div className="mx-auto max-w-4xl bg-white p-6">
        <h1 className="text-[20px] font-bold text-navy">Rekapitulasi laporan barang</h1>
        <p className="mt-2 rounded-xl bg-redLight px-4 py-3 text-[13px] text-red">
          Rentang tanggal tidak valid.
        </p>
      </div>
    );
  }

  const { reports, total } = await getRecap({
    ...sp,
    dateFrom,
    dateTo,
    page: 1,
    perPage: 1000,
  });

  return (
    <div className="mx-auto max-w-4xl bg-white p-6 print:p-0">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-primary">UNESA FIND &amp; RETURN</p>
          <h1 className="mt-1 text-[24px] font-bold text-navy">Rekapitulasi laporan barang</h1>
          <p className="mt-1 text-[12px] text-muted">
            Periode {formatDate(dateFrom)} – {formatDate(dateTo)} • {total} laporan • data simulasi
          </p>
        </div>
        <PrintButton count={total} filters={{ ...sp, dateFrom, dateTo }} />
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-line px-3 py-2">
          <p className="text-[10px] text-muted">Total</p>
          <p className="text-[20px] font-bold text-navy">{total}</p>
        </div>
        <div className="rounded-xl border border-line px-3 py-2">
          <p className="text-[10px] text-muted">Temuan</p>
          <p className="text-[20px] font-bold text-primary">{reports.filter((r) => r.type === "found").length}</p>
        </div>
        <div className="rounded-xl border border-line px-3 py-2">
          <p className="text-[10px] text-muted">Hilang</p>
          <p className="text-[20px] font-bold text-amber">{reports.filter((r) => r.type === "lost").length}</p>
        </div>
      </div>

      <table className="w-full border-collapse text-left text-[10px]">
        <thead>
          <tr className="border-y border-line bg-bg">
            <th className="px-2 py-2 font-semibold text-muted">ID</th>
            <th className="px-2 py-2 font-semibold text-muted">Barang</th>
            <th className="px-2 py-2 font-semibold text-muted">Jenis</th>
            <th className="px-2 py-2 font-semibold text-muted">Lokasi</th>
            <th className="px-2 py-2 font-semibold text-muted">Tanggal</th>
            <th className="px-2 py-2 font-semibold text-muted">Status</th>
            <th className="px-2 py-2 font-semibold text-muted">Dibuat</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="border-b border-line">
              <td className="px-2 py-1.5 font-semibold text-navy">{report.code}</td>
              <td className="px-2 py-1.5">{report.title}</td>
              <td className="px-2 py-1.5">{report.type === "lost" ? "Hilang" : "Temuan"}</td>
              <td className="px-2 py-1.5">{report.campus.replace("Kampus ", "")} / {report.locations?.name ?? "—"}</td>
              <td className="px-2 py-1.5">{formatDate(report.event_date)}</td>
              <td className="px-2 py-1.5">
                {report.item_status ? ITEM_LABEL[report.item_status] : MODERATION_LABEL[report.moderation_status]}
              </td>
              <td className="px-2 py-1.5">{formatDateTimeWIB(report.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-4 text-[9px] leading-relaxed text-muted">
        Dokumen ini tidak memuat kontak pribadi atau jawaban verifikasi. Dibuat otomatis oleh UNESA
        Find &amp; Return pada {formatDateTimeWIB(new Date().toISOString())}. Data pada dokumen demo
        adalah simulasi.
      </p>
    </div>
  );
}
