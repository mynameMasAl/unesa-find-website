import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export const metadata = { title: "Akses ditolak" };

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 text-center shadow-card">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-redLight text-red">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-[24px] font-bold text-navy">Akses ditolak</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Halaman ini hanya dapat diakses oleh peran yang berwenang. Jika kamu petugas, hubungi
          pengelola kampus untuk memeriksa akses akun.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/" className={buttonStyles({ className: "flex-1" })}>Kembali ke beranda</Link>
          <Link href="/akun" className={buttonStyles({ variant: "soft", className: "flex-1" })}>Buka akun</Link>
        </div>
        <p className="mt-4 text-[11px] text-muted">Kode: RBAC-403 • Akses tercatat di audit.</p>
      </div>
    </div>
  );
}
