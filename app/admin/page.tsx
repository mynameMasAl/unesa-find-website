import Link from "next/link";
import { CheckCircle2, Clock3, Inbox, ShieldCheck } from "lucide-react";
import { getModerationQueue, getModerationStats } from "@/lib/data";
import { formatDateTimeWIB, formatEventDate, relativeTime } from "@/lib/format";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/feedback";
import { ItemImage } from "@/components/ui/item-image";
import { ModerationActions } from "@/components/admin/moderation-actions";
import { cn } from "@/lib/utils";

export const metadata = { title: "Moderasi laporan" };

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ report?: string; ok?: string; error?: string; matches?: string; jenis?: string }>;
}) {
  const sp = await searchParams;
  const [{ reports, secrets }, stats] = await Promise.all([
    getModerationQueue(),
    getModerationStats(),
  ]);

  const filtered = sp.jenis ? reports.filter((r) => r.type === sp.jenis) : reports;
  const selected = filtered.find((r) => r.id === sp.report) ?? filtered[0] ?? null;
  const secret = selected ? secrets[selected.id] : null;

  return (
    <div className="animate-fade-up">
      {sp.ok === "approved" ? (
        <Alert tone="green" className="mb-3">
          Laporan disetujui dan tayang di katalog.{" "}
          {Number(sp.matches ?? 0) > 0
            ? `${sp.matches} rekomendasi kecocokan dibuat dan notifikasi dikirim.`
            : "Belum ada kecocokan di atas ambang."}
        </Alert>
      ) : null}
      {sp.ok === "rejected" ? (
        <Alert tone="red" className="mb-3">Laporan ditolak. Alasan sudah dikirim ke pelapor dan dicatat di audit.</Alert>
      ) : null}
      {sp.error ? <Alert tone="red" className="mb-3">{sp.error}</Alert> : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-navy">Moderasi laporan</h1>
          <p className="mt-1 text-[13px] text-muted">Periksa kelengkapan dan keamanan informasi sebelum tayang.</p>
        </div>
        <Badge tone="amber">{stats.pending} menunggu</Badge>
      </div>

      <div className="mt-3 rounded-xl bg-amberLight px-4 py-2.5 text-[12px] leading-relaxed text-amber">
        Target ideal &lt; 4 jam pada 07.30–16.00 WIB. Maks. 1 × 24 jam hari kerja; di luar jam kerja
        diproses hari kerja berikutnya.
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[320px_1fr]">
          <div>
            <form method="get" className="flex items-center gap-1.5 rounded-xl border border-line bg-white p-1.5">
              <select
                name="jenis"
                defaultValue={sp.jenis ?? ""}
                className="select-base h-10 border-0 bg-blueLight text-[13px] font-semibold text-primary"
                aria-label="Filter jenis laporan"
              >
                <option value="">Semua jenis laporan</option>
                <option value="lost">Hilang</option>
                <option value="found">Temuan</option>
              </select>
              <button type="submit" className="h-10 shrink-0 rounded-lg bg-primary px-3 text-[12px] font-semibold text-white">
                Filter
              </button>
            </form>

            <div className="mt-2 space-y-2">
              {filtered.map((report) => (
                <Link
                  key={report.id}
                  href={`/admin?report=${report.id}${sp.jenis ? `&jenis=${sp.jenis}` : ""}`}
                  className={cn(
                    "block rounded-xl border bg-white px-4 py-3 transition",
                    selected?.id === report.id
                      ? "border-primary bg-blueLight/40 shadow-sm"
                      : "border-line hover:border-primary/30",
                  )}
                >
                  <StatusBadge status={report.type === "lost" ? "pending" : "stored"} label={report.type === "lost" ? "Hilang" : "Temuan"} />
                  <p className="mt-1.5 text-[14px] font-bold text-navy">{report.title}</p>
                  <p className="text-[11px] text-muted">
                    {report.code} • {relativeTime(report.created_at)}
                  </p>
                </Link>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-muted">
              Diurutkan dari laporan terlama · {filtered.length} laporan · {stats.pending} menunggu
            </p>
          </div>

          {selected ? (
            <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] text-muted">{selected.code}</p>
                  <h2 className="text-[22px] font-bold leading-tight text-navy">
                    {selected.code} / {selected.title}
                  </h2>
                </div>
                <StatusBadge
                  status={selected.type === "lost" ? "pending" : "stored"}
                  label={selected.type === "lost" ? "Hilang" : "Temuan"}
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-[200px_1fr]">
                <ItemImage src={selected.photo_url} alt={selected.title} className="aspect-[4/3] w-full rounded-xl" />
                <div>
                  <p className="text-[11px] font-semibold text-primary">Pratinjau katalog publik</p>
                  <p className="mt-1 text-[15px] font-semibold text-navy">{selected.title}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{selected.description}</p>
                  <p className="mt-2 text-[12px] text-muted">
                    {selected.locations?.name ?? selected.campus}, {selected.campus.replace("Kampus ", "")}
                  </p>
                  <p className="text-[12px] text-muted">{formatEventDate(selected.event_date, selected.event_time)}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    Pelapor: {selected.reporter_display} • Akun terverifikasi
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-bg p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Data privat</p>
                  <p className="mt-1 text-[11px] text-muted">{selected.verification_question}</p>
                  <p className="mt-1 text-[12px] font-medium text-navy">{secret?.verification_answer ?? "—"}</p>
                  {selected.type === "found" ? (
                    <p className="mt-2 text-[11px] text-muted">
                      Penemu: {secret?.finder_name ?? "—"} • {secret?.finder_phone ?? "—"}
                    </p>
                  ) : null}
                </div>
                <div className="rounded-xl bg-bg p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Metadata</p>
                  <p className="mt-1 text-[11px] text-muted">Dikirim {formatDateTimeWIB(selected.created_at)}</p>
                  <p className="text-[11px] text-muted">Kategori: {selected.categories?.name}</p>
                  {selected.storage_location ? (
                    <p className="text-[11px] text-muted">Penyimpanan: {selected.storage_location}</p>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-bg p-4">
                <p className="text-[13px] font-bold text-navy">Sebelum menyetujui</p>
                <div className="mt-2 space-y-1.5 text-[11px] text-muted">
                  {[
                    "Foto jelas dan sesuai barang",
                    "Deskripsi, lokasi, dan waktu valid",
                    "Tidak ada data sensitif di tampilan publik",
                    "Tidak terindikasi duplikat atau spam",
                  ].map((item) => (
                    <label key={item} className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="h-3.5 w-3.5 accent-primary" /> {item}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <ModerationActions reportId={selected.id} reportCode={selected.code} />
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <CheckCircle2 className="h-10 w-10 text-green" />
          <h2 className="mt-3 text-[18px] font-bold text-navy">Tidak ada laporan menunggu</h2>
          <p className="mt-1 text-[13px] text-muted">Semua laporan sudah dimoderasi. Antrian baru akan muncul di sini.</p>
          <Link href="/admin/rekap" className="mt-4 rounded-xl bg-primary px-4 py-2 text-[13px] font-semibold text-white">Buka rekapitulasi</Link>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-white px-4 py-3 text-[11px] text-muted">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
        Data privat tidak ditampilkan di katalog. Setiap keputusan moderasi masuk log audit dan
        mengirim notifikasi ke pelapor.
      </div>
    </div>
  );
}
