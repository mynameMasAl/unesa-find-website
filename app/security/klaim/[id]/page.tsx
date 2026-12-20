import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Image as ImageIcon,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { getClaimDetail } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { CLAIM_LABEL, ITEM_LABEL } from "@/lib/constants";
import { formatDateTimeWIB, formatEventDate } from "@/lib/format";
import { Alert } from "@/components/ui/feedback";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ItemImage } from "@/components/ui/item-image";
import { ItemTimeline } from "@/components/site/item-timeline";
import { buttonStyles } from "@/components/ui/button";
import { ClaimDecision } from "@/components/claim/claim-decision";
import {
  assessAnswer,
  assessEvidence,
  type ClaimAssessment,
} from "@/lib/claim-assessment";

export const metadata = { title: "Verifikasi klaim" };

function AssessmentItem({ assessment }: { assessment: ClaimAssessment }) {
  const Icon =
    assessment.level === "match"
      ? CheckCircle2
      : assessment.level === "mismatch"
        ? XCircle
        : AlertTriangle;
  const color =
    assessment.level === "match"
      ? "text-green"
      : assessment.level === "mismatch"
        ? "text-red"
        : "text-amber";
  return (
    <div className="flex items-start gap-1.5 text-[11px]">
      <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${color}`} />
      <span>
        <span className={`font-semibold ${color}`}>{assessment.label}</span>
        <span className="mt-0.5 block text-muted">{assessment.detail}</span>
      </span>
    </div>
  );
}

export default async function ClaimVerificationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const data = await getClaimDetail(id);
  if (!data) notFound();

  const { claim, claimant, report, secret } = data;

  let evidenceUrl = claim.evidence_url;
  if (!evidenceUrl.startsWith("http") && !evidenceUrl.startsWith("/")) {
    const supabase = await createClient();
    const { data: signed } = await supabase.storage.from("claim-evidence").createSignedUrl(evidenceUrl, 3600);
    if (signed?.signedUrl) evidenceUrl = signed.signedUrl;
  }

  const answerAssessment = assessAnswer(secret?.verification_answer ?? "", claim.answer);
  const evidenceAssessment = await assessEvidence(report?.photo_url ?? "", evidenceUrl);
  const hasMismatch =
    answerAssessment.level === "mismatch" || evidenceAssessment.level === "mismatch";
  const approveNote =
    hasMismatch
      ? "Perlu pemeriksaan manual: jawaban atau bukti belum cocok dengan data penemu."
      : answerAssessment.level === "match" && evidenceAssessment.level === "match"
        ? "Ciri khusus dan bukti cocok. KTM asli diperiksa saat pengambilan."
        : "Ciri khusus/bukti perlu diperiksa manual sebelum disetujui.";

  const decided = claim.status !== "pending";

  return (
    <div className="animate-fade-up">
      <Link href="/security/klaim" className="inline-flex items-center gap-1 text-[12px] font-semibold text-muted hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> Antrean klaim
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-navy">Verifikasi klaim {claim.code}</h1>
          <p className="mt-1 text-[13px] text-muted">
            {report?.title} • {report?.code} • Diajukan {formatDateTimeWIB(claim.created_at)}
          </p>
        </div>
        <StatusBadge status={claim.status} label={CLAIM_LABEL[claim.status]} />
      </div>

      {sp.ok === "approved" ? (
        <Alert tone="green" className="mt-3">
          Klaim disetujui. Status barang menjadi Diklaim dan pengklaim menerima notifikasi.
        </Alert>
      ) : null}
      {sp.ok === "rejected" ? (
        <Alert tone="red" className="mt-3">Klaim ditolak dan alasan dikirim ke pengklaim.</Alert>
      ) : null}
      {sp.error ? <Alert tone="red" className="mt-3">{sp.error}</Alert> : null}

      <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-blueLight px-4 py-3 text-[12px] leading-relaxed text-primary">
        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
        <span><span className="font-semibold">DATA PRIVAT</span> — Jawaban, bukti, dan identitas hanya untuk pemeriksaan petugas. Akses dicatat dalam audit.</span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="mb-3 flex items-center gap-2 text-[14px] font-bold text-navy">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blueLight text-[10px] text-primary">01</span>
            Data dari penemu
          </p>
          <div className="flex items-center gap-3">
            <ItemImage src={report?.photo_url} alt={report?.title ?? "Barang"} className="h-20 w-20 rounded-xl" />
            <div className="min-w-0">
              <p className="text-[16px] font-bold text-navy">{report?.title}</p>
              <p className="text-[12px] text-muted">{report?.location_detail ?? report?.campus}</p>
              <p className="text-[12px] text-muted">
                {report ? formatEventDate(report.event_date, report.event_time) : "—"}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-muted">Pertanyaan verifikasi</p>
            <p className="mt-1 text-[13px] font-medium text-navy">{report?.verification_question}</p>
            <div className="mt-2 rounded-xl bg-bg px-3.5 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Jawaban acuan • rahasia</p>
              <p className="mt-1 text-[13px] leading-relaxed text-navy">{secret?.verification_answer ?? "—"}</p>
            </div>
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-muted">Penyimpanan fisik</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-medium text-navy">
              <MapPin className="h-3.5 w-3.5 text-primary" /> {report?.storage_location ?? "Pos Security Ketintang"}
            </p>
          </div>

          <div className="mt-3 rounded-xl bg-bg px-3 py-2.5 text-[11px] text-muted">
            <p className="flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" /> Penemu: {secret?.finder_name ?? "—"}</p>
            <p className="mt-1 flex items-center gap-1.5">Status barang: <Badge tone="blue">{ITEM_LABEL[report?.item_status ?? "stored"]}</Badge></p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="mb-3 flex items-center gap-2 text-[14px] font-bold text-navy">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blueLight text-[10px] text-primary">02</span>
            Bukti dari pengklaim
          </p>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[14px] font-bold text-navy">{claimant?.full_name ?? "Pengguna"}</p>
              <p className="text-[12px] text-muted">{claimant?.email}</p>
              <Badge tone="green" className="mt-1">Akun kampus terverifikasi</Badge>
            </div>
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-muted">Jawaban yang diajukan</p>
            <div className="mt-1 rounded-xl bg-bg px-3.5 py-3 text-[13px] leading-relaxed text-navy">
              {claim.answer}
            </div>
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-muted">Bukti kepemilikan</p>
            <div className="mt-1 flex items-center gap-3 rounded-xl border border-line p-2">
              {evidenceUrl ? (
                <a href={evidenceUrl} target="_blank" rel="noreferrer" className="shrink-0">
                  <ItemImage src={evidenceUrl} alt="Bukti klaim" className="h-16 w-16 rounded-lg" />
                </a>
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-lg bg-bg text-muted">
                  <ImageIcon className="h-5 w-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-navy">{claim.evidence_name ?? "bukti-klaim.jpg"}</p>
                <p className="text-[10px] text-muted">Unggahan privat</p>
                {evidenceUrl ? (
                  <a href={evidenceUrl} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-primary hover:underline">
                    Lihat bukti
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {claim.note ? (
            <div className="mt-3 rounded-xl bg-bg px-3 py-2.5 text-[12px] leading-relaxed text-muted">
              <span className="font-semibold text-navy">Catatan pengklaim: </span>{claim.note}
            </div>
          ) : null}

          <div className="mt-3 space-y-2.5 rounded-xl border border-line bg-bg p-3">
            <AssessmentItem assessment={answerAssessment} />
            <AssessmentItem assessment={evidenceAssessment} />
          </div>

          {hasMismatch ? (
            <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-redLight px-3 py-2 text-[11px] leading-relaxed text-red">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Jawaban atau bukti pengklaim belum cocok dengan data penemu. Pertimbangkan menolak
                atau meminta bukti tambahan sebelum menyetujui.
              </span>
            </div>
          ) : null}

          <div className="mt-3 rounded-lg border border-dashed border-line bg-bg px-3 py-2 text-[10px] text-muted">
            <p className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber" /> Bandingkan ciri rahasia dan bukti sebelum menyetujui.</p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-4">
        {decided ? (
          <div className={`rounded-xl p-4 ${claim.status === "approved" ? "bg-greenLight" : "bg-redLight"}`}>
            <p className={`flex items-center gap-2 text-[15px] font-bold ${claim.status === "approved" ? "text-green" : "text-red"}`}>
              {claim.status === "approved" ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              {claim.status === "approved" ? "Klaim sudah disetujui." : "Klaim sudah ditolak."}
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">
              {claim.status === "approved"
                ? "Status barang menjadi Diklaim. Lanjutkan serah terima di inventaris setelah pemilik datang dengan KTM/KTP asli."
                : claim.rejection_reason ?? "Alasan penolakan tercatat pada audit."}
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Link href={`/security/inventaris?item=${claim.report_id}`} className={buttonStyles({ size: "md" })}>
                Buka inventaris
              </Link>
              <Link href="/security/klaim" className={buttonStyles({ variant: "soft", size: "md" })}>
                Kembali ke antrean
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[14px] font-bold text-navy">Keputusan petugas</p>
              <ItemTimeline status={report?.item_status ?? null} compact />
            </div>
            <ClaimDecision claimId={claim.id} claimCode={claim.code} approveNote={approveNote} />
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              Disetujui → status barang menjadi Diklaim. Serah terima fisik tetap harus dicatat terpisah
              di inventaris. Setiap keputusan dan alasannya masuk audit.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
