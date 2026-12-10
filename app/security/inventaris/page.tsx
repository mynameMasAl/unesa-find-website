import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  PackageCheck,
  Search,
  Store,
} from "lucide-react";
import { getInventory, getInventoryDetail } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { ITEM_LABEL } from "@/lib/constants";
import { formatDateTimeWIB } from "@/lib/format";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/feedback";
import { ItemImage } from "@/components/ui/item-image";
import { ItemTimeline } from "@/components/site/item-timeline";
import { Button } from "@/components/ui/button";
import { markReturnedAction, storeItemAction } from "@/lib/actions/claims";

export const metadata = { title: "Inventaris barang" };

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; item?: string; ok?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const { items, total } = await getInventory({ q: sp.q, status: sp.status });
  const selectedId = sp.item ?? items[0]?.id;

  let detail: Awaited<ReturnType<typeof getInventoryDetail>> = null;
  let claimantName: string | null = null;
  let handover: { receiver_name: string; created_at: string; note: string | null } | null = null;

  if (selectedId) {
    detail = await getInventoryDetail(selectedId);
    if (detail) {
      const supabase = await createClient();
      if (detail.claim) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", detail.claim.claimant_id)
          .maybeSingle();
        claimantName = profile?.full_name ?? null;
      }
      const { data: hv } = await supabase
        .from("handovers")
        .select("receiver_name,created_at,note")
        .eq("report_id", detail.report.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      handover = hv;
    }
  }

  const statusFilters = [
    { label: "Semua status", value: "" },
    { label: "Disimpan", value: "stored" },
    { label: "Diklaim", value: "claimed" },
    { label: "Diserahkan", value: "returned" },
  ];

  return (
    <div className="animate-fade-up">
      <div>
        <h1 className="text-[26px] font-bold leading-tight text-navy">Inventaris barang</h1>
        <p className="mt-1 text-[13px] text-muted">Pantau lokasi fisik dan dokumentasikan serah terima.</p>
      </div>

      {sp.ok === "returned" ? (
        <Alert tone="green" className="mt-3">Serah terima berhasil dicatat. Status barang menjadi Diserahkan.</Alert>
      ) : null}
      {sp.ok === "stored" ? (
        <Alert tone="green" className="mt-3">Barang berhasil diterima dan dicatat sebagai Disimpan.</Alert>
      ) : null}
      {sp.error ? <Alert tone="red" className="mt-3">{sp.error}</Alert> : null}

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div>
          <form action="/security/inventaris" className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3">
              <Search className="h-4 w-4 text-muted" />
              <input
                name="q"
                defaultValue={sp.q}
                placeholder="Cari nama, ID, atau lokasi barang…"
                className="h-11 w-full bg-transparent text-[13px] outline-none placeholder:text-muted/70"
              />
            </div>
            <select name="status" defaultValue={sp.status ?? ""} className="select-base h-11 sm:w-40">
              {statusFilters.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <Button type="submit" variant="soft" className="h-11">Terapkan</Button>
          </form>

          <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white">
            <div className="hidden grid-cols-[1.5fr_1fr_0.5fr] gap-3 border-b border-line bg-bg px-4 py-2.5 text-[11px] font-semibold text-muted sm:grid">
              <span>Barang</span>
              <span>Lokasi simpan</span>
              <span>Status</span>
            </div>
            {items.length ? (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={`/security/inventaris?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.status ? { status: sp.status } : {}), item: item.id }).toString()}`}
                  className={`grid gap-1 border-b border-line px-4 py-3 last:border-0 hover:bg-bg sm:grid-cols-[1.5fr_1fr_0.5fr] sm:items-center sm:gap-3 ${
                    selectedId === item.id ? "bg-blueLight/60" : ""
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-navy">{item.title}</p>
                    <p className="text-[11px] text-muted">{item.code}</p>
                  </div>
                  <div className="text-[12px] text-muted">{item.storage_location ?? "—"}</div>
                  <div>
                    <StatusBadge status={item.item_status ?? "stored"} label={ITEM_LABEL[item.item_status ?? "stored"]} />
                  </div>
                </Link>
              ))
            ) : (
              <div className="px-4 py-10 text-center text-[13px] text-muted">
                Tidak ada barang yang cocok dengan pencarian.
              </div>
            )}
          </div>
          <p className="mt-2 text-[11px] text-muted">Menampilkan {items.length} dari {total} barang • data simulasi</p>
        </div>

        <aside>
          {detail ? (
            <div className="rounded-2xl border border-line bg-white p-4">
              {sp.ok === "returned" && detail.report.id === selectedId ? (
                <div className="mb-3 rounded-xl bg-greenLight p-4">
                  <CheckCircle2 className="h-7 w-7 text-green" />
                  <p className="mt-2 text-[17px] font-bold text-navy">Barang kembali ke pemilik.</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">
                    Serah terima tercatat. Status barang menjadi Diserahkan.
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={detail.report.item_status ?? "stored"} label={ITEM_LABEL[detail.report.item_status ?? "stored"]} />
                <span className="text-[11px] text-muted">{detail.report.code}</span>
              </div>

              <div className="mt-2 overflow-hidden rounded-xl">
                <ItemImage src={detail.report.photo_url} alt={detail.report.title} className="aspect-[4/3] w-full" />
              </div>
              <h2 className="mt-2 text-[17px] font-bold text-navy">{detail.report.title}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted">
                <MapPin className="h-3.5 w-3.5" /> {detail.report.storage_location ?? "Pos Security Ketintang"}
              </p>

              <div className="mt-3 rounded-xl bg-bg p-3">
                <ItemTimeline status={detail.report.item_status} />
              </div>

              {detail.report.item_status === "claimed" ? (
                <div className="mt-3 rounded-xl bg-blueLight px-3 py-2.5 text-[12px] leading-relaxed text-primary">
                  <p className="font-semibold">Klaim {detail.claim?.code} disetujui.</p>
                  <p>Pemilik: {claimantName ?? "Pengguna"} • bawa KTM/KTP asli.</p>
                </div>
              ) : null}

              {detail.report.item_status === "returned" && handover ? (
                <div className="mt-3 rounded-xl bg-greenLight px-3 py-2.5 text-[12px] leading-relaxed text-green">
                  <p className="flex items-center gap-1.5 font-semibold"><PackageCheck className="h-3.5 w-3.5" /> Diterima {handover.receiver_name}</p>
                  <p>{formatDateTimeWIB(handover.created_at)}</p>
                  {handover.note ? <p className="mt-1 opacity-80">{handover.note}</p> : null}
                </div>
              ) : null}

              {detail.report.item_status === "claimed" ? (
                <form action={markReturnedAction} className="mt-4 space-y-3">
                  <input type="hidden" name="report_id" value={detail.report.id} />
                  <p className="text-[13px] font-bold text-navy">Konfirmasi serah terima</p>
                  <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                    <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-primary" />
                    KTM/KTP asli telah diperiksa
                  </label>
                  <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                    <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-primary" />
                    Barang sesuai dan diterima pemilik
                  </label>
                  <div>
                    <label className="label" htmlFor="receiver_name">Nama penerima<span className="text-red">*</span></label>
                    <input
                      id="receiver_name"
                      name="receiver_name"
                      required
                      defaultValue={claimantName ?? ""}
                      className="input-base h-11 text-[13px]"
                      placeholder="Nama sesuai identitas"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="note">Catatan petugas</label>
                    <textarea
                      id="note"
                      name="note"
                      className="textarea-base min-h-20 text-[13px]"
                      defaultValue="Diambil langsung di Pos Ketintang."
                    />
                  </div>
                  <div className="rounded-lg border border-dashed border-line bg-bg px-3 py-2 text-[10px] text-muted">
                    Arsip bukti serah terima • PDF/JPG maks. 2 MB (opsional)
                  </div>
                  <Button type="submit" size="lg" className="w-full">
                    <PackageCheck className="h-4 w-4" /> Konfirmasi serah terima
                  </Button>
                </form>
              ) : null}

              {detail.report.item_status === "with_finder" ? (
                <form action={storeItemAction} className="mt-4 space-y-3">
                  <input type="hidden" name="report_id" value={detail.report.id} />
                  <p className="text-[13px] font-bold text-navy">Terima barang di pos</p>
                  <div>
                    <label className="label" htmlFor="storage_location">Lokasi penyimpanan<span className="text-red">*</span></label>
                    <input
                      id="storage_location"
                      name="storage_location"
                      required
                      defaultValue="Pos Security Ketintang • Lemari A-01"
                      className="input-base h-11 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="note-store">Catatan</label>
                    <textarea id="note-store" name="note" className="textarea-base min-h-20 text-[13px]" />
                  </div>
                  <Button type="submit" size="lg" className="w-full">
                    <Store className="h-4 w-4" /> Terima & simpan barang
                  </Button>
                </form>
              ) : null}

              {detail.report.item_status === "stored" ? (
                <div className="mt-3 rounded-xl border border-dashed border-line bg-bg px-3 py-3 text-[11px] leading-relaxed text-muted">
                  <p className="flex items-center gap-1.5 font-semibold text-navy"><ClipboardCheck className="h-3.5 w-3.5" /> Menunggu klaim</p>
                  <p className="mt-1">Barang tersimpan di {detail.report.storage_location ?? "pos security"}. Serah terima dapat dilakukan setelah klaim disetujui.</p>
                </div>
              ) : null}

              <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
                <span className="flex items-center gap-1"><Badge tone="muted">PRIVAT</Badge> Bukti hanya untuk petugas</span>
                <Link href={`/katalog/${detail.report.id}`} className="font-semibold text-primary hover:underline">Lihat publik</Link>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-white px-4 py-10 text-center text-[13px] text-muted">
              Pilih barang dari daftar untuk melihat detail.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
