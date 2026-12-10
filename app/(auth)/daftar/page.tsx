import Link from "next/link";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)]">
      <div className="relative hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/login-hero.jpg"
          alt="Ilustrasi barang hilang dan temuan di kampus UNESA"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute left-8 top-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-primary shadow-sm backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5" /> Satu akun untuk seluruh civitas
          </span>
        </div>
        <div className="absolute bottom-8 left-8 right-8 rounded-2xl bg-navy/85 p-5 text-white backdrop-blur">
          <p className="text-[13px] leading-relaxed text-white/80">
            Buat akun sekali untuk melaporkan barang hilang, mencatat temuan, dan mengklaim barang
            dengan aman. Kontak pribadi tidak pernah tampil di katalog publik.
          </p>
        </div>
      </div>

      <div className="flex min-h-screen flex-col">
        <div className="relative h-[190px] overflow-hidden lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/login-hero-mobile.jpg"
            alt="Ilustrasi UNESA Find & Return"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
            <Logo />
            <Link
              href="/"
              className="flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-navy shadow-sm"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Beranda
            </Link>
          </div>
        </div>

        <div className="relative -mt-6 flex flex-1 items-start justify-center rounded-t-3xl bg-white px-5 pb-10 pt-7 lg:mt-0 lg:items-center lg:rounded-none lg:px-10 lg:py-12">
          <div className="w-full max-w-[440px]">
            <div className="mb-7 hidden lg:block">
              <Logo />
            </div>

            <div>
              <h1 className="text-[28px] font-bold leading-tight text-navy">Buat akun kampus</h1>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Satu akun untuk melapor, mencari, dan mengklaim barang di lingkungan UNESA.
              </p>
            </div>

            <div className="mt-6">
              <RegisterForm />
            </div>

            <div className="mt-7 hidden rounded-2xl border border-line bg-bg p-4 lg:block">
              <p className="text-[12px] font-semibold text-navy">Setelah mendaftar</p>
              <div className="mt-2.5 grid grid-cols-3 gap-3 text-[10px] leading-relaxed text-muted">
                <div>
                  <span className="block text-[11px] font-semibold text-primary">01</span>
                  Lengkapi profil kampus
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-primary">02</span>
                  Cari atau laporkan barang
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-primary">03</span>
                  Klaim dengan bukti aman
                </div>
              </div>
            </div>

            <p className="mt-6 text-[11px] leading-relaxed text-muted">
              Dengan mendaftar, kamu menyetujui data diproses untuk layanan ini sesuai Kebijakan
              Privasi kampus dan UU No. 27/2022.
            </p>
            <p className="mt-3 text-center text-[11px] text-muted">
              SIMULASI • Data pada aplikasi ini adalah data demo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
