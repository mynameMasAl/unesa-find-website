"use server";

import { createClient } from "@/lib/supabase/server";

export async function logPrintExportAction(count: number, filters: Record<string, string | undefined>) {
  const supabase = await createClient();
  await supabase.rpc("log_export", {
    p_format: "pdf",
    p_count: count,
    p_filters: filters,
  });
}
