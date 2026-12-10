"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const reportSchema = z.object({
  type: z.enum(["lost", "found"]),
  title: z.string().trim().min(3, "Nama barang minimal 3 karakter."),
  brand: z.string().optional().default(""),
  description: z.string().trim().min(20, "Deskripsi minimal 20 karakter."),
  category_id: z.coerce.number().int().positive("Kategori wajib dipilih."),
  campus: z.string().min(1, "Kampus wajib dipilih."),
  location_name: z.string().optional().default(""),
  location_detail: z.string().optional().default(""),
  event_date: z.string().min(1, "Tanggal wajib diisi."),
  event_time: z.string().optional().default(""),
  photo_url: z.string().min(1, "Foto barang wajib diunggah."),
  verification_question: z.string().trim().min(10, "Pertanyaan verifikasi minimal 10 karakter."),
  verification_answer: z.string().trim().min(5, "Jawaban verifikasi minimal 5 karakter."),
  handed_to_security: z.boolean().optional().default(false),
  storage_location: z.string().optional().default(""),
  finder_name: z.string().optional().default(""),
  finder_phone: z.string().optional().default(""),
});

export type ReportInput = z.infer<typeof reportSchema>;

export async function createReportAction(input: ReportInput) {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data laporan belum lengkap." };
  }

  if (parsed.data.event_date > new Date().toISOString().slice(0, 10)) {
    return { error: "Tanggal tidak boleh di masa depan." };
  }
  if (parsed.data.type === "found" && parsed.data.handed_to_security) {
    if (!parsed.data.storage_location.trim()) {
      return { error: "Lokasi penyimpanan di pos wajib diisi." };
    }
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Sesi berakhir. Silakan masuk kembali." };

  const { data, error } = await supabase.rpc("create_report", { payload: parsed.data });
  if (error) return { error: error.message };

  revalidatePath("/riwayat");
  revalidatePath("/admin");
  revalidatePath("/security");
  revalidatePath("/");
  return {
    id: (data as { id: string }).id,
    code: (data as { code: string }).code,
  };
}

export async function archiveStaleAction() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("archive_stale_items");
  revalidatePath("/admin/rekap");
  if (error) return { error: error.message };
  return { archived: data as number };
}
