import { unstable_cache } from "next/cache";
import { createClient as createPublicSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";
import type {
  AuditLog,
  Category,
  CampusLocation,
  Claim,
  Match,
  Profile,
  PublicReport,
  Report,
  ReportSecret,
  UserRole,
} from "@/lib/types";
import { todayISO } from "@/lib/format";

function publicClient() {
  const { url, anonKey } = supabaseEnv();
  return createPublicSupabaseClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const cachedCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const { data } = await publicClient().from("categories").select("*").order("sort_order");
    return (data ?? []) as Category[];
  },
  ["public-categories"],
  { revalidate: 300, tags: ["public-data"] },
);

const cachedLocations = unstable_cache(
  async (): Promise<CampusLocation[]> => {
    const { data } = await publicClient()
      .from("locations")
      .select("*")
      .order("campus")
      .order("name");
    return (data ?? []) as CampusLocation[];
  },
  ["public-locations"],
  { revalidate: 300, tags: ["public-data"] },
);

export async function getCategories(): Promise<Category[]> {
  return cachedCategories();
}

export async function getLocations(): Promise<CampusLocation[]> {
  return cachedLocations();
}

async function attachReportMeta(rows: Report[]): Promise<Report[]> {
  if (!rows.length) return rows;
  const supabase = await createClient();
  const categoryIds = [...new Set(rows.map((r) => r.category_id).filter(Boolean))];
  const locationIds = [...new Set(rows.map((r) => r.location_id).filter(Boolean))] as number[];
  const [{ data: categories }, { data: locations }] = await Promise.all([
    categoryIds.length
      ? supabase.from("categories").select("id,name").in("id", categoryIds)
      : Promise.resolve({ data: [] }),
    locationIds.length
      ? supabase.from("locations").select("id,name").in("id", locationIds)
      : Promise.resolve({ data: [] }),
  ]);
  const catMap = new Map((categories ?? []).map((c: { id: number; name: string }) => [c.id, c.name]));
  const locMap = new Map((locations ?? []).map((l: { id: number; name: string }) => [l.id, l.name]));
  return rows.map((r) => ({
    ...r,
    categories: { name: catMap.get(r.category_id) ?? "Lainnya" },
    locations: r.location_id ? { name: locMap.get(r.location_id) ?? "" } : null,
  }));
}

const cachedLatestFound = unstable_cache(
  async (limit: number): Promise<PublicReport[]> => {
    const { data } = await publicClient()
      .from("public_reports")
      .select("*")
      .eq("type", "found")
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data ?? []) as PublicReport[];
  },
  ["public-latest-found"],
  { revalidate: 60, tags: ["public-data"] },
);

const cachedHeroPhotos = unstable_cache(
  async (): Promise<string[]> => {
    const { data } = await publicClient()
      .from("public_reports")
      .select("photo_url")
      .eq("type", "found")
      .order("created_at", { ascending: false })
      .limit(3);
    return (data ?? []).map((d: { photo_url: string }) => d.photo_url);
  },
  ["public-hero-photos"],
  { revalidate: 60, tags: ["public-data"] },
);

const cachedPublicCounts = unstable_cache(
  async () => {
    const supabase = publicClient();
    const [{ count: found }, { count: lost }, { count: returned }] = await Promise.all([
      supabase.from("public_reports").select("id", { count: "exact", head: true }).eq("type", "found"),
      supabase.from("public_reports").select("id", { count: "exact", head: true }).eq("type", "lost"),
      supabase.from("public_reports").select("id", { count: "exact", head: true }).eq("item_status", "returned"),
    ]);
    return { found: found ?? 0, lost: lost ?? 0, returned: returned ?? 0 };
  },
  ["public-counts"],
  { revalidate: 60, tags: ["public-data"] },
);

export async function getLatestFound(limit = 4): Promise<PublicReport[]> {
  return cachedLatestFound(limit);
}

export async function getHeroPhotos(): Promise<string[]> {
  return cachedHeroPhotos();
}

export async function getPublicCounts() {
  return cachedPublicCounts();
}

export type CatalogFilters = {
  q?: string;
  type?: "lost" | "found";
  category?: string;
  campus?: string;
  location?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  page?: number;
  perPage?: number;
};

