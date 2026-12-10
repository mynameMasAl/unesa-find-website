import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const getSession = cache(async () => {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { user: null, profile: null, supabase };

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return { user, profile: profile as Profile | null, supabase };
  } catch {
    return { user: null, profile: null, supabase: null };
  }
});

export async function requireProfile() {
  const session = await getSession();
  if (!session.profile) return null;
  return session.profile;
}

export function isStaff(profile: Profile | null | undefined) {
  return profile?.role === "security" || profile?.role === "admin";
}

export function isAdmin(profile: Profile | null | undefined) {
  return profile?.role === "admin";
}

export function homeForRole(role: string | null | undefined) {
  if (role === "admin") return "/admin";
  if (role === "security") return "/security";
  return "/";
}

export function isCampusEmail(email: string | null | undefined) {
  const normalized = (email ?? "").trim().toLowerCase();
  return (
    normalized.endsWith("@unesa.ac.id") ||
    normalized.endsWith("@mhs.unesa.ac.id")
  );
}
