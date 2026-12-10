import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export const metadata = { title: "Klaim diajukan" };

export default async function ClaimSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <div className="container-page max-w-xl pt-6 sm:pt-10">
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="bg-greenLight px-5 py-7">
          <CheckCircle2 className="h-10 w-10 text-green" />
          <h1 className="mt-3 text-[26px] font-bold leading-tight text-navy">Klaim berhasil diajukan.</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            Security akan memeriksa jawaban dan bukti kepemilikanmu. Hasil dikirim melalui aplikasi
            dan email kampus.
          </p>
        </div>
        <div className="space-y-4 px-5 py-5">
          <div className="flex items-center gap-2 rounded-xl bg-bg px-4 py-3">
            <Clock3 className="h-4 w-4 text-amber" />
            <span className="text-[13px] font-semibold text-navy">Menunggu verifikasi</span>
            {code ? <span className="ml-auto text-[12px] text-muted">{code}</span> : null}
          </div>
          <div className="rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
            Pantau di Riwayat aktivitas. Setelah disetujui, bawa KTM/KTP asli dan tunjukkan referensi
            klaim kepada petugas.
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link href="/riwayat?tab=klaim" className={buttonStyles({ size: "lg", className: "flex-1" })}>
              Pantau klaim saya
            </Link>
            <Link href="/katalog" className={buttonStyles({ variant: "soft", size: "lg", className: "flex-1" })}>
              Jelajahi katalog
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
