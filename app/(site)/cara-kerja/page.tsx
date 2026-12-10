import Link from "next/link";
import { AlertTriangle, CheckCircle2, LockKeyhole, Search, ShieldCheck, Sparkles } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/navigation";

export const metadata = { title: "Cara kerja" };

export default function HowItWorksPage() {
  return (
    <div className="container-page max-w-4xl pt-5 sm:pt-7">
      <PageHeader
        title="Cara kerja UNESA Find & Return"
        description="Satu alur untuk mencari, melaporkan, dan mengklaim barang dengan aman."
        badge={<span className="rounded-lg bg-amberLight px-2.5 py-1.5 text-[11px] font-semibold text-amber">SIMULASI</span>}
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { n: "01", title: "Cari & laporkan", body: "Cari di katalog atau buat laporan 3 langkah. Laporan diperiksa moderator.", icon: Search },
          { n: "02", title: "Verifikasi kepemilikan", body: "Jawab ciri khusus dan unggah bukti. Security membandingkan dengan data penemu.", icon: ShieldCheck },
          { n: "03", title: "Ambil dengan aman", body: "Setelah disetujui, bawa KTM/KTP asli ke pos security. Serah terima dicatat.", icon: CheckCircle2 },
        ].map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.n} className="rounded-2xl border border-line bg-white p-4">
              <span className="text-[11px] font-bold text-primary">{step.n}</span>
              <Icon className="mt-2 h-5 w-5 text-primary" />
              <h2 className="mt-2 text-[15px] font-bold text-navy">{step.title}</h2>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">{step.body}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 space-y-3">
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-[17px] font-bold text-navy">Melaporkan barang hilang</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-muted">
            <li>Masuk dengan akun kampus, lalu pilih <strong className="text-navy">Lapor hilang</strong>.</li>
            <li>Isi kategori, nama, deskripsi umum, lokasi, dan waktu kejadian.</li>
            <li>Unggah foto dan tulis ciri khusus yang hanya diketahui pemilik.</li>
            <li>Kirim. Status awal <strong className="text-navy">Menunggu moderasi</strong> dan diproses maksimal 1 × 24 jam pada hari kerja.</li>
          </ol>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-[17px] font-bold text-navy">Menemukan barang</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-muted">
            <li>Pilih <strong className="text-navy">Lapor temuan</strong> dan isi informasi barang.</li>
            <li>Pilih apakah barang sudah diserahkan ke pos security atau masih kamu pegang.</li>
            <li>Serahkan barang ke pos terdekat agar dapat diverifikasi dan disimpan dengan aman.</li>
            <li>Laporan tetap melalui moderasi sebelum tampil di katalog.</li>
          </ol>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-[17px] font-bold text-navy">Mengklaim barang</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-muted">
            <li>Buka detail barang, lalu pilih <strong className="text-navy">Ini barang saya</strong>.</li>
            <li>Jawab pertanyaan verifikasi dan unggah minimal satu bukti kepemilikan.</li>
            <li>Security memeriksa. Bila disetujui, status barang menjadi <strong className="text-navy">Diklaim</strong>.</li>
            <li>Ambil barang di pos dengan KTM/KTP asli. Status berubah menjadi <strong className="text-navy">Diserahkan</strong> setelah serah terima.</li>
          </ol>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-navy p-5 text-white">
          <LockKeyhole className="h-5 w-5 text-accent" />
          <h2 className="mt-2 text-[16px] font-bold text-white">Data pribadi dilindungi</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-white/75">
            Kontak selalu tersamarkan. Jawaban verifikasi dan bukti klaim hanya diakses petugas
            berwenang. Setiap akses dan keputusan tercatat di log audit.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <AlertTriangle className="h-5 w-5 text-amber" />
          <h2 className="mt-2 text-[16px] font-bold text-navy">Tanpa biaya, tanpa chat publik</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">
            Tidak ada biaya untuk mengklaim. Semua komunikasi dan serah terima difasilitasi pos
            security. Layanan ini tidak menyediakan pengiriman barang ke luar kampus.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-blueLight p-5">
        <h2 className="flex items-center gap-2 text-[16px] font-bold text-primary">
          <Sparkles className="h-4 w-4" /> Pencocokan otomatis
        </h2>
        <p className="mt-1.5 text-[12px] leading-relaxed text-primary/90">
          Setelah laporan disetujui, sistem membandingkan kategori (30), lokasi (25), waktu (15), dan
          kemiripan deskripsi (30). Rekomendasi di atas ambang dikirim melalui aplikasi dan email
          kampus. Rekomendasi bukan bukti kepemilikan.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <Link href="/katalog" className={buttonStyles({ size: "lg", className: "flex-1" })}>Cari barang saya</Link>
        <Link href="/lapor/hilang" className={buttonStyles({ variant: "soft", size: "lg", className: "flex-1" })}>Buat laporan kehilangan</Link>
      </div>
    </div>
  );
}
