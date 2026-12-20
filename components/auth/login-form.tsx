"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { signInAction, type AuthState } from "@/lib/actions/auth";
import { createClient } from "@/lib/supabase/client";
import { Button, buttonStyles } from "@/components/ui/button";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { useToast } from "@/components/ui/toast";
import { homeForRole, isCampusEmail } from "@/lib/identity";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (options: Record<string, unknown>) => void;
          renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function LoginForm({
  next,
  initialError,
  initialMessage,
}: {
  next?: string;
  initialError?: string;
  initialMessage?: string;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signInAction, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleInitializedRef = useRef(false);
  const { toast } = useToast();
  const router = useRouter();
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const showDemoAccounts = process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS === "true";

  async function handleGoogle() {
    setSsoLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ""}`,
        },
      });
      if (error) {
        toast("Masuk dengan Google belum tersedia. Gunakan email kampus atau akun demo.", "error");
        setSsoLoading(false);
      }
    } catch {
      toast("Konfigurasi Supabase belum lengkap.", "error");
      setSsoLoading(false);
    }
  }

  async function handleGoogleCredential(response: { credential?: string }) {
    if (!response.credential) return;
    setSsoLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: response.credential,
      });
      if (error) {
        toast("Google Sign-In gagal. Gunakan email kampus atau coba lagi.", "error");
        setSsoLoading(false);
        return;
      }
      if (!isCampusEmail(data.user?.email)) {
        await supabase.auth.signOut();
        toast("Gunakan email resmi UNESA untuk masuk ke UNESA Find & Return.", "error");
        setSsoLoading(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      const target = next && next.startsWith("/") ? next : homeForRole(profile?.role);
      router.push(target);
      router.refresh();
    } catch {
      toast("Google Sign-In gagal. Coba lagi atau gunakan email kampus.", "error");
      setSsoLoading(false);
    }
  }

  function initializeGoogleIdentity() {
    if (!googleClientId || !googleButtonRef.current || googleInitializedRef.current) return;
    const googleId = window.google?.accounts?.id;
    if (!googleId) return;
    const width = Math.min(400, Math.max(260, window.innerWidth - 80));
    googleId.initialize({
      client_id: googleClientId,
      callback: handleGoogleCredential,
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: true,
    });
    googleId.renderButton(googleButtonRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "signin_with",
      shape: "rectangular",
      logo_alignment: "left",
      width,
    });
    googleInitializedRef.current = true;
    setGoogleReady(true);
  }

  useEffect(() => {
    if (!googleClientId) return;
    if (window.google?.accounts?.id) initializeGoogleIdentity();
  }, [googleClientId]);

  const error = state.error ?? initialError;

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold leading-tight text-navy">Selamat Datang Kembali!</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Masuk ke akunmu untuk melaporkan dan mengelola barang hilang maupun temuan di lingkungan
          UNESA.
        </p>
      </div>

      {error ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#f2c9c9] bg-redLight px-4 py-3 text-[13px] text-red">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : initialMessage ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#c8e9d8] bg-greenLight px-4 py-3 text-[13px] text-green">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{initialMessage}</span>
        </div>
      ) : null}

      <form action={formAction} className="space-y-4">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <div>
          <label className="label" htmlFor="email">
            Email kampus<span className="text-red">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@mhs.unesa.ac.id"
            className="input-base"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Kata sandi<span className="text-red">*</span>
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="input-base pr-12"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:bg-bg"
              aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px]">
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input type="checkbox" name="remember" defaultChecked className="h-3.5 w-3.5 accent-primary" />
            Ingat saya
          </label>
          <button
            type="button"
            onClick={() =>
              toast("Untuk reset kata sandi, hubungi pengelola akun kampus di admin@unesa.ac.id.", "info")
            }
            className="font-semibold text-primary hover:underline"
          >
            Lupa kata sandi?
          </button>
        </div>

        <Button
          type="submit"
          disabled={pending || !email || !password}
          className="w-full bg-primary disabled:bg-[#64748B]"
          size="lg"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Masuk
        </Button>
      </form>

      <p className="mt-5 text-center text-[13px] text-muted">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-primary hover:underline">
          Daftar sekarang
        </Link>
      </p>

      {googleEnabled ? (
        <>
          <div className="my-6 flex items-center gap-3 text-[11px] text-muted">
            <span className="h-px flex-1 bg-line" />
            atau
            <span className="h-px flex-1 bg-line" />
          </div>

          {googleClientId ? (
            <>
              <div
                ref={googleButtonRef}
                className="flex min-h-[44px] w-full items-center justify-center"
              />
              {!googleReady ? (
                <p className="text-center text-[11px] text-muted">Menyiapkan Google Sign-In…</p>
              ) : null}
              <Script
                src="https://accounts.google.com/gsi/client"
                strategy="afterInteractive"
                onLoad={initializeGoogleIdentity}
              />
            </>
          ) : (
            <button
              type="button"
              onClick={handleGoogle}
              disabled={ssoLoading}
              className={buttonStyles({ variant: "outline", size: "lg", className: "w-full" })}
            >
              {ssoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
                  <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z" />
                  <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
                </svg>
              )}
              Sign in with Google
            </button>
          )}
        </>
      ) : null}

      {showDemoAccounts ? (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-bg p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            <ShieldCheck className="h-3.5 w-3.5" /> AKUN DEMO SIMULASI
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  router.refresh();
                }}
                className="rounded-lg border border-line bg-white px-2 py-2 text-left text-[11px] transition hover:border-primary/40 hover:bg-blueLight"
              >
                <span className="block font-semibold text-navy">{account.label}</span>
                <span className="block truncate text-[10px] text-muted">{account.email}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-muted">Kata sandi semua akun demo: Demo123!</p>
        </div>
      ) : null}
    </div>
  );
}
