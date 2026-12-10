export type UserRole = "mahasiswa" | "dosen" | "staf" | "security" | "admin";
export type ReportType = "lost" | "found";
export type ModerationStatus = "pending" | "published" | "rejected";
export type ItemStatus = "with_finder" | "stored" | "claimed" | "returned" | "archived";
export type ClaimStatus = "pending" | "approved" | "rejected" | "cancelled";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  icon: string;
};

export type CampusLocation = {
  id: number;
  campus: string;
  name: string;
  kind: string;
};

export type PublicReport = {
  id: string;
  code: string;
  type: ReportType;
  title: string;
  brand: string | null;
  description: string;
  campus: string;
  location_detail: string | null;
  location_name: string | null;
  event_date: string;
  event_time: string | null;
  photo_url: string;
  item_status: ItemStatus | null;
  published_at: string | null;
  created_at: string;
  reporter_display: string;
  category_name: string;
  category_slug: string;
};

export type Report = {
  id: string;
  code: string;
  reporter_id: string;
  reporter_display: string;
  type: ReportType;
  title: string;
  brand: string | null;
  description: string;
  category_id: number;
  campus: string;
  location_id: number | null;
  location_detail: string | null;
  event_date: string;
  event_time: string | null;
  photo_url: string;
  moderation_status: ModerationStatus;
  rejection_reason: string | null;
  item_status: ItemStatus | null;
  storage_location: string | null;
  verification_question: string;
  published_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
  categories?: { name: string } | null;
  locations?: { name: string } | null;
};

export type ReportSecret = {
  report_id: string;
  verification_answer: string;
  finder_name: string | null;
  finder_phone: string | null;
};

export type Claim = {
  id: string;
  code: string;
  report_id: string;
  claimant_id: string;
  answer: string;
  evidence_url: string;
  evidence_name: string | null;
  note: string | null;
  status: ClaimStatus;
  rejection_reason: string | null;
  decided_at: string | null;
  created_at: string;
  profiles?: { full_name: string; email: string; role: UserRole } | null;
  reports?: Pick<
    Report,
    | "id"
    | "code"
    | "title"
    | "photo_url"
    | "item_status"
    | "storage_location"
    | "reporter_id"
    | "reporter_display"
    | "verification_question"
    | "campus"
    | "location_detail"
    | "event_date"
    | "event_time"
  > | null;
};

export type Match = {
  id: string;
  lost_report_id: string;
  found_report_id: string;
  score: number;
  reasons: string[];
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type:
    | "match"
    | "report_approved"
    | "report_rejected"
    | "claim_submitted"
    | "claim_approved"
    | "claim_rejected"
    | "item_returned"
    | "system";
  title: string;
  body: string;
  href: string | null;
  is_read: boolean;
  created_at: string;
};

export type AuditLog = {
  id: number;
  actor_id: string | null;
  actor_name: string;
  actor_role: UserRole | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown> | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type Handover = {
  id: string;
  report_id: string;
  claim_id: string | null;
  receiver_name: string;
  note: string | null;
  created_at: string;
};
