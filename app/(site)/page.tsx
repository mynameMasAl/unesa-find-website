import Link from "next/link";
import { ArrowRight, Clock3, LockKeyhole, Search, ShieldCheck, Sparkles } from "lucide-react";
import { getLatestFound, getHeroPhotos, getPublicCounts } from "@/lib/data";
import { ItemCard } from "@/components/site/item-card";
import { ItemImage } from "@/components/ui/item-image";
import { buttonStyles } from "@/components/ui/button";

export default async function HomePage() {
  const [latest, photos, counts] = await Promise.all([
    getLatestFound(4),
    getHeroPhotos(),
    getPublicCounts(),
  ]);
  const hero = photos.length ? photos : [null, null, null];

  return (
    <div className="container-page pt-5 sm:pt-7">
      <section className="overflow-hidden rounded-2xl bg-navy p-5 text-white sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex rounded-md bg-accent px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-navy sm:text-[11px]">
              BERSAMA JAGA BARANG KITA
            </span>
            <h1 className="mt-4 text-[32px] font-bold leading-[1.12] text-white sm:text-[42px] lg:text-[46px]">
              <span className="lg:hidden">
                Hilang di kampus?
                <br />
                Temukan di sini.
              </span>
              <span className="hidden lg:inline">
                Barang boleh hilang.
                <br />
                Harapan jangan.
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/80 sm:text-[15px]">
              Cari barang, laporkan temuan, dan bantu sesama civitas UNESA—di satu tempat yang aman.
            </p>

            <form action="/katalog" className="mt-5 flex flex-col gap-2 rounded-xl bg-white p-1.5 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 px-2">
                <Search className="h-4 w-4 shrink-0 text-muted" />
                <input
                  name="q"
                  placeholder="Cari nama atau merek barang…"
                  className="h-11 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70"
                  aria-label="Cari barang"
                />
              </div>
              <button type="submit" className={buttonStyles({ size: "lg", className: "shrink-0 sm:px-6" })}>
                Cari barang
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="/lapor/hilang"
                className={buttonStyles({ variant: "soft", size: "lg", className: "flex-1 sm:flex-none" })}
              >
                Lapor hilang
              </Link>
              <Link
                href="/lapor/temuan"
                className={buttonStyles({ variant: "soft", size: "lg", className: "flex-1 sm:flex-none" })}
              >
                Lapor temuan
              </Link>
              <Link
                href="/riwayat"
                className={buttonStyles({ variant: "soft", size: "lg", className: "w-full sm:w-auto" })}
              >
                <Clock3 className="h-4 w-4" /> Riwayat aktivitas
              </Link>
            </div>
          </div>

          <div className="hidden gap-2.5 sm:grid sm:grid-cols-2">
            {photos.length ? (
              <>
                <div className="col-span-2 overflow-hidden rounded-xl border border-white/10">
                  <ItemImage src={hero[0]} alt="Barang temuan" className="h-44 w-full" />
                </div>
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <ItemImage src={hero[1]} alt="Barang temuan" className="h-28 w-full" />
                </div>
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <ItemImage src={hero[2]} alt="Barang temuan" className="h-28 w-full" />
                </div>
              </>
            ) : (
              <div className="col-span-2 flex min-h-[284px] flex-col justify-between rounded-xl border border-white/15 bg-white/5 p-5">
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-navy">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-[20px] font-bold leading-tight text-white">
                    Katalog siap menerima laporan pertama.
                  </p>
                  <p className="mt-2 text-[12px] leading-relaxed text-white/70">
                    Temuan yang sudah disetujui moderator akan tampil di sini. Bantu civitas lain
                    dengan melaporkan barang yang kamu temukan.
                  </p>
                </div>
                <Link
                  href="/lapor/temuan"
                  className={buttonStyles({ variant: "soft", size: "md", className: "mt-4 w-fit" })}
                >
                  Lapor temuan pertama
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-[11px] text-white/70">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" /> {counts.returned} barang sudah kembali
          </span>
          <span className="flex items-center gap-1.5">
            <LockKeyhole className="h-3.5 w-3.5 text-accent" /> Kontak pribadi dilindungi
          </span>
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> {counts.found} temuan aktif di katalog
          </span>
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold text-navy sm:text-[24px]">Temuan terbaru di kampus</h2>
            <p className="mt-0.5 text-[12px] text-muted">Barang yang sudah tercatat di pos security.</p>
          </div>
          <Link href="/katalog" className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline">
            Lihat semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {latest.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {latest.map((report) => (
              <ItemCard key={report.id} report={report} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center">
            <p className="text-[15px] font-bold text-navy">Belum ada temuan di katalog</p>
            <p className="mt-1 max-w-md text-[12px] text-muted">
              Barang temuan yang sudah disetujui moderator akan tampil di sini. Kamu bisa menjadi
              yang pertama melaporkan temuan.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href="/lapor/temuan" className={buttonStyles({ size: "md" })}>Lapor temuan</Link>
              <Link href="/lapor/hilang" className={buttonStyles({ variant: "soft", size: "md" })}>Lapor kehilangan</Link>
            </div>
          </div>
        )}
      </section>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary md:hidden">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        Kontak pribadi terlindungi. Setiap klaim diperiksa security.
      </div>

      <section className="mt-7 overflow-hidden rounded-2xl bg-[#eef3fb] px-5 py-5 sm:px-7">
        <h2 className="text-[17px] font-bold text-navy">Kembali dalam 3 langkah</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "01",
              title: "Cari & laporkan",
              body: "Cari di katalog atau buat laporan dalam 3 langkah.",
            },
            {
              n: "02",
              title: "Verifikasi kepemilikan",
              body: "Kirim bukti, bukan kontak publik. Security memeriksa.",
            },
            {
              n: "03",
              title: "Ambil dengan aman",
              body: "Serah terima langsung di pos dengan KTM/KTP asli.",
            },
          ].map((step) => (
            <div key={step.n} className="sm:border-l sm:border-[#d8e3f2] sm:pl-4 sm:first:border-0 sm:first:pl-0">
              <span className="text-[12px] font-bold text-primary">{step.n}</span>
              <h3 className="mt-1 text-[14px] font-bold text-navy">{step.title}</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Temuan aktif</p>
          <p className="mt-1 text-[28px] font-bold text-primary">{counts.found}</p>
          <p className="text-[12px] text-muted">Barang menunggu pemilik</p>
        </div>
        <div className="card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Laporan hilang</p>
          <p className="mt-1 text-[28px] font-bold text-navy">{counts.lost}</p>
          <p className="text-[12px] text-muted">Sedang dicocokkan sistem</p>
        </div>
        <div className="card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Sudah dikembalikan</p>
          <p className="mt-1 text-[28px] font-bold text-green">{counts.returned}</p>
          <p className="text-[12px] text-muted">Kembali ke pemiliknya</p>
        </div>
      </section>

      <div className="mt-4 rounded-2xl border border-dashed border-[#cfdcec] bg-white px-4 py-3 text-center text-[11px] text-muted">
        Semua angka, identitas, barang, dan aktivitas pada aplikasi ini adalah data simulasi.
      </div>
    </div>
  );
}
