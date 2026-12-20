import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { getRecap, type RecapFilters } from "@/lib/data";
import { ITEM_LABEL, MODERATION_LABEL } from "@/lib/constants";
import { isValidDateRange } from "@/lib/format";

export const runtime = "nodejs";

function safeCell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@]/.test(text)) return `'${text}`;
  return text;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") ?? "csv").toLowerCase();
  const dateFrom = (searchParams.get("dateFrom") ?? "").trim();
  const dateTo = (searchParams.get("dateTo") ?? "").trim();
  if (!isValidDateRange(dateFrom, dateTo)) {
    return NextResponse.json({ error: "Rentang tanggal tidak valid." }, { status: 400 });
  }
  const filters: RecapFilters = {
    dateFrom,
    dateTo,
    type: searchParams.get("type") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    campus: searchParams.get("campus") ?? undefined,
    moderation: searchParams.get("moderation") ?? undefined,
    perPage: 1000,
    page: 1,
  };

  const { reports } = await getRecap(filters);

  const rows = reports.map((report) => ({
    "ID Laporan": safeCell(report.code),
    "Jenis": report.type === "lost" ? "Hilang" : "Temuan",
    "Nama Barang": safeCell(report.title),
    "Kategori": safeCell(report.categories?.name ?? ""),
    "Kampus": safeCell(report.campus),
    "Lokasi": safeCell(report.locations?.name ?? report.location_detail ?? ""),
    "Tanggal Kejadian": report.event_date,
    "Status Moderasi": MODERATION_LABEL[report.moderation_status] ?? report.moderation_status,
    "Status Barang": report.item_status ? ITEM_LABEL[report.item_status] : "—",
    "Pelapor": safeCell(report.reporter_display),
    "Penyimpanan": safeCell(report.storage_location ?? ""),
    "Dibuat": report.created_at,
  }));

  await supabase.rpc("log_export", {
    p_format: format,
    p_count: rows.length,
    p_filters: filters as unknown as Record<string, unknown>,
  });

  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  if (format === "xlsx" || format === "excel") {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="unesa-find-rekap-${stamp}.xlsx"`,
      },
    });
  }

  const headers = Object.keys(rows[0] ?? {
    "ID Laporan": "",
    Jenis: "",
    "Nama Barang": "",
    Kategori: "",
    Kampus: "",
    Lokasi: "",
    "Tanggal Kejadian": "",
    "Status Moderasi": "",
    "Status Barang": "",
    Pelapor: "",
    Penyimpanan: "",
    Dibuat: "",
  });
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const value = (row as Record<string, string>)[header] ?? "";
          return `"${String(value).replaceAll('"', '""')}"`;
        })
        .join(","),
    ),
  ].join("\r\n");

  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="unesa-find-rekap-${stamp}.csv"`,
    },
  });
}
