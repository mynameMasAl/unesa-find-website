"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ImagePlus,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { ItemImage } from "@/components/ui/item-image";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { createReportAction, type ReportInput } from "@/lib/actions/reports";
import type { Category, CampusLocation } from "@/lib/types";
import { CAMPUSES, STORAGE_POINTS } from "@/lib/constants";
import { formatDate, formatTime, todayISO } from "@/lib/format";
import { INVALID_IMAGE_MESSAGE, sniffImageFile } from "@/lib/image";
import { cn } from "@/lib/utils";

type WizardType = "lost" | "found";

export type WizardInitial = {
  categoryId?: string;
  title?: string;
  brand?: string;
  description?: string;
  campus?: string;
  locationName?: string;
  locationDetail?: string;
  eventDate?: string;
  eventTime?: string;
  handedToSecurity?: boolean;
  storagePoint?: string;
  shelf?: string;
  photoUrl?: string;
  photoName?: string;
  photoSize?: string;
  question?: string;
  answer?: string;
  finderName?: string;
  finderPhone?: string;
};

const steps = ["Barang", "Lokasi", "Tinjau"];

export function ReportWizard({
  type,
  userId,
  categories,
  locations,
  initial,
  isRevision = false,
}: {
  type: WizardType;
  userId: string;
  categories: Category[];
  locations: CampusLocation[];
  initial?: WizardInitial;
  isRevision?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    categoryId: initial?.categoryId ?? "",
    title: initial?.title ?? "",
    brand: initial?.brand ?? "",
    description: initial?.description ?? "",
    campus: initial?.campus ?? "Kampus Ketintang",
    locationName: initial?.locationName ?? "",
    locationDetail: initial?.locationDetail ?? "",
    eventDate: initial?.eventDate ?? todayISO(),
    eventTime: initial?.eventTime ?? "",
    handedToSecurity: initial?.handedToSecurity ?? type === "found",
    storagePoint: initial?.storagePoint ?? (STORAGE_POINTS[0] as string),
    shelf: initial?.shelf ?? "",
    photoUrl: initial?.photoUrl ?? "",
    photoName: initial?.photoName ?? "",
    photoSize: initial?.photoSize ?? "",
    question: initial?.question ?? "",
    answer: initial?.answer ?? "",
    finderName: initial?.finderName ?? "",
    finderPhone: initial?.finderPhone ?? "",
    agree: false,
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  const category = categories.find((c) => String(c.id) === form.categoryId);
  const availableLocations = useMemo(
    () => locations.filter((l) => l.campus === form.campus),
    [locations, form.campus],
  );

  function validateStep(index: number) {
    const next: Record<string, string> = {};
    if (index === 0) {
      if (!form.categoryId) next.categoryId = "Pilih kategori barang.";
      if (form.title.trim().length < 3) next.title = "Nama barang minimal 3 karakter.";
      if (form.description.trim().length < 20) next.description = "Deskripsi minimal 20 karakter.";
    }
    if (index === 1) {
      if (!form.campus) next.campus = "Pilih kampus.";
      if (!form.locationName) next.locationName = "Pilih lokasi.";
      if (!form.eventDate) next.eventDate = "Tanggal wajib diisi.";
      if (form.eventDate > todayISO()) next.eventDate = "Tanggal tidak boleh di masa depan.";
      if (!form.eventTime) next.eventTime = "Perkiraan jam wajib diisi.";
      if (type === "found" && form.handedToSecurity && !form.shelf.trim()) {
        next.shelf = "Isi lemari atau rak penyimpanan.";
      }
    }
    if (index === 2) {
      if (!form.photoUrl) next.photo = "Foto barang wajib diunggah.";
      if (form.question.trim().length < 10) next.question = "Pertanyaan verifikasi minimal 10 karakter.";
      if (form.answer.trim().length < 5) next.answer = "Jawaban verifikasi minimal 5 karakter.";
      if (!form.agree) next.agree = "Centang pernyataan sebelum mengirim.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(2, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onPhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Ukuran foto maksimal 5 MB.", "error");
      event.target.value = "";
      return;
    }
    const detected = await sniffImageFile(file);
    if (!detected) {
      toast(INVALID_IMAGE_MESSAGE, "error");
      setErrors((prev) => ({ ...prev, photo: INVALID_IMAGE_MESSAGE }));
      event.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.${detected.ext}`;
      const normalized = new File([file], `foto.${detected.ext}`, { type: detected.mime });
      const { error } = await supabase.storage.from("report-photos").upload(path, normalized, {
        cacheControl: "3600",
        upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("report-photos").getPublicUrl(path);
      set("photoUrl", data.publicUrl);
      set("photoName", file.name);
      set("photoSize", `${(file.size / 1024 / 1024).toFixed(1)} MB`);
      setErrors((prev) => ({ ...prev, photo: "" }));
      toast("Foto berhasil diunggah.", "success");
    } catch (error) {
      toast("Gagal mengunggah foto. Coba lagi.", "error");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (!validateStep(2)) return;
    const categoryName = category?.name.split(" / ")[0] ?? "barang";
    const storage =
      type === "found" && form.handedToSecurity
        ? `${form.storagePoint} • ${form.shelf.trim()}`
        : "";

    const payload: ReportInput = {
      type,
      title: form.title.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      category_id: Number(form.categoryId),
      campus: form.campus,
      location_name: form.locationName,
      location_detail: form.locationDetail.trim(),
      event_date: form.eventDate,
      event_time: form.eventTime,
      photo_url: form.photoUrl,
      verification_question: form.question.trim() || `Apa ciri khusus pada ${categoryName} ini?`,
      verification_answer: form.answer.trim(),
      handed_to_security: type === "found" ? form.handedToSecurity : false,
      storage_location: storage,
      finder_name: type === "found" ? form.finderName.trim() : "",
      finder_phone: type === "found" ? form.finderPhone.trim() : "",
    };

    startTransition(async () => {
      const result = await createReportAction(payload);
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      router.push(`/lapor/sukses/${result.id}`);
      router.refresh();
    });
  }

  const isLost = type === "lost";
  const title = isLost ? "Lapor barang hilang" : "Lapor barang temuan";

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="rounded-2xl border border-line bg-white p-4 sm:p-6">
            <div className="mb-5">
              <div className="flex items-center gap-2">
                {steps.map((label, index) => (
                  <div key={label} className="flex flex-1 items-center gap-2">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                        index < step && "bg-green text-white",
                        index === step && "bg-primary text-white",
                        index > step && "bg-bg text-muted",
                      )}
                    >
                      {index < step ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        index === step ? "text-primary" : index < step ? "text-green" : "text-muted",
                      )}
                    >
                      {index + 1}. {label}
                    </span>
                    {index < steps.length - 1 ? (
                      <span className={cn("h-1 flex-1 rounded-full", index < step ? "bg-green/40" : "bg-line")} />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {isRevision ? (
              <div className="mb-2 rounded-lg bg-amberLight px-3 py-2 text-[11px] leading-relaxed text-amber">
                Kamu sedang memperbaiki laporan lama. Mengirim formulir ini akan membuat laporan baru
                berstatus Menunggu moderasi; laporan lama tetap tersimpan di riwayat.
              </div>
            ) : null}
            <h2 className="text-[20px] font-bold text-navy">
              {step === 0 && (isLost ? "Kenali barangnya" : "Kenali barang temuannya")}
              {step === 1 && "Di mana dan kapan?"}
              {step === 2 && "Periksa sebelum dikirim"}
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              {step === 0 && "Lengkapi ciri umum agar barang mudah dicari."}
              {step === 1 && (isLost ? "Bantu sistem menemukan barang yang serupa." : "Catat lokasi dan penyimpanan barang.")}
              {step === 2 && "Foto dan jawaban verifikasi hanya dipakai untuk pemeriksaan."}
            </p>

            <div className="mt-5 space-y-4">
              {step === 0 ? (
                <>
                  <Field label="Kategori barang" required error={errors.categoryId}>
                    <Select
                      value={form.categoryId}
                      onChange={(e) => set("categoryId", e.target.value)}
                    >
                      <option value="">Pilih kategori</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Nama barang" required error={errors.title}>
                    <Input
                      value={form.title}
                      onChange={(e) => {
                        const value = e.target.value;
                        set("title", value);
                        if (!form.question || form.question.startsWith("Apa isi atau tanda khusus")) {
                          set("question", `Apa isi atau tanda khusus pada ${value || "barang"}?`);
                        }
                      }}
                      placeholder={isLost ? "Contoh: Dompet kulit hitam" : "Contoh: Botol minum biru"}
                      maxLength={80}
                    />
                  </Field>
                  <Field label="Merek (opsional)">
                    <Input
                      value={form.brand}
                      onChange={(e) => set("brand", e.target.value)}
                      placeholder="Contoh: Honda, Apple, atau tidak diketahui"
                      maxLength={50}
                    />
                  </Field>
                  <Field
                    label="Deskripsi umum"
                    required
                    error={errors.description}
                    hint={`${form.description.length}/20 karakter minimum. Jangan tulis nomor identitas, kontak, atau ciri rahasia di sini.`}
                  >
                    <Textarea
                      value={form.description}
                      onChange={(e) => set("description", e.target.value)}
                      placeholder="Warna, bahan, kondisi, dan ciri umum yang terlihat."
                      maxLength={600}
                    />
                  </Field>
                  <div className="rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
                    <p className="font-semibold">Ciri rahasia jangan ditulis di deskripsi publik.</p>
                    <p className="mt-0.5">Ciri khusus diisi di langkah 3 dan hanya dapat dilihat petugas.</p>
                  </div>
                </>
              ) : null}

              {step === 1 ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Kampus" required error={errors.campus}>
                      <Select
                        value={form.campus}
                        onChange={(e) => {
                          set("campus", e.target.value);
                          set("locationName", "");
                        }}
                      >
                        {CAMPUSES.map((campus) => (
                          <option key={campus} value={campus}>{campus}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label={isLost ? "Lokasi terakhir terlihat" : "Lokasi ditemukan"} required error={errors.locationName}>
                      <Select value={form.locationName} onChange={(e) => set("locationName", e.target.value)}>
                        <option value="">Pilih lokasi</option>
                        {availableLocations.map((l) => (
                          <option key={l.id} value={l.name}>{l.name}</option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <Field label="Detail lokasi (opsional)">
                    <Input
                      value={form.locationDetail}
                      onChange={(e) => set("locationDetail", e.target.value)}
                      placeholder="Contoh: Area meja baca lantai 1"
                      maxLength={120}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Tanggal" required error={errors.eventDate}>
                      <Input
                        type="date"
                        value={form.eventDate}
                        max={todayISO()}
                        onChange={(e) => set("eventDate", e.target.value)}
                      />
                    </Field>
                    <Field label="Perkiraan jam" required error={errors.eventTime}>
                      <Input
                        type="time"
                        value={form.eventTime}
                        onChange={(e) => set("eventTime", e.target.value)}
                      />
                    </Field>
                  </div>

                  {type === "found" ? (
                    <div className="rounded-xl border border-line bg-bg p-4">
                      <p className="text-[13px] font-semibold text-navy">Barang sekarang ada di mana?</p>
                      <div className="mt-2.5 space-y-2">
                        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-white px-3 py-2.5 text-[13px]">
                          <input
                            type="radio"
                            name="item_location"
                            checked={form.handedToSecurity}
                            onChange={() => set("handedToSecurity", true)}
                            className="mt-1 accent-primary"
                          />
                          <span>
                            <span className="block font-semibold text-navy">Sudah diserahkan ke pos security</span>
                            <span className="text-[11px] text-muted">Barang tercatat sebagai Disimpan.</span>
                          </span>
                        </label>
                        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-white px-3 py-2.5 text-[13px]">
                          <input
                            type="radio"
                            name="item_location"
                            checked={!form.handedToSecurity}
                            onChange={() => set("handedToSecurity", false)}
                            className="mt-1 accent-primary"
                          />
                          <span>
                            <span className="block font-semibold text-navy">Masih saya pegang</span>
                            <span className="text-[11px] text-muted">Security akan mengatur serah terima.</span>
                          </span>
                        </label>
                      </div>
                      {form.handedToSecurity ? (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <Field label="Pos penyimpanan" required>
                            <Select value={form.storagePoint} onChange={(e) => set("storagePoint", e.target.value)}>
                              {STORAGE_POINTS.map((p) => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </Select>
                          </Field>
                          <Field label="Lemari / rak" required error={errors.shelf}>
                            <Input
                              value={form.shelf}
                              onChange={(e) => set("shelf", e.target.value)}
                              placeholder="Contoh: A-03"
                              maxLength={30}
                            />
                          </Field>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
                    Lokasi dan waktu membantu sistem mencari barang temuan yang serupa. Perkiraan jam
                    cukup, tidak harus tepat.
                  </div>
                </>
              ) : null}

              {step === 2 ? (
                <>
                  <Field label="Foto barang" required error={errors.photo} hint="JPG / PNG / WebP, maksimal 5 MB. Foto identitas harus disamarkan.">
                    {form.photoUrl ? (
                      <div className="flex items-center gap-3 rounded-xl border border-line bg-bg p-3">
                        <ItemImage src={form.photoUrl} alt="Foto barang" className="h-20 w-20 rounded-lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-navy">{form.photoName}</p>
                          <p className="text-[11px] text-muted">{form.photoSize} • Unggahan aman</p>
                          <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[12px] font-semibold text-primary hover:underline">
                            <Camera className="h-3.5 w-3.5" /> Ganti foto
                            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPhotoChange} />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#b9cdea] bg-bg px-4 py-8 text-center transition hover:border-primary/50 hover:bg-blueLight">
                        {uploading ? (
                          <Loader2 className="h-7 w-7 animate-spin text-primary" />
                        ) : (
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                            <ImagePlus className="h-6 w-6" />
                          </span>
                        )}
                        <span className="mt-2 text-[13px] font-semibold text-navy">
                          {uploading ? "Mengunggah foto…" : "Unggah foto barang"}
                        </span>
                        <span className="mt-0.5 text-[11px] text-muted">Ketuk untuk memilih dari galeri atau kamera</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          capture="environment"
                          className="sr-only"
                          onChange={onPhotoChange}
                          disabled={uploading}
                        />
                      </label>
                    )}
                  </Field>

                  <Field
                    label="Pertanyaan verifikasi"
                    required
                    error={errors.question}
                    hint="Pertanyaan ini membantu security memastikan pemilik. Jawaban tidak tampil ke publik."
                  >
                    <Input
                      value={form.question}
                      onChange={(e) => set("question", e.target.value)}
                      placeholder={`Apa ciri khusus pada ${form.title || "barang"}?`}
                      maxLength={160}
                    />
                  </Field>

                  <Field
                    label="Jawaban ciri khusus"
                    required
                    error={errors.answer}
                    hint="Contoh: jahitan di bagian dalam, nomor seri, isi dompet. Hanya petugas yang dapat melihat."
                  >
                    <Textarea
                      value={form.answer}
                      onChange={(e) => set("answer", e.target.value)}
                      placeholder="Tuliskan ciri yang hanya diketahui pemilik."
                      className="min-h-24"
                      maxLength={400}
                    />
                  </Field>

                  {type === "found" ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Nama penemu (privat)">
                        <Input
                          value={form.finderName}
                          onChange={(e) => set("finderName", e.target.value)}
                          placeholder="Nama sesuai identitas"
                          maxLength={80}
                        />
                      </Field>
                      <Field label="Kontak penemu (privat)">
                        <Input
                          value={form.finderPhone}
                          onChange={(e) => set("finderPhone", e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          inputMode="tel"
                          maxLength={20}
                        />
                      </Field>
                    </div>
                  ) : null}

                  <div className="rounded-xl border border-line bg-bg p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Ringkasan</p>
                    <div className="mt-2 space-y-1 text-[13px]">
                      <p className="font-semibold text-navy">{form.title || "—"}</p>
                      <p className="text-muted">
                        {form.locationName || "Lokasi belum dipilih"}, {form.campus.replace("Kampus ", "")}
                      </p>
                      <p className="text-muted">
                        {form.eventDate ? formatDate(form.eventDate) : "—"} {form.eventTime ? `• ${formatTime(form.eventTime)} WIB` : ""}
                      </p>
                      {type === "found" && form.handedToSecurity ? (
                        <p className="text-muted">Penyimpanan: {form.storagePoint} • {form.shelf || "—"}</p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <Checkbox
                      checked={form.agree}
                      onChange={(e) => set("agree", e.target.checked)}
                      label="Informasi benar dan saya setuju data diproses untuk pencarian barang. Laporan akan melalui moderasi sebelum tampil."
                    />
                    {errors.agree ? <p className="mt-1 text-[12px] font-medium text-red">{errors.agree}</p> : null}
                  </div>
                </>
              ) : null}
            </div>

            <div className="mt-6 flex items-center gap-2">
              {step === 0 ? (
                <Link href={isLost ? "/katalog?tab=hilang" : "/katalog"} className={buttonStyles({ variant: "soft", size: "lg", className: "flex-1" })}>
                  Batal
                </Link>
              ) : (
                <Button variant="soft" size="lg" className="flex-1" onClick={goBack} disabled={pending}>
                  <ArrowLeft className="h-4 w-4" /> Kembali
                </Button>
              )}
              {step < 2 ? (
                <Button size="lg" className="flex-1" onClick={goNext}>
                  Lanjutkan <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button size="lg" className="flex-1" onClick={submit} disabled={pending || uploading}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                  Kirim laporan
                </Button>
              )}
            </div>
            <p className="mt-2.5 text-[11px] text-muted">
              Langkah {step + 1} dari 3 • Laporan belum dikirim
            </p>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-3">
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Pratinjau kartu</p>
              <div className="mt-3 overflow-hidden rounded-xl border border-line">
                {form.photoUrl ? (
                  <ItemImage src={form.photoUrl} alt="Pratinjau" className="aspect-[4/3] w-full" />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center bg-bg text-muted">
                    <ImagePlus className="h-8 w-8" />
                  </div>
                )}
                <div className="p-3">
                  <span className="inline-flex rounded bg-amberLight px-1.5 py-0.5 text-[10px] font-semibold text-amber">
                    Menunggu moderasi
                  </span>
                  <h3 className="mt-1.5 line-clamp-1 text-[14px] font-bold text-navy">{form.title || "Nama barang"}</h3>
                  <p className="text-[11px] text-muted">
                    {form.locationName || "Lokasi"} • {form.campus.replace("Kampus ", "")}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">{form.eventDate ? formatDate(form.eventDate) : "Tanggal"}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-navy p-4 text-white">
              <ShieldCheck className="h-5 w-5 text-accent" />
              <p className="mt-2 text-[13px] font-semibold">Data pribadi terlindungi</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/70">
                Kontak penemu dan jawaban verifikasi hanya dapat diakses petugas berwenang. Setiap
                akses tercatat di audit.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-navy">
                <LockKeyhole className="h-3.5 w-3.5 text-primary" /> Target moderasi
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                1 × 24 jam pada hari kerja. Laporan yang disetujui langsung tampil di katalog dan
                mengikuti pencocokan otomatis.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
