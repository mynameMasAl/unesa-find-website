import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 py-16">
      <div className="text-center">
        <FileQuestion className="mx-auto h-10 w-10 text-muted" />
        <h1 className="mt-3 text-[26px] font-bold text-navy">Halaman tidak ditemukan</h1>
        <p className="mt-1 text-[13px] text-muted">
          Barang atau halaman yang kamu cari mungkin sudah diarsipkan atau tidak tersedia.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/katalog" className={buttonStyles()}>Kembali ke katalog</Link>
          <Link href="/" className={buttonStyles({ variant: "soft" })}>Beranda</Link>
        </div>
      </div>
    </div>
  );
}
