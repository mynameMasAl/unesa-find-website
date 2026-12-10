import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getCategories, getLocations, getReportForOwner, getReportSecret } from "@/lib/data";
import { ReportWizard, type WizardInitial } from "@/components/report/report-wizard";
import { PageHeader } from "@/components/ui/navigation";
import { STORAGE_POINTS } from "@/lib/constants";

export const metadata = { title: "Lapor barang temuan" };

export default async function FoundReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/lapor/temuan");
  const [categories, locations] = await Promise.all([getCategories(), getLocations()]);
  const sp = await searchParams;

  let initial: WizardInitial | undefined;
  let isRevision = false;
  if (sp.from) {
    const report = await getReportForOwner(sp.from);
    if (report && report.reporter_id === profile.id && report.type === "found") {
      const secret = await getReportSecret(report.id);
      const [pos, shelf] = (report.storage_location ?? "").split("•").map((part) => part.trim());
      initial = {
        categoryId: String(report.category_id),
        title: report.title,
        brand: report.brand ?? "",
        description: report.description,
        campus: report.campus,
        locationName: report.locations?.name ?? "",
        locationDetail: report.location_detail ?? "",
        eventDate: report.event_date,
        eventTime: report.event_time?.slice(0, 5) ?? "",
        handedToSecurity: report.item_status !== "with_finder",
        storagePoint: STORAGE_POINTS.includes(pos as (typeof STORAGE_POINTS)[number])
          ? pos
          : STORAGE_POINTS[0],
        shelf: shelf ?? "",
        photoUrl: report.photo_url,
        photoName: "Foto laporan sebelumnya",
        photoSize: "Tersimpan",
        question: report.verification_question,
        answer: secret?.verification_answer ?? "",
        finderName: secret?.finder_name ?? "",
        finderPhone: secret?.finder_phone ?? "",
      };
      isRevision = true;
    }
  }

  return (
    <div className="container-page max-w-5xl pt-5 sm:pt-7">
      <PageHeader
        title={isRevision ? "Perbaiki laporan temuan" : "Lapor barang temuan"}
        description={
          isRevision
            ? "Perbarui data yang diminta moderator, lalu kirim ulang untuk ditinjau."
            : "Catat barang yang kamu temukan dan pilih apakah sudah diserahkan ke pos security."
        }
        badge={
          <span className="rounded-lg bg-greenLight px-2.5 py-1.5 text-[11px] font-semibold text-green">
            Terima kasih sudah membantu
          </span>
        }
      />
      <div className="mt-4">
        <ReportWizard
          type="found"
          userId={profile.id}
          categories={categories}
          locations={locations}
          initial={initial}
          isRevision={isRevision}
        />
      </div>
    </div>
  );
}
