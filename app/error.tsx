"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const configIssue =
    error.message.includes("Supabase belum dikonfigurasi") ||
    error.message.includes("NEXT_PUBLIC_SUPABASE");

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-6 text-center shadow-card">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amberLight text-amber">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-[24px] font-bold text-navy">
          {configIssue ? "Aplikasi belum terhubung ke Supabase" : "Terjadi kesalahan"}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          {configIssue
            ? "Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY pada .env.local atau Environment Variables Vercel, lalu restart aplikasi."
            : "Silakan coba lagi. Jika masalah berlanjut, periksa koneksi database dan log server."}
        </p>
        {error.digest ? <p className="mt-2 text-[10px] text-muted">Kode: {error.digest}</p> : null}
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={reset}><RefreshCw className="h-4 w-4" /> Coba lagi</Button>
          <Link href="/" className={buttonStyles({ variant: "soft" })}>Kembali ke beranda</Link>
        </div>
      </div>
    </div>
  );
}
