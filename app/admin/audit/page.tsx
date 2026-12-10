import Link from "next/link";
import { FileLock2, Info, Monitor } from "lucide-react";
import { getAuditActions, getAuditLogs } from "@/lib/data";
import { ROLE_LABEL } from "@/lib/constants";
import { formatDateTimeWIB, todayISO } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Delta } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Log audit" };

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; role?: string; action?: string; entity?: string; log?: string }>;
}) {
  const sp = await searchParams;
  const [logs, actions] = await Promise.all([
    getAuditLogs({ date: sp.date, role: sp.role, action: sp.action, entity: sp.entity }),
    getAuditActions(),
  ]);

  const selected = logs.find((log) => String(log.id) === sp.log) ?? logs[0] ?? null;
  const filterQuery = new URLSearchParams();
  Object.entries({ date: sp.date, role: sp.role, action: sp.action, entity: sp.entity }).forEach(([k, v]) => {
    if (v) filterQuery.set(k, v);
  });

  return (
    <div className="animate-fade-up">
      <div>
        <h1 className="text-[26px] font-bold leading-tight text-navy">Log audit</h1>
        <p className="mt-1 text-[13px] text-muted">Telusuri siapa, kapan, apa yang diubah, dan objek terkait.</p>
      </div>

      <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
        <FileLock2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span><span className="font-semibold">APPEND-ONLY</span> — Admin biasa tidak dapat mengubah atau menghapus entri. Akses data sensitif juga dicatat.</span>
      </div>

      <form action="/admin/audit" className="mt-4 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.2fr_auto]">
        <div>
          <label className="label text-[11px]">Tanggal</label>
          <input type="date" name="date" defaultValue={sp.date ?? ""} max={todayISO()} className="select-base h-10 text-[12px]" />
        </div>
        <div>
          <label className="label text-[11px]">Pelaku / peran</label>
          <select name="role" defaultValue={sp.role ?? ""} className="select-base h-10 text-[12px]">
            <option value="">Semua peran</option>
            {Object.entries(ROLE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="label text-[11px]">Jenis aksi</label>
          <select name="action" defaultValue={sp.action ?? ""} className="select-base h-10 text-[12px]">
            <option value="">Semua aksi</option>
            {actions.map((action) => <option key={action} value={action}>{action}</option>)}
          </select>
        </div>
        <div>
          <label className="label text-[11px]">ID objek</label>
          <input name="entity" defaultValue={sp.entity ?? ""} placeholder="Cari ID laporan / klaim" className="input-base h-10 text-[12px]" />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="h-10 w-full">Tampilkan</Button>
        </div>
      </form>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-[1.1fr_1.2fr_1.1fr_0.8fr_1.4fr] gap-3 border-b border-line bg-bg px-4 py-2.5 text-[11px] font-semibold text-muted md:grid">
          <span>Waktu (WIB)</span>
          <span>Pelaku / peran</span>
          <span>Aksi</span>
          <span>Objek</span>
          <span>Sebelum → Sesudah</span>
        </div>
        {logs.length ? (
          logs.map((log) => (
            <Link
              key={log.id}
              href={`/admin/audit?${new URLSearchParams({ ...Object.fromEntries(filterQuery), log: String(log.id) }).toString()}`}
              className={cn(
                "grid gap-1 border-b border-line px-4 py-3 text-[12px] last:border-0 hover:bg-bg md:grid-cols-[1.1fr_1.2fr_1.1fr_0.8fr_1.4fr] md:items-center md:gap-3",
                selected?.id === log.id && "bg-blueLight/50",
              )}
            >
              <span className="text-muted">{formatDateTimeWIB(log.created_at)}</span>
              <span>
                <span className="block font-medium text-navy">{log.actor_name}</span>
                <span className="text-[10px] text-muted">{log.actor_role ? ROLE_LABEL[log.actor_role] : "Sistem"}</span>
              </span>
              <span className="text-navy">{log.action}</span>
              <span className="font-semibold text-primary">{log.entity_id ?? "—"}</span>
              <span className="text-[11px] text-muted">
                {log.before_data?.status ? String(log.before_data.status) : "—"} → {log.after_data?.status ? String(log.after_data.status) : "—"}
              </span>
            </Link>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-[13px] text-muted">Tidak ada entri audit pada filter ini.</div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
        <span>{logs.length} aktivitas • Diurutkan terbaru</span>
        <span>Log tidak dapat diubah atau dihapus</span>
      </div>

      {selected ? (
        <div className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            <h2 className="text-[15px] font-bold text-navy">Rincian entri • {selected.action}</h2>
            <Badge tone="muted" className="ml-auto">#{selected.id}</Badge>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 text-[12px]">
              <p><span className="text-muted">Aktor: </span><span className="font-medium text-navy">{selected.actor_name}</span> ({selected.actor_role ? ROLE_LABEL[selected.actor_role] : "Sistem"})</p>
              <p><span className="text-muted">Objek: </span><span className="font-medium text-primary">{selected.entity_type} {selected.entity_id}</span></p>
              <p className="flex items-center gap-1.5 text-muted"><Monitor className="h-3.5 w-3.5" /> Sumber: web • Perangkat: {String(selected.metadata?.perangkat ?? "Chrome / PC")}</p>
              <p><span className="text-muted">Waktu: </span>{formatDateTimeWIB(selected.created_at)}</p>
            </div>
            <div className="rounded-xl bg-bg p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Perubahan</p>
              <Delta
                before={selected.before_data?.status ? String(selected.before_data.status) : undefined}
                after={selected.after_data?.status ? String(selected.after_data.status) : undefined}
                className="mt-1 text-[13px]"
              />
              {selected.after_data?.alasan ? (
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  <span className="font-semibold text-navy">Alasan: </span>{String(selected.after_data.alasan)}
                </p>
              ) : null}
              {selected.after_data?.catatan ? (
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  <span className="font-semibold text-navy">Catatan: </span>{String(selected.after_data.catatan)}
                </p>
              ) : null}
              {Object.keys(selected.metadata ?? {}).length ? (
                <pre className="mt-2 max-h-32 overflow-auto rounded-lg bg-white p-2 text-[10px] text-muted">
                  {JSON.stringify(selected.metadata, null, 2)}
                </pre>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        Log audit menyimpan aksi penting: masuk, moderasi, keputusan klaim, perubahan status, ekspor,
        dan pembukaan kontak. Data ini hanya dapat dibaca admin.
      </p>
    </div>
  );
}
