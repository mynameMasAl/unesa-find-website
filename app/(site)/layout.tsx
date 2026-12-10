import Link from "next/link";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/site-header";
import { SimulationStrip } from "@/components/site/simulation-strip";
import { MobileNav } from "@/components/site/mobile-nav";
import { Logo } from "@/components/brand/logo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, supabase } = await getSession();
  let unread = 0;
  if (user && supabase) {
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    unread = count ?? 0;
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <SiteHeader profile={profile} unread={unread} />
      <SimulationStrip />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <footer className="mt-12 hidden border-t border-line bg-white py-8 md:block">
        <div className="container-page flex flex-col items-start justify-between gap-6 sm:flex-row">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Satu tempat untuk mencari, melaporkan, dan mengembalikan barang hilang di lingkungan
              kampus UNESA.
            </p>
          </div>
          <div className="flex gap-12 text-[13px]">
            <div className="space-y-2">
              <p className="font-semibold text-navy">Layanan</p>
              <Link href="/katalog" className="block text-muted hover:text-primary">Katalog barang</Link>
              <Link href="/lapor/hilang" className="block text-muted hover:text-primary">Lapor hilang</Link>
              <Link href="/lapor/temuan" className="block text-muted hover:text-primary">Lapor temuan</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-navy">Informasi</p>
              <Link href="/cara-kerja" className="block text-muted hover:text-primary">Cara kerja</Link>
              <Link href="/privasi" className="block text-muted hover:text-primary">Kebijakan privasi</Link>
              <Link href="/syarat" className="block text-muted hover:text-primary">Syarat layanan</Link>
              <Link href="/login" className="block text-muted hover:text-primary">Masuk akun</Link>
            </div>
          </div>
        </div>
        <div className="container-page mt-6 border-t border-line pt-4 text-[11px] text-muted">
          © 2026 UNESA Find &amp; Return • Data pada aplikasi demo ini adalah simulasi.
        </div>
      </footer>
      <MobileNav />
    </div>
  );
}
