import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, PackageCheck, Plus, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getSecurityDashboard } from "@/lib/data";
import { formatClockWIB, greeting, todayLong } from "@/lib/format";
import { buttonStyles } from "@/components/ui/button";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/feedback";

export const metadata = { title: "Dasbor security" };

export default async function SecurityDashboard({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  const params = await searchParams;
  const { profile } = await getSession();
  const data = await getSecurityDashboard();

  return (
    <div className="animate-fade-up">
      {params.ok === "intake" ? (
        <Alert tone="green" className="mb-4">
          Temuan berhasil dicatat dan diajukan ke moderasi. Barang akan tampil di katalog setelah
          disetujui admin.
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-navy sm:text-[30px]">
            {greeting()}, petugas.
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            {todayLong()} • Pos Security Ketintang
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/security/input" className={buttonStyles({ size: "lg" })}>
            <Plus className="h-4 w-4" /> Input temuan
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Disimpan", value: data.stored, hint: "Barang menunggu pemilik", href: "/security/inventaris?status=stored", tone: "text-primary" },
          { label: "Diklaim", value: data.claimed, hint: "Siap untuk diserahkan", href: "/security/inventaris?status=claimed", tone: "text-amber" },
          { label: "Diserahkan", value: data.returned, hint: "Sudah kembali ke pemilik", href: "/security/inventaris?status=returned", tone: "text-green" },
        ].map((card) => (
          <Link key={card.label} href={card.href} className="rounded-2xl border border-line bg-white p-5 transition hover:border-primary/30 hover:shadow-card">
            <p className="text-[13px] font-medium text-muted">{card.label}</p>
            <p className={`mt-1 text-[34px] font-bold leading-none ${card.tone}`}>{card.value}</p>
            <p className="mt-2 text-[11px] text-muted">{card.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold text-navy">Antrean verifikasi klaim</h2>
          <Badge tone="blue">{data.pendingClaims} perlu diperiksa</Badge>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          {data.queue.length ? (
            <>
              <div className="hidden grid-cols-[1.4fr_1fr_0.7fr_0.7fr_0.6fr] gap-3 border-b border-line bg-bg px-4 py-2.5 text-[11px] font-semibold text-muted md:grid">
                <span>Pengajuan / barang</span>
                <span>Pengklaim</span>
                <span>Masuk</span>
                <span>Status</span>
                <span className="text-right">Aksi</span>
              </div>
              {data.queue.map((claim) => (
                <Link
                  key={claim.id}
                  href={`/security/klaim/${claim.id}`}
                  className="grid gap-1.5 border-b border-line px-4 py-3 transition last:border-0 hover:bg-bg md:grid-cols-[1.4fr_1fr_0.7fr_0.7fr_0.6fr] md:items-center md:gap-3"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-navy">
                      {claim.code} • {claim.reports?.title}
                    </p>
                  </div>
                  <div className="text-[12px] text-muted">
                    {claim.profiles?.full_name ?? "Pengguna"}
                    <span className="hidden md:inline"> • {claim.profiles?.role === "dosen" ? "Dosen" : "Mahasiswa"}</span>
                  </div>
                  <div className="text-[12px] text-muted">{formatClockWIB(claim.created_at)}</div>
                  <div><StatusBadge status="pending" label="Menunggu" /></div>
                  <div className="text-[12px] font-semibold text-primary md:text-right">Periksa klaim →</div>
                </Link>
              ))}
            </>
          ) : (
            <div className="flex flex-col items-center px-4 py-10 text-center">
              <ClipboardCheck className="h-8 w-8 text-green" />
              <p className="mt-2 text-[14px] font-semibold text-navy">Tidak ada klaim menunggu</p>
              <p className="text-[12px] text-muted">Semua klaim sudah diputuskan.</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-navy">Barang masuk hari ini</h2>
            <Link href="/security/inventaris" className="text-[11px] font-semibold text-primary hover:underline">Lihat inventaris</Link>
          </div>
          <div className="mt-3 space-y-2">
            {data.arriving.length ? (
              data.arriving.map((item) => (
                <Link key={item.id} href={`/security/inventaris?item=${item.id}`} className="flex items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-bg">
                  <span className="text-[11px] font-semibold text-muted">{formatClockWIB(item.created_at)}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] text-navy">{item.title}</span>
                  <span className="text-[11px] text-muted">
                    {item.storage_location ??
                      (item.item_status === "with_finder" ? "Dengan penemu" : "—")}
                  </span>
                </Link>
              ))
            ) : (
              <p className="py-4 text-center text-[12px] text-muted">Belum ada barang masuk hari ini.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-blueLight p-4">
          <p className="flex items-center gap-2 text-[14px] font-bold text-navy">
            <ShieldCheck className="h-4 w-4 text-primary" /> Catatan untuk shift berikutnya
          </p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-primary/90">
            {data.pendingClaims} klaim menunggu verifikasi. {data.claimed} barang sudah diklaim, belum
            diserahkan. Cocokkan KTM/KTP asli sebelum pengambilan.
          </p>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-primary/75">
            <CheckCircle2 className="h-3 w-3" /> Pembaruan status tercatat otomatis di riwayat barang.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-[11px] leading-relaxed text-muted">
        <span className="font-semibold text-navy">Aman di tangan petugas.</span> Kontak dan ciri khusus
        barang hanya boleh dibuka untuk verifikasi klaim. Setiap pembukaan dan keputusan tercatat di
        log audit.
      </div>
    </div>
  );
}
