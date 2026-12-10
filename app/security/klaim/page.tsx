import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getClaimQueue } from "@/lib/data";
import { formatClockWIB, formatDateTimeWIB } from "@/lib/format";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";

export const metadata = { title: "Verifikasi klaim" };

export default async function ClaimQueuePage() {
  const queue = await getClaimQueue();
  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-navy">Verifikasi klaim</h1>
          <p className="mt-1 text-[13px] text-muted">
            Bandingkan jawaban dan bukti pengklaim dengan data penemu sebelum memutuskan.
          </p>
        </div>
        <Badge tone="blue">{queue.length} menunggu</Badge>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        {queue.length ? (
          <>
            <div className="hidden grid-cols-[1.3fr_1fr_0.8fr_0.6fr_0.5fr] gap-3 border-b border-line bg-bg px-4 py-2.5 text-[11px] font-semibold text-muted md:grid">
              <span>Pengajuan / barang</span>
              <span>Pengklaim</span>
              <span>Diajukan</span>
              <span>Status</span>
              <span className="text-right">Aksi</span>
            </div>
            {queue.map((claim) => (
              <Link
                key={claim.id}
                href={`/security/klaim/${claim.id}`}
                className="grid gap-1 border-b border-line px-4 py-3 last:border-0 hover:bg-bg md:grid-cols-[1.3fr_1fr_0.8fr_0.6fr_0.5fr] md:items-center md:gap-3"
              >
                <div>
                  <p className="text-[13px] font-semibold text-navy">{claim.code} • {claim.reports?.title}</p>
                  <p className="text-[11px] text-muted">{claim.reports?.code} • {formatClockWIB(claim.created_at)}</p>
                </div>
                <div className="text-[12px] text-muted">{claim.profiles?.full_name ?? "Pengguna"}</div>
                <div className="text-[12px] text-muted">{formatDateTimeWIB(claim.created_at)}</div>
                <div><StatusBadge status="pending" label="Menunggu" /></div>
                <div className="text-[12px] font-semibold text-primary md:text-right">Periksa →</div>
              </Link>
            ))}
          </>
        ) : (
          <EmptyState
            title="Tidak ada klaim menunggu"
            description="Klaim baru akan muncul di sini dan mengirim notifikasi ke petugas."
            action={<Link href="/security" className={buttonStyles({ variant: "soft" })}>Kembali ke dasbor <ArrowRight className="h-4 w-4" /></Link>}
          />
        )}
      </div>
    </div>
  );
}
