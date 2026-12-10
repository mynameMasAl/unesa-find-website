import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Check, CheckCircle2, Clock3, Info } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getReportForOwner } from "@/lib/data";
import { MODERATION_LABEL } from "@/lib/constants";
import { formatDateTimeWIB } from "@/lib/format";
import { buttonStyles } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";

export const metadata = { title: "Laporan terkirim" };

export default async function ReportSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await getSession();
  if (!profile) redirect(`/login?next=/lapor/sukses/${id}`);
  const report = await getReportForOwner(id);
  if (!report || report.reporter_id !== profile.id) notFound();

  return (
    <div className="container-page max-w-2xl pt-5 sm:pt-8">
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="bg-greenLight px-5 py-7 sm:px-7">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green text-white">
            <Check className="h-6 w-6" strokeWidth={3} />
          </span>
          <p className="mt-4 text-[13px] font-semibold uppercase tracking-wider text-green">Laporan terkirim</p>
          <h1 className="mt-1 text-[28px] font-bold leading-tight text-navy">
            Terima kasih, laporanmu diterima.
          </h1>
          <p className="mt-2 text-[14px] text-muted">
            Security atau admin akan memeriksa laporan sebelum ditampilkan di katalog.
          </p>
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-7">
          <div className="rounded-xl bg-bg p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={report.moderation_status} label={MODERATION_LABEL[report.moderation_status]} />
              <span className="text-[12px] font-semibold text-navy">{report.code}</span>
            </div>
            <p className="mt-2 text-[16px] font-bold text-navy">{report.title}</p>
            <p className="mt-0.5 text-[12px] text-muted">
              {report.locations?.name ?? report.campus} • {formatDateTimeWIB(report.created_at)}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Menunggu moderasi</p>
              <p className="mt-0.5">
                Target pemeriksaan maksimal 1 × 24 jam pada hari kerja. Di luar jam kerja, laporan
                diproses hari kerja berikutnya.
              </p>
            </div>
          </div>

          <div>
            <p className="text-[13px] font-semibold text-navy">Selanjutnya</p>
            <ol className="mt-2 space-y-2 text-[13px] text-muted">
              {[
                "Petugas memeriksa kelengkapan dan keamanan informasi.",
                "Laporan yang disetujui akan tayang di katalog.",
                "Sistem mencocokkan dengan temuan serupa dan mengirim notifikasi.",
              ].map((item, index) => (
                <li key={item} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blueLight text-[10px] font-bold text-primary">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-bg px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Kamu dapat memantau status laporan di Riwayat aktivitas. Notifikasi dikirim melalui
            aplikasi dan email kampus.
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/riwayat" className={buttonStyles({ size: "lg", className: "flex-1" })}>
              Pantau laporan saya
            </Link>
            <Link href="/" className={buttonStyles({ variant: "soft", size: "lg", className: "flex-1" })}>
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <CheckCircle2 className="h-3.5 w-3.5 text-green" /> Laporan tercatat pada log audit.
      </p>
    </div>
  );
}
