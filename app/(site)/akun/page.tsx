import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, LogOut, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { signOutAction, updateProfileAction } from "@/lib/actions/auth";
import { ROLE_LABEL } from "@/lib/constants";
import { initials } from "@/lib/format";
import { buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Alert } from "@/components/ui/feedback";

export const metadata = { title: "Akun" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/akun");
  const params = await searchParams;

  return (
    <div className="container-page max-w-2xl pt-5 sm:pt-7">
      <h1 className="text-[26px] font-bold leading-tight text-navy sm:text-[30px]">Akun saya</h1>
      <p className="mt-1 text-[13px] text-muted">Kelola identitas dan preferensi notifikasi.</p>

      {params.ok ? <Alert tone="green" className="mt-4">{params.ok}</Alert> : null}
      {params.error ? <Alert tone="red" className="mt-4">{params.error}</Alert> : null}

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blueLight text-[18px] font-bold text-primary">
            {initials(profile.full_name)}
          </span>
          <div>
            <p className="text-[18px] font-bold text-navy">{profile.full_name}</p>
            <p className="text-[12px] text-muted">{profile.email}</p>
            <p className="mt-1 inline-flex rounded bg-blueLight px-2 py-0.5 text-[11px] font-semibold text-primary">
              {ROLE_LABEL[profile.role]} • Akun terverifikasi
            </p>
          </div>
        </div>

        <form action={updateProfileAction} className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="full_name">Nama lengkap</label>
            <Input id="full_name" name="full_name" defaultValue={profile.full_name} required minLength={3} />
          </div>
          <div>
            <label className="label" htmlFor="phone">Nomor HP (privat)</label>
            <Input id="phone" name="phone" defaultValue={profile.phone ?? ""} placeholder="08xxxxxxxxxx" inputMode="tel" />
            <p className="mt-1 text-[11px] text-muted">Tidak pernah ditampilkan di katalog. Dipakai petugas bila diperlukan.</p>
          </div>
          <button type="submit" className={buttonStyles()}>Simpan perubahan</button>
        </form>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
        <p className="text-[14px] font-bold text-navy">Preferensi notifikasi</p>
        <div className="mt-3 space-y-3">
          <label className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Notifikasi dalam aplikasi</span>
            <input type="checkbox" defaultChecked className="h-4 w-8 accent-primary" />
          </label>
          <label className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Email kampus</span>
            <input type="checkbox" defaultChecked className="h-4 w-8 accent-primary" />
          </label>
          <label className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Rekomendasi kecocokan</span>
            <input type="checkbox" defaultChecked className="h-4 w-8 accent-primary" />
          </label>
        </div>
      </div>

      {profile.role === "security" || profile.role === "admin" ? (
        <Link
          href={profile.role === "admin" ? "/admin" : "/security"}
          className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-navy p-4 text-white"
        >
          <span>
            <span className="block text-[14px] font-bold">Buka ruang kerja {ROLE_LABEL[profile.role]}</span>
            <span className="text-[11px] text-white/70">Moderasi, verifikasi klaim, dan inventaris.</span>
          </span>
          <ShieldCheck className="h-5 w-5 text-accent" />
        </Link>
      ) : null}

      <div className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 text-green" />
          <div>
            <p className="text-[13px] font-semibold text-navy">Keamanan akun</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
              Akun terhubung dengan identitas kampus. Login dicatat pada log audit. Untuk reset kata
              sandi, hubungi pengelola akun kampus.
            </p>
          </div>
        </div>
      </div>

      <form action={signOutAction} className="mt-4">
        <button type="submit" className={buttonStyles({ variant: "outline", className: "w-full" })}>
          <LogOut className="h-4 w-4" /> Keluar dari akun
        </button>
      </form>

      <p className="mt-5 text-center text-[11px] text-muted">
        SIMULASI • Data pada aplikasi ini adalah data demo.
      </p>
    </div>
  );
}
