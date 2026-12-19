"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { detectImageBytes, INVALID_IMAGE_MESSAGE } from "@/lib/image";
import { z } from "zod";

const claimSchema = z.object({
  report_id: z.string().uuid(),
  answer: z.string().trim().min(5, "Jawaban verifikasi wajib diisi."),
  evidence_url: z.string().min(1, "Bukti kepemilikan wajib diunggah."),
  evidence_name: z.string().optional().default(""),
  note: z.string().optional().default(""),
});

export async function submitClaimAction(input: z.infer<typeof claimSchema>) {
  const parsed = claimSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data klaim belum lengkap." };
  }
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Sesi berakhir. Silakan masuk kembali." };

  // Validasi server-side: bukti harus berada di folder user dan berisi gambar asli.
  const evidencePath = parsed.data.evidence_url;
  if (!evidencePath.startsWith(`${auth.user.id}/`) || evidencePath.includes("..")) {
    return { error: "Lokasi bukti klaim tidak valid. Unggah ulang bukti." };
  }
  const { data: evidenceBlob, error: downloadError } = await supabase.storage
    .from("claim-evidence")
    .download(evidencePath);
  if (downloadError || !evidenceBlob) {
    return { error: "Bukti kepemilikan tidak ditemukan. Unggah ulang bukti." };
  }
  if (evidenceBlob.size > 5 * 1024 * 1024) {
    return { error: "Ukuran bukti maksimal 5 MB." };
  }
  const evidenceBytes = new Uint8Array(await evidenceBlob.arrayBuffer());
  if (!detectImageBytes(evidenceBytes)) {
    await supabase.storage.from("claim-evidence").remove([evidencePath]);
    return { error: INVALID_IMAGE_MESSAGE };
  }

  const { data, error } = await supabase.rpc("submit_claim", {
    p_report_id: parsed.data.report_id,
    p_answer: parsed.data.answer,
    p_evidence_url: parsed.data.evidence_url,
    p_evidence_name: parsed.data.evidence_name,
    p_note: parsed.data.note,
  });
  if (error) return { error: error.message };

  revalidatePath("/riwayat");
  revalidatePath("/security");
  revalidatePath(`/katalog/${parsed.data.report_id}`);
  redirect(`/klaim/sukses?code=${encodeURIComponent((data as { code: string }).code)}`);
}

export async function decideClaimAction(formData: FormData) {
  const claimId = String(formData.get("claim_id") ?? "");
  const approve = String(formData.get("decision") ?? "") === "approve";
  const reason = String(formData.get("reason") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("decide_claim", {
    p_claim_id: claimId,
    p_approve: approve,
    p_reason: reason || null,
    p_note: note || null,
  });
  if (error) {
    redirect(`/security/klaim/${claimId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/security");
  revalidatePath("/security/inventaris");
  revalidatePath("/admin/rekap");
  revalidateTag("public-data");
  const result = data as { status: string };
  redirect(`/security/klaim/${claimId}?ok=${result.status === "approved" ? "approved" : "rejected"}`);
}

export async function markReturnedAction(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "");
  const receiverName = String(formData.get("receiver_name") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_item_returned", {
    p_report_id: reportId,
    p_receiver_name: receiverName,
    p_note: note || null,
  });
  if (error) {
    redirect(`/security/inventaris?item=${reportId}&error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/security");
  revalidatePath("/security/inventaris");
  revalidateTag("public-data");
  redirect(`/security/inventaris?item=${reportId}&ok=returned`);
}

export async function storeItemAction(formData: FormData) {
  const reportId = String(formData.get("report_id") ?? "");
  const storage = String(formData.get("storage_location") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const supabase = await createClient();
  const { error } = await supabase.rpc("store_item", {
    p_report_id: reportId,
    p_storage_location: storage,
    p_note: note || null,
  });
  if (error) {
    redirect(`/security/inventaris?item=${reportId}&error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/security");
  revalidatePath("/security/inventaris");
  revalidateTag("public-data");
  redirect(`/security/inventaris?item=${reportId}&ok=stored`);
}
