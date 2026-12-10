import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const categories = [
  { id: 1, name: "Dompet / uang tunai", slug: "dompet", icon: "wallet", sort_order: 1 },
  { id: 2, name: "Botol / tumbler", slug: "botol", icon: "bottle", sort_order: 2 },
  { id: 3, name: "Elektronik", slug: "elektronik", icon: "device", sort_order: 3 },
  { id: 4, name: "Kunci", slug: "kunci", icon: "key", sort_order: 4 },
  { id: 5, name: "Tas & ransel", slug: "tas", icon: "bag", sort_order: 5 },
  { id: 6, name: "Pakaian", slug: "pakaian", icon: "shirt", sort_order: 6 },
  { id: 7, name: "Buku & alat tulis", slug: "buku", icon: "book", sort_order: 7 },
  { id: 8, name: "Kartu identitas", slug: "kartu", icon: "card", sort_order: 8 },
  { id: 9, name: "Aksesori", slug: "aksesori", icon: "glasses", sort_order: 9 },
  { id: 10, name: "Lainnya", slug: "lainnya", icon: "package", sort_order: 10 },
];

const locations = [
  { id: 1, campus: "Kampus Ketintang", name: "Perpustakaan Pusat", kind: "gedung" },
  { id: 2, campus: "Kampus Ketintang", name: "Kantin FT", kind: "kantin" },
  { id: 3, campus: "Kampus Ketintang", name: "Masjid Kampus", kind: "masjid" },
  { id: 4, campus: "Kampus Ketintang", name: "Parkir Teknik", kind: "parkir" },
  { id: 5, campus: "Kampus Ketintang", name: "Gedung A1", kind: "gedung" },
  { id: 6, campus: "Kampus Ketintang", name: "Gedung A5", kind: "gedung" },
  { id: 7, campus: "Kampus Ketintang", name: "Rektorat", kind: "gedung" },
  { id: 8, campus: "Kampus Ketintang", name: "Lapangan Basket", kind: "lapangan" },
  { id: 9, campus: "Kampus Lidah Wetan", name: "Gedung Olahraga", kind: "gedung" },
  { id: 10, campus: "Kampus Lidah Wetan", name: "Perpustakaan Lidah Wetan", kind: "gedung" },
  { id: 11, campus: "Kampus Lidah Wetan", name: "Kantin Lidah Wetan", kind: "kantin" },
  { id: 12, campus: "Kampus Lidah Wetan", name: "Parkir Utama", kind: "parkir" },
];

const settings = [
  { key: "matching", value: { threshold: 50, high: 70 }, description: "Ambang skor matching dan label kemiripan tinggi" },
  { key: "archive", value: { days: 30 }, description: "Arsip otomatis barang Diserahkan" },
  { key: "report_limit", value: { per_day: 10 }, description: "Batas laporan per pengguna per hari" },
];

export async function POST(request: Request) {
  const expected = process.env.BOOTSTRAP_TOKEN;
  if (!expected || request.headers.get("x-bootstrap-token") !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Supabase env tidak lengkap" }, { status: 500 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const categoryResult = await supabase.from("categories").upsert(categories, { onConflict: "id" });
  if (categoryResult.error) return NextResponse.json({ step: "categories", error: categoryResult.error }, { status: 500 });

  const locationResult = await supabase.from("locations").upsert(locations, { onConflict: "id" });
  if (locationResult.error) return NextResponse.json({ step: "locations", error: locationResult.error }, { status: 500 });

  const settingsResult = await supabase.from("app_settings").upsert(settings, { onConflict: "key" });
  if (settingsResult.error) return NextResponse.json({ step: "settings", error: settingsResult.error }, { status: 500 });

  return NextResponse.json({ ok: true, categories: categories.length, locations: locations.length, settings: settings.length });
}
