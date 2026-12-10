import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getCategories, getLocations, getReportForOwner, getReportSecret } from "@/lib/data";
import { ReportWizard, type WizardInitial } from "@/components/report/report-wizard";
import { PageHeader } from "@/components/ui/navigation";
import { STORAGE_POINTS } from "@/lib/constants";

export const metadata = { title: "Lapor barang hilang" };

export default async function LostReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/lapor/hilang");
  const [categories, locations] = await Promise.all([getCategories(), getLocations()]);
  const sp = await searchParams;

  let initial: WizardInitial | undefined;
  let isRevision = false;
  if (sp.from) {
    const report = await getReportForOwner(sp.from);
    if (report && report.reporter_id === profile.id && report.type === "lost") {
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
        handedToSecurity: false,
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
        title={isRevision ? "Perbaiki laporan hilang" : "Lapor barang hilang"}
        description={
          isRevision
            ? "Perbarui data yang diminta moderator, lalu kirim ulang untuk ditinjau."
            : "Tiga langkah singkat. Laporan diperiksa moderator sebelum tampil di katalog."
        }
        badge={
          <span className="rounded-lg bg-amberLight px-2.5 py-1.5 text-[11px] font-semibold text-amber">
            Target moderasi 1 × 24 jam
          </span>
        }
      />
      <div className="mt-4">
        <ReportWizard
          type="lost"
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
