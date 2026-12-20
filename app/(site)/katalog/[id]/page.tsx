import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { getPublicReport } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { ITEM_LABEL, MODERATION_LABEL } from "@/lib/constants";
import { formatEventDate, formatPhone, maskPhone } from "@/lib/format";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/navigation";
import { buttonStyles } from "@/components/ui/button";
import { ItemImage } from "@/components/ui/item-image";
import { ItemTimeline } from "@/components/site/item-timeline";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReport(id);
  return { title: report ? report.title : "Detail barang" };
}

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) notFound();

  const { profile } = await getSession();
  const supabase = await createClient();

  let myClaim: { id: string; status: string; code: string } | null = null;
  if (profile) {
    const { data } = await supabase
      .from("claims")
      .select("id,status,code")
      .eq("report_id", report.id)
      .eq("claimant_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    myClaim = data;
  }

  type Contact = {
    finder_name: string | null;
    finder_phone: string | null;
    pickup_location: string | null;
  };
  let contact: Contact | null = null;
  if (myClaim?.status === "approved") {
    const { data } = await supabase.rpc("get_claim_contact", { p_claim_id: myClaim.id });
    contact = (data as Contact | null) ?? null;
  }

  const isStaff = profile?.role === "security" || profile?.role === "admin";
  const claimable = report.type === "found" && ["stored", "with_finder"].includes(report.item_status ?? "");

  return (
    <div className="container-page pt-4 sm:pt-6">
      <Breadcrumb
        items={[
          { label: "Katalog", href: "/katalog" },
          { label: report.type === "found" ? "Barang temuan" : "Barang hilang", href: `/katalog?tab=${report.type === "found" ? "" : "hilang"}` },
          { label: report.code },
        ]}
      />

      <div className="mt-3 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <ItemImage
              src={report.photo_url}
              alt={report.title}
              className="aspect-[4/3] w-full"
              priority
            />
          </div>
          <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            Ciri khusus dan isi barang dirahasiakan. Tidak ada biaya untuk mengklaim barang.
          </div>

          <div className="mt-3 rounded-xl bg-white px-4 py-3 text-[12px] leading-relaxed text-muted">
            <p className="font-semibold text-navy">Privasi</p>
            <p className="mt-1">
              Kontak pribadi selalu tersamarkan. Nomor penemu hanya terbuka setelah klaim disetujui
              security, sesuai izin penemu.
            </p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {report.type === "found" ? (
              <StatusBadge status={report.item_status ?? "stored"} label={ITEM_LABEL[report.item_status ?? "stored"]} />
            ) : (
              <Badge tone="amber">Laporan kehilangan</Badge>
            )}
            <span className="text-[11px] text-muted">{report.code}</span>
            <Badge tone="muted">{report.category_name}</Badge>
          </div>

          <h1 className="mt-2.5 text-[28px] font-bold leading-tight text-navy sm:text-[32px]">
            {report.title}
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{report.description}</p>

          <div className="mt-4 rounded-2xl border border-line bg-white p-4">
            <div className="grid gap-3">
              <div>
                <p className="text-[11px] text-muted">Lokasi {report.type === "found" ? "ditemukan" : "terakhir terlihat"}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-navy">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {report.location_name ?? "—"}, {report.campus.replace("Kampus ", "")}
                </p>
                {report.location_detail ? (
                  <p className="mt-0.5 pl-5 text-[12px] text-muted">{report.location_detail}</p>
                ) : null}
              </div>
              <div>
                <p className="text-[11px] text-muted">Waktu</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-navy">
                  <CalendarDays className="h-3.5 w-3.5 text-primary" />
                  {formatEventDate(report.event_date, report.event_time)}
                </p>
              </div>
              {report.type === "found" ? (
                <div>
                  <p className="text-[11px] text-muted">Penyimpanan</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-navy">
                    <Store className="h-3.5 w-3.5 text-primary" />
                    {report.item_status === "returned"
                      ? "Sudah diserahkan ke pemilik"
                      : report.item_status === "with_finder"
                        ? "Masih di penemu, belum diserahkan ke pos security"
                        : "Pos Security Ketintang • 24 jam"}
                  </p>
                  {["stored", "claimed"].includes(report.item_status ?? "") ? (
                    <p className="mt-0.5 pl-5 text-[12px] text-muted">
                      Bawa KTM/KTP asli saat mengambil.
                    </p>
                  ) : null}
                </div>
              ) : (
                <div>
                  <p className="text-[11px] text-muted">Status laporan</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-navy">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green" />
                    {MODERATION_LABEL.published} di katalog
                  </p>
                </div>
              )}
            </div>
          </div>

          {report.type === "found" ? (
            <div className="mt-4 rounded-2xl border border-line bg-white p-4">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted">Status barang</p>
              <ItemTimeline status={report.item_status} />
            </div>
          ) : null}

          {report.type === "found" ? (
            <div className="mt-4 rounded-2xl border border-line bg-white p-4">
              <p className="text-[11px] text-muted">Kontak penemu</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-navy">
                <UserRound className="h-3.5 w-3.5 text-primary" />
                {contact?.finder_phone ? (
                  <a href={`tel:${contact.finder_phone.replace(/\D/g, "")}`} className="text-primary hover:underline">
                    {formatPhone(contact.finder_phone)}
                  </a>
                ) : (
                  maskPhone(null)
                )}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                {contact?.finder_phone
                  ? "Klaim disetujui. Kontak penemu terbuka untuk koordinasi pengambilan."
                  : "Terbuka setelah klaim disetujui, sesuai izin penemu."}
              </p>
            </div>
          ) : null}

          {report.type === "found" ? (
            <div className="mt-4">
              {myClaim?.status === "approved" ? (
                <div className="rounded-2xl border border-[#c8e9d8] bg-greenLight p-4">
                  <p className="flex items-center gap-2 text-[14px] font-bold text-green">
                    <CheckCircle2 className="h-4 w-4" />
                    {report.item_status === "returned" ? "Barang sudah diserahkan" : "Klaim disetujui"}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-green/90">
                    {report.item_status === "returned" ? (
                      <>Serah terima untuk klaim {myClaim.code} sudah dicatat oleh petugas.</>
                    ) : (
                      <>
                        Bawa KTM/KTP asli dan tunjukkan referensi {myClaim.code}. Ambil di{" "}
                        {contact?.pickup_location ?? "Pos Security Ketintang"}.
                      </>
                    )}
                  </p>
                  <Link href="/riwayat?tab=klaim" className={buttonStyles({ variant: "soft", size: "md", className: "mt-3 w-full" })}>
                    Lihat detail klaim
                  </Link>
                </div>
              ) : myClaim?.status === "pending" ? (
                <div className="rounded-2xl border border-[#f5e1a6] bg-amberLight p-4">
                  <p className="flex items-center gap-2 text-[14px] font-bold text-amber">
                    <Clock3 className="h-4 w-4" /> Klaim menunggu verifikasi
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-amber/90">
                    Security sedang memeriksa bukti kepemilikanmu. Pantau status di riwayat aktivitas.
                  </p>
                  <Link href="/riwayat?tab=klaim" className={buttonStyles({ variant: "soft", size: "md", className: "mt-3 w-full" })}>
                    Pantau klaim
                  </Link>
                </div>
              ) : report.item_status === "returned" || report.item_status === "archived" ? (
                <div className="rounded-xl bg-bg px-4 py-3 text-center text-[13px] font-semibold text-muted">
                  Barang sudah diserahkan ke pemiliknya.
                </div>
              ) : isStaff ? (
                <Link href="/security" className={buttonStyles({ size: "lg", className: "w-full" })}>
                  Buka antrian verifikasi security
                </Link>
              ) : profile ? (
                claimable ? (
                  <Link href={`/klaim/${report.id}`} className={buttonStyles({ size: "lg", className: "w-full" })}>
                    Ini barang saya
                  </Link>
                ) : (
                  <div className="rounded-xl bg-bg px-4 py-3 text-center text-[13px] font-semibold text-muted">
                    Barang sudah diklaim pengguna lain.
                  </div>
                )
              ) : (
                <Link href={`/login?next=/klaim/${report.id}`} className={buttonStyles({ size: "lg", className: "w-full" })}>
                  Masuk untuk mengklaim
                </Link>
              )}
              <p className="mt-2 text-center text-[11px] leading-relaxed text-muted">
                Klaim diperiksa security. Bawa KTM/KTP asli saat mengambil barang.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-[#cfe0f7] bg-blueLight/50 p-4">
              <p className="text-[13px] font-semibold text-navy">Menemukan barang ini?</p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">
                Barang ini sedang dicari pemiliknya. Jika kamu menemukan barang ini, laporkan
                sebagai barang temuan atau serahkan ke Pos Security Ketintang agar pemilik dapat
                mengambilnya kembali.
              </p>
              <Link
                href="/lapor/temuan"
                className={buttonStyles({ size: "md", className: "mt-3 w-full" })}
              >
                <Search className="h-4 w-4" /> Laporkan sebagai temuan
              </Link>
              <p className="mt-2 text-center text-[11px] leading-relaxed text-muted">
                Laporan temuan akan dicocokkan otomatis dengan laporan kehilangan ini.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
