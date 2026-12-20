"use client";

import { useState } from "react";
import { Check, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/form";
import { decideClaimAction } from "@/lib/actions/claims";
import { CLAIM_REJECT_TEMPLATES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ClaimDecision({
  claimId,
  claimCode,
  approveNote,
}: {
  claimId: string;
  claimCode: string;
  approveNote?: string;
}) {
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState(CLAIM_REJECT_TEMPLATES[0]);

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" size="lg" className="flex-1" onClick={() => setApproveOpen(true)}>
          <Check className="h-4 w-4" /> Setujui klaim
        </Button>
        <Button type="button" variant="danger" size="lg" className="flex-1" onClick={() => setRejectOpen(true)}>
          <ShieldX className="h-4 w-4" /> Tolak / minta perbaikan
        </Button>
      </div>

      <Modal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        title="Setujui klaim?"
        description={`Klaim ${claimCode} akan disetujui, status barang menjadi Diklaim, dan kontak penemu terbuka untuk pengklaim.`}
        footer={null}
      >
        <form action={decideClaimAction} className="space-y-3">
          <input type="hidden" name="claim_id" value={claimId} />
          <input type="hidden" name="decision" value="approve" />
          <div>
            <label className="label" htmlFor="approve-note">Catatan petugas</label>
            <Textarea
              id="approve-note"
              name="note"
              className="min-h-20 text-[13px]"
              placeholder="Contoh: Ciri khusus dan foto lama cocok. KTM asli akan diperiksa saat pengambilan."
              defaultValue={approveNote ?? "Ciri khusus dan bukti cocok. KTM asli diperiksa saat pengambilan."}
            />
          </div>
          <p className="rounded-lg bg-bg px-3 py-2 text-[11px] leading-relaxed text-muted">
            Klaim lain yang masih menunggu atas barang yang sama akan ditolak otomatis dengan alasan
            baku. Keputusan tercatat di audit.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="soft" onClick={() => setApproveOpen(false)}>Batal</Button>
            <Button type="submit"><Check className="h-4 w-4" /> Ya, setujui</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Tolak klaim atau minta bukti tambahan"
        description="Penolakan wajib disertai alasan. Pengklaim dapat memperbaiki lalu mengirim ulang bila barang masih tersedia."
        footer={null}
      >
        <form action={decideClaimAction} className="space-y-3">
          <input type="hidden" name="claim_id" value={claimId} />
          <input type="hidden" name="decision" value="reject" />
          <div className="flex flex-wrap gap-1.5">
            {CLAIM_REJECT_TEMPLATES.map((template) => (
              <button
                key={template}
                type="button"
                onClick={() => setReason(template)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-left text-[11px]",
                  reason === template ? "border-primary bg-blueLight text-primary" : "border-line text-muted hover:bg-bg",
                )}
              >
                {template}
              </button>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="reject-reason">Alasan penolakan<span className="text-red">*</span></label>
            <Textarea
              id="reject-reason"
              name="reason"
              required
              minLength={5}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-24 text-[13px]"
            />
          </div>
          <div>
            <label className="label" htmlFor="reject-note">Catatan internal (opsional)</label>
            <Textarea id="reject-note" name="note" className="min-h-16 text-[13px]" />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="soft" onClick={() => setRejectOpen(false)}>Batal</Button>
            <Button type="submit" variant="danger"><ShieldX className="h-4 w-4" /> Kirim penolakan</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
