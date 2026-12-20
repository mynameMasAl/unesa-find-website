import Link from "next/link";
import { getCategories, getRecap } from "@/lib/data";
import { CAMPUSES, ITEM_LABEL, MODERATION_LABEL } from "@/lib/constants";
import { formatDate, formatShortDate, isValidDateRange, todayISO } from "@/lib/format";
import { PageHeader, Pagination } from "@/components/ui/navigation";
import { StatusBadge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/feedback";
import { ExportButtons } from "@/components/admin/export-buttons";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Rekapitulasi & ekspor" };

const DATE_RANGE_ERROR = "Rentang tanggal tidak valid.";

type Search = {
  dateFrom?: string;
  dateTo?: string;
  type?: string;
  category?: string;
  status?: string;
  campus?: string;
  moderation?: string;
  page?: string;
};

export default async function RecapPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const today = todayISO();
  // Saat halaman pertama kali dibuka (tanpa parameter tanggal), pakai periode bulan berjalan.
  // Jika form dikirim, kedua tanggal wajib diisi dan rentangnya harus valid.
  const hasDateParams = "dateFrom" in sp || "dateTo" in sp;
  const dateFrom = hasDateParams ? (sp.dateFrom ?? "").trim() : `${today.slice(0, 8)}01`;
  const dateTo = hasDateParams ? (sp.dateTo ?? "").trim() : today;
  const dateError = isValidDateRange(dateFrom, dateTo) ? null : DATE_RANGE_ERROR;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const [categories, rawData] = await Promise.all([
    getCategories(),
    dateError
      ? Promise.resolve(null)
      : getRecap({
          dateFrom,
          dateTo,
          type: sp.type,
          category: sp.category,
          status: sp.status,
          campus: sp.campus,
          moderation: sp.moderation,
          page,
          perPage: 10,
        }),
  ]);
  const data = rawData ?? {
    reports: [],
    total: 0,
    page: 1,
    totalPages: 0,
    stats: { total: 0, returned: 0, active: 0, pending: 0, found: 0, lost: 0 },
  };

  const exportQuery = new URLSearchParams();
  if (!dateError) {
    Object.entries({ dateFrom, dateTo, type: sp.type, category: sp.category, status: sp.status, campus: sp.campus, moderation: sp.moderation }).forEach(([k, v]) => {
      if (v) exportQuery.set(k, v);
    });
  }
  const csvUrl = `/api/export?format=csv&${exportQuery.toString()}`;
  const xlsxUrl = `/api/export?format=xlsx&${exportQuery.toString()}`;
  const printUrl = `/admin/rekap/print?${exportQuery.toString()}`;

  const periodLabel = dateError ? "—" : `${formatDate(dateFrom)} – ${formatDate(dateTo)}`;

  function href(nextPage: number) {
    const params = new URLSearchParams(exportQuery.toString());
    if (nextPage > 1) params.set("page", String(nextPage));
    return `/admin/rekap?${params.toString()}`;
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Rekapitulasi & ekspor"
        description={
          dateError
            ? "Perbaiki rentang tanggal untuk menampilkan rekapitulasi."
            : `Laporan lintas kampus • Periode ${periodLabel}`
        }
        action={
          dateError ? undefined : (
            <ExportButtons
              csvUrl={csvUrl}
              xlsxUrl={xlsxUrl}
              printUrl={printUrl}
              count={data.total}
              periodLabel={periodLabel}
            />
          )
        }
      />

      <form action="/admin/rekap" noValidate className="mt-4 rounded-2xl border border-line bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label text-[11px]">Periode</label>
            <div className="flex gap-1.5">
              <input type="date" name="dateFrom" defaultValue={dateFrom} max={today} className="select-base h-10 px-2 text-[12px]" aria-label="Tanggal awal" />
              <input type="date" name="dateTo" defaultValue={dateTo} max={today} className="select-base h-10 px-2 text-[12px]" aria-label="Tanggal akhir" />
            </div>
          </div>
          <div>
            <label className="label text-[11px]">Jenis laporan</label>
            <select name="type" defaultValue={sp.type ?? ""} className="select-base h-10 text-[12px]">
              <option value="">Semua jenis</option>
              <option value="lost">Hilang</option>
              <option value="found">Temuan</option>
            </select>
          </div>
          <div>
            <label className="label text-[11px]">Kategori barang</label>
            <select name="category" defaultValue={sp.category ?? ""} className="select-base h-10 text-[12px]">
              <option value="">Semua kategori</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label text-[11px]">Status barang</label>
            <select name="status" defaultValue={sp.status ?? ""} className="select-base h-10 text-[12px]">
              <option value="">Semua status</option>
              {Object.entries(ITEM_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label text-[11px]">Kampus / lokasi</label>
            <select name="campus" defaultValue={sp.campus ?? ""} className="select-base h-10 text-[12px]">
              <option value="">Semua kampus</option>
              {CAMPUSES.map((c) => <option key={c} value={c}>{c.replace("Kampus ", "")}</option>)}
            </select>
          </div>
          <div>
            <label className="label text-[11px]">Status moderasi</label>
            <select name="moderation" defaultValue={sp.moderation ?? ""} className="select-base h-10 text-[12px]">
              <option value="">Semua status</option>
              <option value="pending">Menunggu moderasi</option>
              <option value="published">Tayang</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>
          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2 lg:justify-end">
            <Link href="/admin/rekap" className="flex h-10 items-center rounded-lg px-3 text-[12px] font-semibold text-muted hover:bg-bg">
              Reset
            </Link>
            <Button type="submit" className="h-10">Terapkan filter</Button>
          </div>
        </div>
      </form>

      {dateError ? <Alert tone="red" className="mt-4">{dateError}</Alert> : null}

      {!dateError ? (
        <>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total laporan", value: data.stats.total, tone: "text-navy" },
          { label: "Diserahkan", value: data.stats.returned, tone: "text-green" },
          { label: "Masih aktif", value: data.stats.active, tone: "text-primary" },
          { label: "Menunggu moderasi", value: data.stats.pending, tone: "text-amber" },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-line bg-white px-4 py-4">
            <p className={`text-[30px] font-bold leading-none ${card.tone}`}>{card.value}</p>
            <p className="mt-1.5 text-[12px] text-muted">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-bold text-navy">Pratinjau data laporan</h2>
          <p className="text-[11px] text-muted">{data.total} hasil • data simulasi</p>
        </div>
      </div>

      <div className="mt-2 overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-[1.4fr_0.5fr_0.9fr_0.7fr_0.8fr_0.7fr] gap-3 border-b border-line bg-bg px-4 py-2.5 text-[11px] font-semibold text-muted lg:grid">
          <span>ID / barang</span>
          <span>Jenis</span>
          <span>Kampus / pos</span>
          <span>Tanggal</span>
          <span>Status</span>
          <span>Pelapor</span>
        </div>
        {data.reports.length ? (
          data.reports.map((report) => (
            <div key={report.id} className="grid gap-1 border-b border-line px-4 py-3 last:border-0 lg:grid-cols-[1.4fr_0.5fr_0.9fr_0.7fr_0.8fr_0.7fr] lg:items-center lg:gap-3">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-navy">{report.code} • {report.title}</p>
              </div>
              <span className="text-[12px] text-muted">{report.type === "lost" ? "Hilang" : "Temuan"}</span>
              <span className="text-[12px] text-muted">{report.campus.replace("Kampus ", "")} / {report.locations?.name ?? "—"}</span>
              <span className="text-[12px] text-muted">{formatShortDate(report.event_date)}</span>
              <div>
                {report.item_status ? (
                  <StatusBadge status={report.item_status} label={ITEM_LABEL[report.item_status]} />
                ) : (
                  <StatusBadge status={report.moderation_status} label={MODERATION_LABEL[report.moderation_status]} />
                )}
              </div>
              <span className="text-[12px] text-muted">{report.reporter_display}</span>
            </div>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-[13px] text-muted">Tidak ada laporan pada filter ini.</div>
        )}
      </div>

      <Pagination page={data.page} totalPages={data.totalPages} buildHref={href} />

      <div className="mt-4 rounded-xl bg-blueLight px-4 py-3 text-[11px] leading-relaxed text-primary">
        Ekspor mengikuti filter aktif. Data kontak &amp; jawaban verifikasi tidak disertakan. Setiap
        ekspor tercatat di audit.
      </div>
        </>
      ) : null}
    </div>
  );
}
