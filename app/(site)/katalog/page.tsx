import Link from "next/link";
import { Inbox, Plus, SearchX } from "lucide-react";
import { getCatalog, getCategories, getLocations } from "@/lib/data";
import { CatalogFilterBar, ActiveFilters } from "@/components/catalog/catalog-filters";
import { ItemCard } from "@/components/site/item-card";
import { EmptyState } from "@/components/ui/feedback";
import { Pagination, PageHeader } from "@/components/ui/navigation";
import { buttonStyles } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Katalog" };

type Search = {
  q?: string;
  tab?: string;
  category?: string;
  campus?: string;
  location?: string;
  date?: string;
  dateFrom?: string;
  status?: string;
  page?: string;
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const type = sp.tab === "hilang" ? "lost" : "found";
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  // Filter tanggal = tanggal kejadian yang dipilih (tepat), bukan rentang "mulai dari".
  const selectedDate = sp.date ?? sp.dateFrom;

  const [categories, locations, result] = await Promise.all([
    getCategories(),
    getLocations(),
    getCatalog({
      q: sp.q,
      type,
      category: sp.category,
      campus: sp.campus,
      location: sp.location,
      date: selectedDate,
      status: sp.status,
      page,
      perPage: 12,
    }),
  ]);

  const baseQuery: Record<string, string | undefined> = {
    q: sp.q,
    tab: sp.tab,
    category: sp.category,
    campus: sp.campus,
    location: sp.location,
    date: selectedDate,
    status: sp.status,
  };

  function href(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    Object.entries({ ...baseQuery, ...overrides }).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    return `/katalog?${params.toString()}`;
  }

  const activeFilters: { label: string; value: string; key: string }[] = [];
  if (sp.category) activeFilters.push({ label: "Kategori", value: categories.find((c) => c.slug === sp.category)?.name ?? sp.category, key: "category" });
  if (sp.location) activeFilters.push({ label: "Lokasi", value: sp.location, key: "location" });
  if (sp.campus) activeFilters.push({ label: "Kampus", value: sp.campus.replace("Kampus ", ""), key: "campus" });
  if (sp.status) activeFilters.push({ label: "Status", value: sp.status.replace("_", " "), key: "status" });
  if (selectedDate) activeFilters.push({ label: "Tanggal", value: formatDate(selectedDate), key: "date" });
  if (sp.q) activeFilters.push({ label: "Cari", value: sp.q, key: "q" });

  const hasFilters = activeFilters.length > 0;
  const filterValue = { ...sp, tab: sp.tab, date: selectedDate };
  const filterKey = JSON.stringify({
    q: sp.q ?? "",
    category: sp.category ?? "",
    campus: sp.campus ?? "",
    location: sp.location ?? "",
    status: sp.status ?? "",
    date: selectedDate ?? "",
    tab: sp.tab ?? "",
  });

  return (
    <div className="container-page pt-5 sm:pt-7">
      <PageHeader
        title="Katalog barang"
        description="Katalog terpusat barang hilang dan temuan civitas UNESA. Data pribadi tidak ditampilkan."
        action={
          <Link
            href={type === "lost" ? "/lapor/hilang" : "/lapor/temuan"}
            className={buttonStyles({ size: "lg" })}
          >
            <Plus className="h-4 w-4" /> Lapor barang
          </Link>
        }
      />

      <div className="mt-4">
        <CatalogFilterBar
          key={filterKey}
          categories={categories}
          locations={locations}
          value={filterValue}
        />
        <ActiveFilters filters={activeFilters} query={baseQuery} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full gap-2 rounded-xl bg-white p-1 shadow-sm sm:w-auto">
          <Link
            href={href({ tab: undefined, status: undefined, page: undefined })}
            className={`flex-1 rounded-lg px-4 py-2.5 text-center text-[13px] font-semibold sm:flex-none ${
              type === "found" ? "bg-primary text-white" : "text-navy hover:bg-bg"
            }`}
          >
            Barang temuan
            <span className={`ml-1.5 text-[11px] ${type === "found" ? "text-white/70" : "text-muted"}`}>
              {result.foundCount}
            </span>
          </Link>
          <Link
            href={href({ tab: "hilang", status: undefined, page: undefined })}
            className={`flex-1 rounded-lg px-4 py-2.5 text-center text-[13px] font-semibold sm:flex-none ${
              type === "lost" ? "bg-primary text-white" : "text-navy hover:bg-bg"
            }`}
          >
            Barang hilang
            <span className={`ml-1.5 text-[11px] ${type === "lost" ? "text-white/70" : "text-muted"}`}>
              {result.lostCount}
            </span>
          </Link>
        </div>
        <p className="text-[12px] text-muted">
          {result.total} hasil • Terbaru
        </p>
      </div>

      {result.items.length ? (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {result.items.map((report) => (
              <ItemCard key={report.id} report={report} />
            ))}
          </div>
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            buildHref={(p) => href({ page: p > 1 ? String(p) : undefined })}
          />
        </>
      ) : (
        <div className="mt-4">
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title={hasFilters || sp.q ? "Belum ada yang sesuai" : "Belum ada barang di katalog"}
            description={
              hasFilters || sp.q
                ? "Coba kata kunci lain atau perluas lokasi dan rentang tanggal. Laporan baru tampil setelah disetujui moderator."
                : "Laporan yang sudah disetujui moderator akan muncul di sini."
            }
            action={
              hasFilters || sp.q ? (
                <Link href="/katalog" className={buttonStyles({ variant: "soft" })}>
                  Hapus semua filter
                </Link>
              ) : (
                <Link href="/lapor/hilang" className={buttonStyles()}>
                  <Inbox className="h-4 w-4" /> Buat laporan kehilangan
                </Link>
              )
            }
          />
        </div>
      )}

      <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
        <span className="mt-0.5">🔒</span>
        Kontak pribadi dan jawaban verifikasi tidak pernah ditampilkan di katalog. Setiap klaim
        diperiksa security sebelum serah terima.
      </div>
    </div>
  );
}
