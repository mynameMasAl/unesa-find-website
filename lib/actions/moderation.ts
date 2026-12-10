"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function approveReportAction(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("approve_report", { p_report_id: reportId });
  if (error) {
    redirect(`/admin?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/admin");
  revalidatePath("/katalog");
  revalidatePath("/");
  revalidatePath("/riwayat");
  revalidateTag("public-data");
  const matches = (data as { matches: number })?.matches ?? 0;
  redirect(`/admin?ok=approved&matches=${matches}`);
}

export async function rejectReportAction(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 5) {
    redirect(`/admin?error=${encodeURIComponent("Alasan penolakan wajib diisi minimal 5 karakter.")}`);
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("reject_report", { p_report_id: reportId, p_reason: reason });
  if (error) {
    redirect(`/admin?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/admin");
  revalidatePath("/riwayat");
  revalidateTag("public-data");
  redirect("/admin?ok=rejected");
}
