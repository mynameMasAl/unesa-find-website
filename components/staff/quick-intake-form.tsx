"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { createReportAction } from "@/lib/actions/reports";
import type { Category, CampusLocation } from "@/lib/types";
import { CAMPUSES, STORAGE_POINTS } from "@/lib/constants";
import { todayISO } from "@/lib/format";
import { INVALID_IMAGE_MESSAGE, sniffImageFile } from "@/lib/image";

export function QuickIntakeForm({
  userId,
  categories,
  locations,
}: {
  userId: string;
  categories: Category[];
  locations: CampusLocation[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photo, setPhoto] = useState<{ url: string; name: string; size: string } | null>(null);
  const [checked, setChecked] = useState({ photo: false, received: false });

  const [form, setForm] = useState({
    categoryId: "",
    title: "",
    description: "",
    campus: "Kampus Ketintang",
    locationName: "",
    eventDate: todayISO(),
    eventTime: "",
    storagePoint: STORAGE_POINTS[0] as string,
    shelf: "",
    finderName: "",
    finderPhone: "",
    question: "",
    answer: "",
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Ukuran foto maksimal 5 MB.", "error");
      event.target.value = "";
      return;
    }
    const detected = await sniffImageFile(file);
    if (!detected) {
      setPhotoError(INVALID_IMAGE_MESSAGE);
      toast(INVALID_IMAGE_MESSAGE, "error");
      event.target.value = "";
      return;
    }
    setPhotoError("");
    setUploading(true);
    try {
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.${detected.ext}`;
      const normalized = new File([file], `foto.${detected.ext}`, { type: detected.mime });
      const { error } = await supabase.storage.from("report-photos").upload(path, normalized, { cacheControl: "3600" });
      if (error) throw error;
      const { data } = supabase.storage.from("report-photos").getPublicUrl(path);
      setPhoto({ url: data.publicUrl, name: file.name, size: `${(file.size / 1024 / 1024).toFixed(1)} MB` });
    } catch {
      toast("Gagal mengunggah foto.", "error");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (!form.categoryId) return toast("Pilih kategori barang.", "error");
    if (form.title.trim().length < 3) return toast("Nama barang minimal 3 karakter.", "error");
    if (form.description.trim().length < 20) return toast("Deskripsi minimal 20 karakter.", "error");
    if (!form.locationName) return toast("Pilih lokasi ditemukan.", "error");
    if (!form.eventTime) return toast("Isi perkiraan jam ditemukan.", "error");
    if (!form.shelf.trim()) return toast("Isi lemari / rak penyimpanan.", "error");
    if (!photo) return toast("Foto barang wajib diunggah.", "error");
    if (form.question.trim().length < 10) return toast("Pertanyaan verifikasi minimal 10 karakter.", "error");
    if (form.answer.trim().length < 5) return toast("Jawaban verifikasi minimal 5 karakter.", "error");
    if (!checked.photo || !checked.received) return toast("Centang pemeriksaan foto dan penerimaan barang.", "error");

    startTransition(async () => {
      const result = await createReportAction({
        type: "found",
        title: form.title.trim(),
        brand: "",
        description: form.description.trim(),
        category_id: Number(form.categoryId),
        campus: form.campus,
        location_name: form.locationName,
        location_detail: "",
        event_date: form.eventDate,
        event_time: form.eventTime,
        photo_url: photo.url,
        verification_question: form.question.trim(),
        verification_answer: form.answer.trim(),
        handed_to_security: true,
        storage_location: `${form.storagePoint} • ${form.shelf.trim()}`,
        finder_name: form.finderName.trim(),
        finder_phone: form.finderPhone.trim(),
      });
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      router.push("/security?ok=intake");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h2 className="text-[17px] font-bold text-navy">Informasi barang</h2>
          <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Kategori" required>
                <Select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                  <option value="">Pilih kategori</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Nama barang" required>
                <Input value={form.title} onChange={(e) => {
                  set("title", e.target.value);
                  if (!form.question) set("question", `Apa ciri khusus pada ${e.target.value || "barang"}?`);
                }} placeholder="Dompet kulit hitam" />
              </Field>
            </div>
            <Field label="Deskripsi publik" required hint="Minimal 20 karakter. Jangan tulis ciri rahasia.">
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} className="min-h-24" placeholder="Warna, bahan, dan kondisi barang." />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Kampus" required>
                <Select value={form.campus} onChange={(e) => { set("campus", e.target.value); set("locationName", ""); }}>
                  {CAMPUSES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Lokasi ditemukan" required>
                <Select value={form.locationName} onChange={(e) => set("locationName", e.target.value)}>
                  <option value="">Pilih lokasi</option>
                  {locations.filter((l) => l.campus === form.campus).map((l) => (
                    <option key={l.id} value={l.name}>{l.name}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tanggal" required>
                <Input type="date" value={form.eventDate} max={todayISO()} onChange={(e) => set("eventDate", e.target.value)} />
              </Field>
              <Field label="Jam" required>
                <Input type="time" value={form.eventTime} onChange={(e) => set("eventTime", e.target.value)} />
              </Field>
            </div>
            <Field label="Foto barang" required error={photoError}>
              {photo ? (
                <div className="flex items-center gap-3 rounded-xl border border-line bg-bg p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="Foto barang" className="h-16 w-16 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-navy">{photo.name}</p>
                    <p className="text-[10px] text-muted">{photo.size} • Unggahan aman</p>
                    <label className="cursor-pointer text-[11px] font-semibold text-primary hover:underline">
                      Ganti foto
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPhoto} />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#b9cdea] bg-bg px-4 py-5 text-[12px] font-semibold text-primary hover:bg-blueLight">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                  {uploading ? "Mengunggah…" : "Unggah foto barang"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPhoto} />
                </label>
              )}
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h2 className="text-[17px] font-bold text-navy">Penerimaan &amp; verifikasi privat</h2>
          <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Pos penyimpanan" required>
                <Select value={form.storagePoint} onChange={(e) => set("storagePoint", e.target.value)}>
                  {STORAGE_POINTS.map((p) => <option key={p} value={p}>{p}</option>)}
                </Select>
              </Field>
              <Field label="Lemari / rak" required>
                <Input value={form.shelf} onChange={(e) => set("shelf", e.target.value)} placeholder="A-03" />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nama penemu (privat)">
                <Input value={form.finderName} onChange={(e) => set("finderName", e.target.value)} placeholder="Nama penemu" />
              </Field>
              <Field label="Kontak penemu (privat)">
                <Input value={form.finderPhone} onChange={(e) => set("finderPhone", e.target.value)} placeholder="08xxxxxxxxxx" inputMode="tel" />
              </Field>
            </div>
            <Field label="Pertanyaan verifikasi" required>
              <Input value={form.question} onChange={(e) => set("question", e.target.value)} placeholder="Apa isi atau tanda khusus pada dompet?" />
            </Field>
            <Field label="Jawaban acuan privat" required hint="Hanya petugas berwenang yang dapat melihat jawaban ini.">
              <Textarea value={form.answer} onChange={(e) => set("answer", e.target.value)} className="min-h-20" placeholder="Tanda jahitan di bagian dalam." />
            </Field>
            <div className="rounded-xl bg-blueLight px-3.5 py-2.5 text-[11px] leading-relaxed text-primary">
              Kontak, identitas, dan jawaban verifikasi tidak ditampilkan di katalog publik.
            </div>
            <div className="space-y-2">
              <label className="flex items-start gap-2 text-[11px] text-muted">
                <input type="checkbox" checked={checked.photo} onChange={(e) => setChecked((c) => ({ ...c, photo: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-primary" />
                Foto publik sudah aman (tanpa identitas sensitif)
              </label>
              <label className="flex items-start gap-2 text-[11px] text-muted">
                <input type="checkbox" checked={checked.received} onChange={(e) => setChecked((c) => ({ ...c, received: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-primary" />
                Barang fisik sudah diterima di pos
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3">
        <p className="text-[11px] text-muted">
          Status awal: <span className="font-semibold text-navy">Disimpan</span> • Pemeriksaan katalog
          sesuai kewenangan pos.
        </p>
        <Button type="button" size="lg" onClick={submit} disabled={pending || uploading}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
          Simpan &amp; ajukan moderasi
        </Button>
      </div>
    </div>
  );
}
