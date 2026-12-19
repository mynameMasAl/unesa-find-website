import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Account = {
  email: string;
  password: string;
  full_name: string;
  role: "admin" | "security";
};

export async function POST(request: Request) {
  const expected = process.env.BOOTSTRAP_TOKEN;
  if (!expected || request.headers.get("x-bootstrap-token") !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let accounts: Account[] = [];
  try {
    const body = (await request.json()) as { accounts?: Account[] };
    accounts = body.accounts ?? [];
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }
  if (!accounts.length) return NextResponse.json({ error: "accounts kosong" }, { status: 400 });

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Env Supabase service role tidak tersedia" }, { status: 500 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Pastikan email belum terdaftar
  const { data: existing, error: existingError } = await supabase
    .from("profiles")
    .select("email, role")
    .in(
      "email",
      accounts.map((a) => a.email),
    );
  if (existingError) return NextResponse.json({ step: "check", error: existingError }, { status: 500 });
  if (existing && existing.length) {
    return NextResponse.json({ error: "Email sudah terdaftar", existing }, { status: 409 });
  }

  const results = [];
  for (const account of accounts) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: { full_name: account.full_name, role: "mahasiswa" },
    });
    if (createError || !created.user) {
      return NextResponse.json(
        { step: "createUser", email: account.email, error: createError },
        { status: 500 },
      );
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ role: account.role, full_name: account.full_name })
      .eq("id", created.user.id);
    if (updateError) {
      return NextResponse.json(
        { step: "updateProfile", email: account.email, error: updateError },
        { status: 500 },
      );
    }

    results.push({ id: created.user.id, email: account.email, role: account.role });
  }

  return NextResponse.json({ ok: true, results });
}
