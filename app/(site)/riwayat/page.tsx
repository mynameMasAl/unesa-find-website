import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock3, FileSearch, Inbox, PackageCheck, Plus, ShieldAlert, Sparkles, XCircle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getMyClaims, getMyReports } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { CLAIM_LABEL, ITEM_LABEL, MODERATION_LABEL } from "@/lib/constants";
import { formatDateTimeWIB, formatEventDate, formatPhone } from "@/lib/format";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Riwayat aktivitas" };

function ClaimTimeline({ status, returned }: { status: string; returned?: boolean }) {
  const steps = [
    { key: "stored", label: "Barang disimpan" },
    { key: "submitted", label: "Klaim diajukan" },
    { key: "verified", label: status === "approved" ? "Klaim disetujui" : status === "rejected" ? "Klaim ditolak" : "Menunggu verifikasi" },
    { key: "returned", label: "Barang diserahkan" },
  ];
  return (
    <div className="mt-3 space-y-2">
      {steps.map((step, index) => {
        const done =
          index < 2 ||
          (index === 2 && status === "approved") ||
          (index === 3 && Boolean(returned));
        const failed = status === "rejected" && index === 2;
        const active = (status === "pending" && index === 2) || (status === "approved" && index === 3 && !returned);
        return (
          <div key={step.key} className="flex items-start gap-2">
            <span
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                done && !failed && "border-green bg-green text-white",
                failed && "border-red bg-red text-white",
                active && !done && !failed && "border-amber bg-white text-amber",
                !done && !active && !failed && "border-line bg-white text-transparent",
              )}
            >
              {failed ? <XCircle className="h-3 w-3" /> : done ? <CheckCircle2 className="h-3 w-3" /> : "•"}
            </span>
            <span
              className={cn(
                "text-[12px]",
                done && !failed && "font-medium text-green",
                failed && "font-medium text-red",
                active && !done && !failed && "font-semibold text-amber",
                !done && !active && !failed && "text-muted",
              )}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; ok?: string }>;
}) {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/riwayat");
  const params = await searchParams;
  const tab = params.tab === "klaim" ? "klaim" : "laporan";

  const [reports, claims] = await Promise.all([
    getMyReports(profile.id),
    getMyClaims(profile.id),
  ]);

  const supabase = await createClient();
  const contacts: Record<
    string,
    { finder_name: string | null; finder_phone: string | null; pickup_location: string | null }
  > = {};
  for (const claim of claims.filter((c) => c.status === "approved")) {
    const { data } = await supabase.rpc("get_claim_contact", { p_claim_id: claim.id });
    if (data) {
      contacts[claim.id] = data as {
        finder_name: string | null;
        finder_phone: string | null;
        pickup_location: string | null;
      };
    }
  }

  return (
    <div className="container-page max-w-3xl pt-5 sm:pt-7">
      <h1 className="text-[26px] font-bold leading-tight text-navy sm:text-[30px]">Aktivitas saya</h1>
      <p className="mt-1 text-[13px] text-muted">Pantau laporan dan klaim barangmu di satu tempat.</p>

      <div className="mt-4 flex gap-2 rounded-xl border border-line bg-white p-1">
        <Link
          href="/riwayat?tab=laporan"
          className={cn(
            "flex-1 rounded-lg px-4 py-2.5 text-center text-[13px] font-semibold",
            tab === "laporan" ? "bg-primary text-white" : "text-navy hover:bg-bg",
          )}
        >
          Laporan saya
        </Link>
        <Link
          href="/riwayat?tab=klaim"
          className={cn(
            "flex-1 rounded-lg px-4 py-2.5 text-center text-[13px] font-semibold",
            tab === "klaim" ? "bg-primary text-white" : "text-navy hover:bg-bg",
          )}
        >
          Klaim saya
        </Link>
      </div>

      {tab === "laporan" ? (
        <div className="mt-4 space-y-3">
          {reports.length ? (
            reports.map((report) => (
              <div key={report.id} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge
                    status={MODERATION_LABEL[report.moderation_status] === "Tayang" ? "published" : report.moderation_status}
                    label={MODERATION_LABEL[report.moderation_status]}
                  />
                  <span className="text-[11px] text-muted">{report.code} • {formatDateTimeWIB(report.created_at)}</span>
                </div>
                <h2 className="mt-2 text-[17px] font-bold text-navy">{report.title}</h2>
                <p className="text-[12px] text-muted">
                  {report.type === "lost" ? "Laporan kehilangan" : "Laporan temuan"} •{" "}
                  {report.locations?.name ?? report.campus}, {report.campus.replace("Kampus ", "")}
                </p>
                <p className="mt-0.5 text-[12px] text-muted">{formatEventDate(report.event_date, report.event_time)}</p>

                {report.moderation_status === "rejected" && report.rejection_reason ? (
                  <div className="mt-2 rounded-lg bg-redLight px-3 py-2 text-[11px] leading-relaxed text-red">
                    Ditolak: {report.rejection_reason}
                  </div>
                ) : null}

                {report.moderation_status === "pending" ? (
                  <div className="mt-2 rounded-lg bg-blueLight px-3 py-2 text-[11px] leading-relaxed text-primary">
                    Laporan belum tampil publik. Diproses maksimal 1 × 24 jam pada hari kerja.
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  {report.moderation_status === "published" ? (
                    <Link href={`/katalog/${report.id}`} className={buttonStyles({ variant: "soft", size: "sm" })}>
                      Lihat laporan
                    </Link>
                  ) : null}
                  {report.type === "lost" && report.moderation_status === "published" ? (
                    <Link href={`/laporan/${report.id}/rekomendasi`} className={buttonStyles({ size: "sm" })}>
                      <Sparkles className="h-3.5 w-3.5" /> Rekomendasi kecocokan
                    </Link>
                  ) : null}
                  {report.moderation_status === "rejected" ? (
                    <Link
                      href={`/lapor/${report.type === "lost" ? "hilang" : "temuan"}?from=${report.id}`}
                      className={buttonStyles({ size: "sm" })}
                    >
                      Perbaiki &amp; kirim ulang
                    </Link>
                  ) : null}
                  {report.item_status ? (
                    <Badge tone="blue" className="self-center">{ITEM_LABEL[report.item_status]}</Badge>
                  ) : null}
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title="Belum ada laporan"
              description="Laporan dan perkembangannya akan muncul di sini setelah kamu melaporkan barang."
              action={
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link href="/lapor/hilang" className={buttonStyles()}>
                    <Plus className="h-4 w-4" /> Buat laporan pertama
                  </Link>
                  <Link href="/katalog" className={buttonStyles({ variant: "soft" })}>
                    Jelajahi katalog
                  </Link>
                </div>
              }
            />
          )}
          {reports.length ? (
            <Link href="/lapor/hilang" className={buttonStyles({ className: "w-full" })}>
              <Plus className="h-4 w-4" /> Buat laporan baru
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {claims.length ? (
            claims.map((claim) => {
              const report = claim.reports;
              const contact = contacts[claim.id];
              return (
                <div key={claim.id} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={claim.status} label={CLAIM_LABEL[claim.status]} />
                    <span className="text-[11px] text-muted">{claim.code} • {report?.code}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    {report?.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={report.photo_url} alt={report.title} className="h-14 w-14 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-bg text-muted">
                        <FileSearch className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-[16px] font-bold text-navy">{report?.title}</h2>
                      <p className="text-[12px] text-muted">{formatDateTimeWIB(claim.created_at)}</p>
                    </div>
                  </div>

                  <ClaimTimeline status={claim.status} returned={report?.item_status === "returned"} />

                  {claim.status === "approved" ? (
                    <div className="mt-3 rounded-xl bg-greenLight px-3.5 py-3 text-[12px] leading-relaxed text-green">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <PackageCheck className="h-3.5 w-3.5" />
                        {report?.item_status === "returned" ? "Barang sudah diserahkan" : "Klaimmu disetujui"}
                      </p>
                      {report?.item_status === "returned" ? (
                        <p className="mt-1">
                          Serah terima sudah dicatat petugas. Terima kasih sudah menggunakan UNESA Find
                          &amp; Return.
                        </p>
                      ) : (
                        <>
                          <p className="mt-1">
                            Ambil barang di {contact?.pickup_location ?? "Pos Security Ketintang"}. Bawa
                            KTM/KTP asli dan tunjukkan referensi {claim.code}.
                          </p>
                          {contact?.finder_phone ? (
                            <p className="mt-1">
                              Kontak penemu:{" "}
                              <a
                                href={`tel:${contact.finder_phone.replace(/\D/g, "")}`}
                                className="font-semibold underline underline-offset-2"
                              >
                                {formatPhone(contact.finder_phone)}
                              </a>
                            </p>
                          ) : null}
                          <Link
                            href={report ? `/katalog/${report.id}` : "/katalog"}
                            className={buttonStyles({ variant: "soft", size: "sm", className: "mt-2 w-full" })}
                          >
                            Lihat lokasi pengambilan
                          </Link>
                        </>
                      )}
                    </div>
                  ) : claim.status === "pending" ? (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-amberLight px-3.5 py-3 text-[12px] leading-relaxed text-amber">
                      <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Petugas sedang memeriksa bukti. Hasil dikirim melalui aplikasi dan email kampus.
                    </div>
                  ) : claim.status === "rejected" ? (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-redLight px-3.5 py-3 text-[12px] leading-relaxed text-red">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Klaim ditolak{claim.rejection_reason ? `: ${claim.rejection_reason}` : "."} Kamu
                      dapat mengajukan bukti tambahan bila barang masih tersedia.
                    </div>
                  ) : null}
                </div>
              );
            })
          ) : (
            <EmptyState
              icon={<FileSearch className="h-6 w-6" />}
              title="Belum ada klaim"
              description="Temukan barangmu di katalog, lalu ajukan klaim dengan bukti kepemilikan."
              action={
                <Link href="/katalog" className={buttonStyles()}>
                  Cari barang saya
                </Link>
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
