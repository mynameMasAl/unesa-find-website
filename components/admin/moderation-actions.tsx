"use client";

import { useState } from "react";
import { Check, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/form";
import { approveReportAction, rejectReportAction } from "@/lib/actions/moderation";
import { MODERATION_REJECT_TEMPLATES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ModerationActions({ reportId, reportCode }: { reportId: string; reportCode: string }) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState(MODERATION_REJECT_TEMPLATES[0]);

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="danger"
          size="lg"
          className="flex-1"
          onClick={() => setRejectOpen(true)}
        >
          <ShieldX className="h-4 w-4" /> Tolak laporan
        </Button>
        <form action={approveReportAction} className="flex-1">
          <input type="hidden" name="report_id" value={reportId} />
          <Button type="submit" size="lg" className="w-full bg-primary">
            <Check className="h-4 w-4" /> Setujui &amp; tayangkan
          </Button>
        </form>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted">
        Penolakan wajib disertai alasan. Keputusan &amp; pelakunya dicatat di audit.
      </p>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title={`Tolak laporan ${reportCode}?`}
        description="Pelapor akan menerima alasan dan dapat memperbaiki lalu mengirim ulang."
        footer={null}
      >
        <form action={rejectReportAction} className="space-y-3">
          <input type="hidden" name="report_id" value={reportId} />
          <div className="flex flex-wrap gap-1.5">
            {MODERATION_REJECT_TEMPLATES.map((template) => (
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
            <label className="label" htmlFor="moderation-reason">
              Alasan penolakan<span className="text-red">*</span>
            </label>
            <Textarea
              id="moderation-reason"
              name="reason"
              required
              minLength={5}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-24 text-[13px]"
            />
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
