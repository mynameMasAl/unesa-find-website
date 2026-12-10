import Link from "next/link";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialError =
    params.error === "sso"
      ? "SSO belum berhasil. Sesi telah berakhir; silakan coba kembali."
      : params.error === "domain"
        ? "Gunakan akun Google kampus UNESA (@unesa.ac.id atau @mhs.unesa.ac.id), bukan Gmail pribadi."
        : params.error === "role"
          ? "Peran akun belum tersedia. Hubungi pengelola kampus untuk memeriksa akses akun terverifikasi."
          : undefined;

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
            <ShieldCheck className="h-3.5 w-3.5" /> Satu akun kampus untuk semua
          </span>
        </div>
        <div className="absolute bottom-8 left-8 right-8 rounded-2xl bg-navy/85 p-5 text-white backdrop-blur">
          <p className="text-[13px] leading-relaxed text-white/80">
            Kehilangan barang di kampus? Laporkan, temukan, dan klaim dengan aman. Kontak pribadi
            tidak pernah tampil di katalog publik.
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
          <div className="absolute left-8 top-7 hidden lg:block">
            <Logo />
          </div>
          <div className="mt-0 w-full lg:mt-16">
            <LoginForm next={params.next} initialError={initialError} />
            <p className="mt-8 text-[11px] leading-relaxed text-muted lg:hidden">
              Dengan melanjutkan, kamu menyetujui penggunaan data untuk layanan ini sesuai Kebijakan
              Privasi kampus.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
