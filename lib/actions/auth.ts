"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { homeForRole, isCampusEmail } from "@/lib/identity";

export type AuthState = { error?: string; message?: string };

const DOMAIN_ERROR = "Gunakan email resmi UNESA untuk masuk ke UNESA Find & Return.";
const NOT_REGISTERED_ERROR =
  "Email UNESA belum terdaftar. Silakan daftar akun terlebih dahulu untuk melanjutkan.";
const EXISTING_EMAIL_ERROR = "Email ini sudah terdaftar. Silakan login menggunakan akun Anda.";

function safeNext(next: FormDataEntryValue | null) {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") ? value : "";
}

/**
 * Cek apakah email sudah punya profil. Memakai service role di server saja
 * (tidak pernah dikirim ke client). Mengembalikan null bila pengecekan tidak tersedia.
 */
async function emailRegistered(email: string): Promise<boolean | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) return null;
  try {
    const admin = createServiceClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await admin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (error) return null;
    return Boolean(data);
  } catch {
    return null;
  }
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };
  if (!isCampusEmail(email)) return { error: DOMAIN_ERROR };

  const registered = await emailRegistered(email);
  if (registered === false) return { error: NOT_REGISTERED_ERROR };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "Email atau kata sandi salah. Periksa kembali lalu coba lagi." };
  }

  if (!isCampusEmail(data.user.email)) {
    await supabase.auth.signOut();
    return { error: DOMAIN_ERROR };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile?.role) {
    await supabase.auth.signOut();
    return { error: "Akun belum terdaftar sebagai civitas UNESA. Hubungi pengelola kampus." };
  }

  await supabase.rpc("log_login", { p_device: "Web / Chrome" });
  revalidatePath("/", "layout");
  redirect(next || homeForRole(profile.role));
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "mahasiswa");

  if (fullName.length < 3) return { error: "Nama lengkap minimal 3 karakter." };
  if (!isCampusEmail(email)) {
    return { error: "Gunakan email kampus UNESA (@unesa.ac.id atau @mhs.unesa.ac.id)." };
  }
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter." };
  if (!["mahasiswa", "dosen", "staf"].includes(role)) return { error: "Peran tidak valid." };

  // Tolak email yang sudah terdaftar sebelum signUp (signUp Supabase bisa menyamarkan ini).
  const registered = await emailRegistered(email);
  if (registered === true) return { error: EXISTING_EMAIL_ERROR };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
      return { error: EXISTING_EMAIL_ERROR };
    }
    return { error: error.message };
  }

  // Supabase mengembalikan user dengan identities kosong untuk email yang sudah ada.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { error: EXISTING_EMAIL_ERROR };
  }

  const needsVerification = !data.session;
  if (data.session) {
    // Jangan auto-login setelah register; arahkan pengguna ke halaman login.
    await supabase.auth.signOut();
  }

  revalidatePath("/", "layout");
  redirect(needsVerification ? "/login?registered=1&verify=1" : "/login?registered=1");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_profile", {
    p_full_name: fullName,
    p_phone: phone || null,
  });
  revalidatePath("/akun");
  redirect(`/akun?${error ? `error=${encodeURIComponent(error.message)}` : "ok=Profil diperbarui"}`);
}
