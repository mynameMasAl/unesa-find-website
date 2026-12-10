import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getCategories, getLocations } from "@/lib/data";
import { QuickIntakeForm } from "@/components/staff/quick-intake-form";

export const metadata = { title: "Input temuan cepat" };

export default async function QuickIntakePage() {
  const { profile } = await getSession();
  const [categories, locations] = await Promise.all([getCategories(), getLocations()]);
  if (!profile) return null;

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-navy">Input temuan cepat</h1>
          <p className="mt-1 text-[13px] text-muted">Satu formulir untuk penerimaan barang di pos security.</p>
        </div>
        <Link href="/security" className="rounded-xl bg-blueLight px-4 py-2.5 text-[13px] font-semibold text-primary hover:bg-[#dbe8fa]">
          <ArrowLeft className="mr-1 inline h-3.5 w-3.5" /> Kembali ke dasbor
        </Link>
      </div>

      <div className="mt-4">
        <QuickIntakeForm userId={profile.id} categories={categories} locations={locations} />
      </div>
    </div>
  );
}
