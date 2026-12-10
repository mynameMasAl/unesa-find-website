import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Category, CampusLocation } from "@/lib/types";
import { CAMPUSES } from "@/lib/constants";

export function CatalogFilterBar({
  categories,
  locations,
  value,
}: {
  categories: Category[];
  locations: CampusLocation[];
  value: {
    q?: string;
    category?: string;
    campus?: string;
    location?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    tab?: string;
  };
}) {
  return (
    <form action="/katalog" className="card p-3 sm:p-4">
      {value.tab ? <input type="hidden" name="tab" value={value.tab} /> : null}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-line bg-bg px-3.5">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            name="q"
            defaultValue={value.q}
            placeholder="Cari nama atau merek barang…"
            className="h-12 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70"
            aria-label="Cari barang"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-nowrap">
          <select name="category" defaultValue={value.category ?? ""} className="select-base h-11 lg:w-[132px]" aria-label="Kategori">
            <option value="">Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <select name="location" defaultValue={value.location ?? ""} className="select-base h-11 lg:w-[150px]" aria-label="Lokasi">
            <option value="">Lokasi</option>
            {CAMPUSES.map((campus) => (
              <optgroup key={campus} label={campus}>
                {locations.filter((l) => l.campus === campus).map((l) => (
                  <option key={l.id} value={l.name}>{l.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <select name="status" defaultValue={value.status ?? ""} className="select-base h-11 lg:w-[122px]" aria-label="Status">
            <option value="">Status</option>
            <option value="with_finder">Dengan penemu</option>
            <option value="stored">Disimpan</option>
            <option value="claimed">Diklaim</option>
            <option value="returned">Diserahkan</option>
          </select>
          <input
            type="date"
            name="dateFrom"
            defaultValue={value.dateFrom}
            className="select-base h-11 text-[13px] lg:w-[145px]"
            aria-label="Tanggal mulai"
          />
          <select name="campus" defaultValue={value.campus ?? ""} className="select-base h-11 lg:w-[140px]" aria-label="Kampus">
            <option value="">Kampus</option>
            {CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>{campus.replace("Kampus ", "")}</option>
            ))}
          </select>
          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-[#17417f]"
          >
            <SlidersHorizontal className="h-4 w-4 lg:hidden" /> Cari
          </button>
        </div>
      </div>
    </form>
  );
}

export function ActiveFilters({
  filters,
  query,
}: {
  filters: { label: string; value: string; key: string }[];
  query: Record<string, string | undefined>;
}) {
  if (!filters.length) return null;

  function remove(key: string) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v && k !== key && k !== "page") params.set(k, v);
    });
    return `/katalog?${params.toString()}`;
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <Link
          key={f.key}
          href={remove(f.key)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfe0f7] bg-blueLight px-2.5 py-1.5 text-[11px] font-semibold text-primary"
        >
          {f.label}: {f.value} <span aria-hidden>×</span>
        </Link>
      ))}
      <Link href="/katalog" className="text-[11px] font-semibold text-muted hover:text-primary">
        Hapus semua filter
      </Link>
    </div>
  );
}
