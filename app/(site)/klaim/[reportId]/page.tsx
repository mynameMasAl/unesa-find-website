import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getPublicReport } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { ClaimForm } from "@/components/claim/claim-form";
import { ItemImage } from "@/components/ui/item-image";
import { Breadcrumb } from "@/components/ui/navigation";
import { buttonStyles } from "@/components/ui/button";

export const metadata = { title: "Ajukan klaim" };

export default async function ClaimPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const { profile } = await getSession();
  if (!profile) redirect(`/login?next=/klaim/${reportId}`);

  const report = await getPublicReport(reportId);
  if (!report || report.type !== "found") notFound();

  const supabase = await createClient();
  const [{ data: detail }, { data: existing }] = await Promise.all([
    supabase.from("reports").select("verification_question, reporter_id").eq("id", reportId).maybeSingle(),
    supabase
      .from("claims")
      .select("id,status,code")
      .eq("report_id", reportId)
      .eq("claimant_id", profile.id)
      .in("status", ["pending", "approved"])
      .maybeSingle(),
  ]);

  if (detail?.reporter_id === profile.id) {
    return (
      <div className="container-page max-w-xl pt-8">
        <div className="rounded-2xl border border-line bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-navy">Kamu pelapor barang ini</h1>
          <p className="mt-2 text-sm text-muted">
            Sebagai penemu, kamu tidak dapat mengajukan klaim atas barang yang kamu laporkan.
          </p>
          <Link href={`/katalog/${report.id}`} className={buttonStyles({ className: "mt-4" })}>
            Kembali ke detail
          </Link>
        </div>
      </div>
    );
  }

  if (existing) {
    return (
      <div className="container-page max-w-xl pt-8">
        <div className="rounded-2xl border border-line bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-navy">
            {existing.status === "approved" ? "Klaim sudah disetujui" : "Klaim sedang diverifikasi"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Referensi {existing.code}. Pantau status dan instruksi pengambilan di riwayat aktivitas.
          </p>
          <Link href="/riwayat?tab=klaim" className={buttonStyles({ className: "mt-4" })}>
            Lihat riwayat klaim
          </Link>
        </div>
      </div>
    );
  }

  if (!["stored", "with_finder"].includes(report.item_status ?? "")) {
    return (
      <div className="container-page max-w-xl pt-8">
        <div className="rounded-2xl border border-line bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-navy">Barang tidak dapat diklaim</h1>
          <p className="mt-2 text-sm text-muted">Barang sudah diklaim atau diserahkan ke pemiliknya.</p>
          <Link href="/katalog" className={buttonStyles({ className: "mt-4" })}>Kembali ke katalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-2xl pt-4 sm:pt-6">
      <Breadcrumb
        items={[
          { label: "Katalog", href: "/katalog" },
          { label: report.title, href: `/katalog/${report.id}` },
          { label: "Ajukan klaim" },
        ]}
      />
      <h1 className="mt-3 text-[26px] font-bold leading-tight text-navy sm:text-[30px]">
        Buktikan barang ini milikmu
      </h1>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
        Jawab pertanyaan verifikasi dan unggah bukti. Security memeriksa sebelum serah terima.
      </p>

      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
        <ItemImage src={report.photo_url} alt={report.title} className="h-16 w-16 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-bold text-navy">{report.title}</p>
          <p className="text-[11px] text-muted">
            {report.code} • {report.location_name ?? report.campus}
          </p>
        </div>
        <LockKeyhole className="h-4 w-4 text-muted" />
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <ClaimForm
          reportId={report.id}
          userId={profile.id}
          question={detail?.verification_question ?? "Apa ciri khusus pada barang ini?"}
          storageLocation={
            report.item_status === "stored"
              ? "Pos Security Ketintang"
              : "Barang masih di penemu; security akan mengatur serah terima"
          }
        />
      </div>
    </div>
  );
}
