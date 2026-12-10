import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-8 sm:justify-center">
      <div className="mb-6 flex items-center justify-between">
        <Logo />
        <Link href="/" className="flex items-center gap-1 text-[12px] font-semibold text-muted hover:text-primary">
          <ChevronLeft className="h-4 w-4" /> Beranda
        </Link>
      </div>
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7">
        <h1 className="text-[26px] font-bold leading-tight text-navy">Buat akun kampus</h1>
        <p className="mb-6 mt-2 text-[13px] leading-relaxed text-muted">
          Satu akun untuk melapor, mencari, dan mengklaim barang di lingkungan UNESA.
        </p>
        <RegisterForm />
      </div>
      <p className="mt-5 text-center text-[11px] text-muted">
        SIMULASI • Data pada aplikasi ini adalah data demo.
      </p>
    </div>
  );
}
