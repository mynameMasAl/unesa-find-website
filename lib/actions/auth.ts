"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { homeForRole, isCampusEmail } from "@/lib/identity";

export type AuthState = { error?: string; message?: string };

function safeNext(next: FormDataEntryValue | null) {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") ? value : "";
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "Email atau kata sandi salah. Periksa kembali lalu coba lagi." };
  }

  if (!isCampusEmail(data.user.email)) {
    await supabase.auth.signOut();
    return {
      error: "Gunakan akun kampus UNESA (@unesa.ac.id atau @mhs.unesa.ac.id).",
    };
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
  if (!/^[^@\s]+@(mhs\.)?unesa\.ac\.id$/i.test(email)) {
    return { error: "Gunakan email kampus UNESA (@unesa.ac.id atau @mhs.unesa.ac.id)." };
  }
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter." };
  if (!["mahasiswa", "dosen", "staf"].includes(role)) return { error: "Peran tidak valid." };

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
    if (error.message.toLowerCase().includes("already")) {
      return { error: "Email sudah terdaftar. Silakan masuk." };
    }
    return { error: error.message };
  }

  if (!data.session) {
    return {
      message:
        "Akun dibuat. Cek email kampus untuk konfirmasi, lalu masuk kembali. (Di lingkungan demo, konfirmasi email dimatikan.)",
    };
  }

  revalidatePath("/", "layout");
  redirect(homeForRole(role));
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
