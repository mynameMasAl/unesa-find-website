import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getMatchesForLost, getReportForOwner } from "@/lib/data";
import { ItemImage } from "@/components/ui/item-image";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";
import { formatEventDate } from "@/lib/format";

export const metadata = { title: "Rekomendasi kecocokan" };

export default async function RecommendationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await getSession();
  if (!profile) redirect(`/login?next=/laporan/${id}/rekomendasi`);

  const report = await getReportForOwner(id);
  if (!report) notFound();
  if (report.reporter_id !== profile.id && !["security", "admin"].includes(profile.role)) {
    redirect("/akses-ditolak");
  }

  const matches = report.type === "lost" ? await getMatchesForLost(report.id) : [];

  return (
    <div className="container-page max-w-3xl pt-4 sm:pt-6">
      <Link href="/riwayat" className="inline-flex items-center gap-1 text-[12px] font-semibold text-muted hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> Riwayat aktivitas
      </Link>

      <div className="mt-3">
        <h1 className="text-[26px] font-bold leading-tight text-navy sm:text-[30px]">Mungkin ini barangmu</h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
          Rekomendasi untuk laporan <span className="font-semibold text-navy">{report.title}</span>{" "}
          <span className="text-muted">({report.code})</span>.
        </p>
      </div>

      <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
        Kemiripan bukan bukti kepemilikan. Klaim tetap diperiksa security dengan pertanyaan dan bukti.
      </div>

      <div className="mt-4 space-y-3">
        {matches.length ? (
          matches.map((match) => {
            const found = match.found;
            if (!found) return null;
            const high = match.score >= 70;
            return (
              <div key={match.id} className="overflow-hidden rounded-2xl border border-line bg-white">
                <div className="grid sm:grid-cols-[190px_1fr]">
                  <ItemImage src={found.photo_url} alt={found.title} className="h-44 w-full sm:h-full" />
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={high ? "green" : "blue"}>{match.score}% mirip</Badge>
                      <Badge tone="muted">SIMULASI</Badge>
                    </div>
                    <h2 className="mt-2 text-[18px] font-bold text-navy">{found.title}</h2>
                    <p className="text-[12px] text-muted">
                      {found.location_name ?? found.campus} • {found.campus.replace("Kampus ", "")}
                    </p>
                    <p className="text-[12px] text-muted">{formatEventDate(found.event_date, found.event_time)}</p>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-bg">
                      <div
                        className={`h-full rounded-full ${high ? "bg-green" : "bg-primary"}`}
                        style={{ width: `${Math.max(8, match.score)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-muted">
                      Cocok: {match.reasons.join(", ").toLowerCase()}
                    </p>
                    <Link
                      href={`/katalog/${found.id}`}
                      className={buttonStyles({ size: "md", variant: high ? "primary" : "soft", className: "mt-3 w-full" })}
                    >
                      Lihat detail barang
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="Belum ada kecocokan"
            description="Sistem akan terus mencocokkan laporanmu dengan temuan baru. Notifikasi dikirim melalui aplikasi dan email kampus."
            action={
              <Link href="/katalog" className={buttonStyles({ variant: "soft" })}>
                Jelajahi katalog
              </Link>
            }
          />
        )}
      </div>

      <div className="mt-4 rounded-xl bg-white px-4 py-3 text-[11px] leading-relaxed text-muted">
        Skor dihitung dari kategori (30), lokasi (25), waktu (15), dan kemiripan deskripsi (30).
        Ambang rekomendasi dapat disetel pengelola. Rekomendasi tidak mengubah status barang.
      </div>
    </div>
  );
}