function sanitizeSearch(value: string) {
  return value.replace(/[%,()]/g, " ").trim();
}

export async function getCatalog(filters: CatalogFilters) {
  const supabase = await createClient();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? 12;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  function applyFilters(query: any, withType = true) {
    let q = query;
    if (withType && filters.type) q = q.eq("type", filters.type);
    if (filters.q && sanitizeSearch(filters.q)) {
      const term = sanitizeSearch(filters.q);
      q = q.or(`title.ilike.%${term}%,description.ilike.%${term}%,brand.ilike.%${term}%`);
    }
    if (filters.category) q = q.eq("category_slug", filters.category);
    if (filters.campus) q = q.eq("campus", filters.campus);
    if (filters.location) q = q.eq("location_name", filters.location);
    if (filters.date) q = q.eq("event_date", filters.date);
    if (filters.dateFrom) q = q.gte("event_date", filters.dateFrom);
    if (filters.dateTo) q = q.lte("event_date", filters.dateTo);
    if (filters.status) q = q.eq("item_status", filters.status);
    return q;
  }

  const mainQuery = applyFilters(
    supabase.from("public_reports").select("*", { count: "exact" }),
  )
    .order("event_date", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  const lostQuery = applyFilters(
    supabase.from("public_reports").select("id", { count: "exact", head: true }),
    false,
  ).eq("type", "lost");
  const foundQuery = applyFilters(
    supabase.from("public_reports").select("id", { count: "exact", head: true }),
    false,
  ).eq("type", "found");

  const [mainResult, lostResult, foundResult] = await Promise.all([
    mainQuery,
    lostQuery,
    foundQuery,
  ]);

  if (mainResult.error) {
    return { items: [] as PublicReport[], total: 0, page, totalPages: 0, lostCount: 0, foundCount: 0 };
  }

  const total = mainResult.count ?? 0;
  return {
    items: (mainResult.data ?? []) as PublicReport[],
    total,
    page,
    totalPages: Math.ceil(total / perPage),
    lostCount: lostResult.count ?? 0,
    foundCount: foundResult.count ?? 0,
  };
}

export async function getPublicReport(id: string): Promise<PublicReport | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("public_reports").select("*").eq("id", id).maybeSingle();
  return (data as PublicReport) ?? null;
}

export async function getReportForOwner(id: string): Promise<Report | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("reports").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const [report] = await attachReportMeta([data as Report]);
  return report;
}

export async function getReportSecret(reportId: string): Promise<ReportSecret | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("report_secrets")
    .select("*")
    .eq("report_id", reportId)
    .maybeSingle();
  return (data as ReportSecret) ?? null;
}

export async function getMatchesForLost(lostId: string) {
  const supabase = await createClient();
  const { data: matches } = await supabase
    .from("matches")
    .select("*")
    .eq("lost_report_id", lostId)
    .order("score", { ascending: false });
  const list = (matches ?? []) as Match[];
  if (!list.length) return [] as (Match & { found: PublicReport | null })[];
  const foundIds = list.map((m) => m.found_report_id);
  const { data: found } = await supabase.from("public_reports").select("*").in("id", foundIds);
  const map = new Map((found ?? []).map((f: PublicReport) => [f.id, f]));
  return list.map((m) => ({ ...m, found: (map.get(m.found_report_id) as PublicReport) ?? null }));
}

export async function getMyReports(userId: string): Promise<Report[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reports")
    .select("*")
    .eq("reporter_id", userId)
    .order("created_at", { ascending: false });
  return attachReportMeta((data ?? []) as Report[]);
}

export async function getMyClaims(userId: string): Promise<Claim[]> {
  const supabase = await createClient();
  const { data: claims } = await supabase
    .from("claims")
    .select("*")
    .eq("claimant_id", userId)
    .order("created_at", { ascending: false });
  const list = (claims ?? []) as Claim[];
  if (!list.length) return [];
  const reportIds = [...new Set(list.map((c) => c.report_id))];
  const { data: reports } = await supabase
    .from("reports")
    .select("id,code,title,photo_url,item_status,storage_location,reporter_id,reporter_display,campus,location_detail,event_date,event_time,verification_question")
    .in("id", reportIds);
  const map = new Map((reports ?? []).map((r: Claim["reports"]) => [r?.id, r]));
  return list.map((c) => ({ ...c, reports: (map.get(c.report_id) as Claim["reports"]) ?? null }));
}

