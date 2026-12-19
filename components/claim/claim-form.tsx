"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, LockKeyhole, ShieldCheck, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { submitClaimAction } from "@/lib/actions/claims";
import { formatBytes } from "@/lib/format";
import { INVALID_IMAGE_MESSAGE, sniffImageFile } from "@/lib/image";

export function ClaimForm({
  reportId,
  userId,
  question,
  storageLocation,
}: {
  reportId: string;
  userId: string;
  question: string;
  storageLocation: string | null;
}) {
  const [answer, setAnswer] = useState("");
  const [note, setNote] = useState("");
  const [evidence, setEvidence] = useState<{ path: string; name: string; size: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  async function onUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Ukuran bukti maksimal 5 MB.", "error");
      event.target.value = "";
      return;
    }
    const detected = await sniffImageFile(file);
    if (!detected) {
      setError(INVALID_IMAGE_MESSAGE);
      toast(INVALID_IMAGE_MESSAGE, "error");
      event.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.${detected.ext}`;
      const normalized = new File([file], `bukti.${detected.ext}`, { type: detected.mime });
      const { error: uploadError } = await supabase.storage
        .from("claim-evidence")
        .upload(path, normalized, { cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;
      setEvidence({ path, name: file.name, size: file.size });
      setError("");
      toast("Bukti berhasil diunggah secara privat.", "success");
    } catch {
      toast("Gagal mengunggah bukti. Coba lagi.", "error");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    setError("");
    if (answer.trim().length < 5) {
      setError("Jawaban verifikasi wajib diisi.");
      return;
    }
    if (!evidence) {
      setError("Bukti kepemilikan wajib diunggah.");
      return;
    }
    if (!agreed) {
      setError("Centang pernyataan bahwa kamu pemilik sah barang.");
      return;
    }
    startTransition(async () => {
      const result = await submitClaimAction({
        report_id: reportId,
        answer: answer.trim(),
        evidence_url: evidence.path,
        evidence_name: evidence.name,
        note: note.trim(),
      });
      if (result?.error) {
        setError(result.error);
        toast(result.error, "error");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
        <p className="flex items-center gap-1.5 font-semibold">
          <LockKeyhole className="h-3.5 w-3.5" /> Jawaban dan bukti hanya dapat dilihat petugas verifikasi.
        </p>
        <p className="mt-1">Klaim palsu dapat dilaporkan dan akun dapat ditinjau pengelola kampus.</p>
      </div>

      <Field
        label={question}
        required
        hint="Tulis ciri khusus yang hanya diketahui pemilik. Petugas akan membandingkannya dengan data penemu."
      >
        <Textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Contoh: Ada jahitan kecil di bagian dalam dan kartu dengan nama saya."
          maxLength={500}
        />
      </Field>

      <Field label="Bukti kepemilikan" required hint="Foto lama, nota, atau foto barang dengan ciri khusus. JPG / PNG / WebP, maks. 5 MB.">
        {evidence ? (
          <div className="flex items-center gap-3 rounded-xl border border-line bg-bg p-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-primary">
              <ImagePlus className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-navy">{evidence.name}</p>
              <p className="text-[11px] text-muted">{formatBytes(evidence.size)} • Tersimpan privat</p>
              <label className="mt-1 inline-flex cursor-pointer text-[12px] font-semibold text-primary hover:underline">
                Ganti bukti
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onUpload} />
              </label>
            </div>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#b9cdea] bg-bg px-4 py-7 text-center transition hover:border-primary/50 hover:bg-blueLight">
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                <UploadCloud className="h-5 w-5" />
              </span>
            )}
            <span className="mt-2 text-[13px] font-semibold text-navy">
              {uploading ? "Mengunggah bukti…" : "Unggah bukti kepemilikan"}
            </span>
            <span className="mt-0.5 text-[11px] text-muted">File tidak tampil di katalog publik</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={onUpload}
              disabled={uploading}
            />
          </label>
        )}
      </Field>

      <Field label="Catatan tambahan (opsional)">
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: Dompet ini milik saya, ada KTM di dalamnya."
          maxLength={160}
        />
      </Field>

      <div className="rounded-xl bg-bg p-4">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold text-navy">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Saat mengambil barang
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">
          Bawa KTM/KTP asli dan tunjukkan referensi klaim. Security dapat meminta bukti tambahan
          sebelum serah terima.
        </p>
        <p className="mt-1 text-[11px] text-muted">
          Lokasi penyimpanan: {storageLocation ?? "Pos Security Ketintang"}.
        </p>
      </div>

      <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-ink">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-primary"
        />
        Saya pemilik sah barang ini dan bukti yang saya kirimkan benar.
      </label>

      {error ? <p className="text-[12px] font-medium text-red">{error}</p> : null}

      <Button size="lg" className="w-full" onClick={submit} disabled={pending || uploading}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
        Kirim pengajuan klaim
      </Button>
      <p className="text-center text-[11px] text-muted">
        Keputusan dan alasan akan dikirim ke aplikasi dan email kampus.
      </p>
    </div>
  );
}