export async function getNotifications(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export async function getUnreadCount(userId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  return count ?? 0;
}

export async function getClaimDetail(id: string) {
  const supabase = await createClient();
  const { data: claim } = await supabase.from("claims").select("*").eq("id", id).maybeSingle();
  if (!claim) return null;
  const [profileRes, reportRes, secretRes] = await Promise.all([
    supabase.from("profiles").select("id,full_name,email,role,phone").eq("id", claim.claimant_id).maybeSingle(),
    supabase.from("reports").select("*").eq("id", claim.report_id).maybeSingle(),
    supabase.from("report_secrets").select("*").eq("report_id", claim.report_id).maybeSingle(),
  ]);
  const [report] = reportRes.data ? await attachReportMeta([reportRes.data as Report]) : [null];
  return {
    claim: claim as Claim,
    claimant: profileRes.data as Profile | null,
    report,
    secret: (secretRes.data as ReportSecret) ?? null,
  };
}

export async function getClaimQueue() {
  const supabase = await createClient();
  const { data: claims } = await supabase
    .from("claims")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  const list = (claims ?? []) as Claim[];
  if (!list.length) return [];
  const [profilesRes, reportsRes] = await Promise.all([
    supabase.from("profiles").select("id,full_name,email,role").in("id", [...new Set(list.map((c) => c.claimant_id))]),
    supabase.from("reports").select("id,code,title,photo_url,item_status,storage_location,reporter_id,reporter_display,campus,location_detail,event_date,event_time,verification_question").in("id", [...new Set(list.map((c) => c.report_id))]),
  ]);
  const profileMap = new Map<string, Claim["profiles"]>();
  (profilesRes.data ?? []).forEach((p: { id: string; full_name: string; email: string; role: UserRole }) => {
    profileMap.set(p.id, p as Claim["profiles"]);
  });
  const reportMap = new Map<string | undefined, Claim["reports"]>();
  (reportsRes.data ?? []).forEach((r: Claim["reports"]) => {
    if (r?.id) reportMap.set(r.id, r);
  });
  return list.map((c) => ({
    ...c,
    profiles: (profileMap.get(c.claimant_id) as Claim["profiles"]) ?? null,
    reports: (reportMap.get(c.report_id) as Claim["reports"]) ?? null,
  }));
}

export async function getSecurityDashboard() {
  const supabase = await createClient();
  const today = todayISO();
  // "Barang masuk hari ini" mengikuti waktu laporan dibuat (zona WIB), bukan tanggal kejadian barang.
  const startOfDay = `${today}T00:00:00+07:00`;
  const endOfDay = `${today}T23:59:59.999+07:00`;
  const calls = await Promise.all([
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("type", "found").eq("item_status", "stored"),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("type", "found").eq("item_status", "claimed"),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("type", "found").eq("item_status", "returned"),
    supabase.from("claims").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("reports")
      .select("*")
      .eq("type", "found")
      .gte("created_at", startOfDay)
      .lte("created_at", endOfDay)
      .order("created_at", { ascending: false })
      .limit(5),
    getClaimQueue(),
  ]);
  return {
    stored: calls[0].count ?? 0,
    claimed: calls[1].count ?? 0,
    returned: calls[2].count ?? 0,
    pendingClaims: calls[3].count ?? 0,
    arriving: (calls[4].data ?? []) as Report[],
    queue: calls[5],
  };
}

export async function getInventory({ q, status, campus }: { q?: string; status?: string; campus?: string }) {
  const supabase = await createClient();
  let query = supabase
    .from("reports")
    .select("*", { count: "exact" })
    .eq("type", "found")
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .limit(60);
  if (status) query = query.eq("item_status", status);
  if (campus) query = query.eq("campus", campus);
  if (q && sanitizeSearch(q)) {
    const term = sanitizeSearch(q);
    query = query.or(`title.ilike.%${term}%,code.ilike.%${term}%,storage_location.ilike.%${term}%`);
  }
  const { data, count } = await query;
  return { items: await attachReportMeta((data ?? []) as Report[]), total: count ?? 0 };
}

export async function getInventoryDetail(id: string) {
  const supabase = await createClient();
  const [reportRes, claimRes, secretRes] = await Promise.all([
    supabase.from("reports").select("*").eq("id", id).maybeSingle(),
    supabase.from("claims").select("*").eq("report_id", id).eq("status", "approved").order("decided_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("report_secrets").select("*").eq("report_id", id).maybeSingle(),
  ]);
  if (!reportRes.data) return null;
  const [report] = await attachReportMeta([reportRes.data as Report]);
  return { report, claim: (claimRes.data as Claim) ?? null, secret: (secretRes.data as ReportSecret) ?? null };
}

export async function getModerationQueue() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reports")
    .select("*")
    .eq("moderation_status", "pending")
    .order("created_at", { ascending: true });
  const reports = await attachReportMeta((data ?? []) as Report[]);
  const secrets: Record<string, ReportSecret> = {};
  if (reports.length) {
    const { data: secretRows } = await supabase
      .from("report_secrets")
      .select("*")
      .in("report_id", reports.map((r) => r.id));
    (secretRows ?? []).forEach((s: ReportSecret) => {
      secrets[s.report_id] = s;
    });
  }
  return { reports, secrets };
}

export async function getModerationStats() {
  const supabase = await createClient();
  const [{ count: pending }, { count: published }, { count: rejected }] = await Promise.all([
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("moderation_status", "pending"),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("moderation_status", "published"),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("moderation_status", "rejected"),
  ]);
  return { pending: pending ?? 0, published: published ?? 0, rejected: rejected ?? 0 };
}

export type RecapFilters = {
  dateFrom?: string;
  dateTo?: string;
  type?: string;
  category?: string;
  status?: string;
  campus?: string;
  moderation?: string;
  page?: number;
  perPage?: number;
};

export async function getRecap(filters: RecapFilters) {
  const supabase = await createClient();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = filters.perPage ?? 10;

  function apply(query: any) {
    let q = query;
    if (filters.dateFrom) q = q.gte("event_date", filters.dateFrom);
    if (filters.dateTo) q = q.lte("event_date", filters.dateTo);
    if (filters.type) q = q.eq("type", filters.type);
    if (filters.category) q = q.eq("category_id", Number(filters.category));
    if (filters.status) q = q.eq("item_status", filters.status);
    if (filters.campus) q = q.eq("campus", filters.campus);
    if (filters.moderation) q = q.eq("moderation_status", filters.moderation);
    return q;
  }

  const { data, count } = await apply(
    supabase.from("reports").select("*", { count: "exact" }),
  )
    .order("created_at", { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);

  const allQuery = apply(supabase.from("reports").select("id,type,moderation_status,item_status"));
  const { data: all } = await allQuery;
  const rows = (all ?? []) as Pick<Report, "id" | "type" | "moderation_status" | "item_status">[];

  const reports = await attachReportMeta((data ?? []) as Report[]);
  const total = count ?? 0;
  return {
    reports,
    total,
    page,
    totalPages: Math.ceil(total / perPage),
    stats: {
      total: rows.length,
      returned: rows.filter((r) => r.item_status === "returned").length,
      active: rows.filter((r) => r.type === "found" && ["stored", "with_finder", "claimed"].includes(r.item_status ?? "")).length,
      pending: rows.filter((r) => r.moderation_status === "pending").length,
      found: rows.filter((r) => r.type === "found").length,
      lost: rows.filter((r) => r.type === "lost").length,
    },
  };
}

export async function getAuditLogs({
  date,
  role,
  action,
  entity,
}: {
  date?: string;
  role?: string;
  action?: string;
  entity?: string;
}) {
  const supabase = await createClient();
  let query = supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100);
  if (date) {
    query = query.gte("created_at", `${date}T00:00:00+07:00`).lte("created_at", `${date}T23:59:59+07:00`);
  }
  if (role) query = query.eq("actor_role", role as UserRole);
  if (action) query = query.eq("action", action);
  if (entity) query = query.ilike("entity_id", `%${entity}%`);
  const { data } = await query;
  return (data ?? []) as AuditLog[];
}

export async function getAuditActions() {
  const supabase = await createClient();
  const { data } = await supabase.from("audit_logs").select("action").order("action").limit(500);
  return [...new Set((data ?? []).map((d: { action: string }) => d.action))];
}
