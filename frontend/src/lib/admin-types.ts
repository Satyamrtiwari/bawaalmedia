export type LeadStatus =
  | "new"
  | "contacted"
  | "proposal_sent"
  | "won"
  | "lost";

export type UserRole = "admin" | "team";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
}

export interface LeadNote {
  id: number;
  lead_id: number;
  author_user_id: number | null;
  author_name: string;
  body: string;
  created_at: string;
}

export interface AuditLogEntry {
  id: number;
  actor_user_id: number | null;
  actor_name: string;
  action: string;
  target_type: string;
  target_id: number | null;
  detail: string | null;
  created_at: string;
}

export interface AdminLeadSummary {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  services: string[];
  message: string;
  status: LeadStatus;
  is_read: boolean;
  is_archived: boolean;
  archived_at: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminLeadDetail extends AdminLeadSummary {
  notes: LeadNote[];
  activity: AuditLogEntry[];
}

export interface AdminDashboardStats {
  total: number;
  unread: number;
  new_today: number;
  new_this_week: number;
  archived: number;
  by_status: Record<string, number>;
  top_services: { service: string; count: number }[];
  last_30_days: { date: string; count: number }[];
  assignable_members: string[];
}

export interface AdminLeadListResponse {
  items: AdminLeadSummary[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  stats: AdminDashboardStats;
}

export const LEAD_STATUS_OPTIONS: {
  value: LeadStatus;
  label: string;
  badgeClass: string;
}[] = [
  {
    value: "new",
    label: "New",
    badgeClass: "bg-[#FFD100] text-[#0B0B0D] border-[#0B0B0D]",
  },
  {
    value: "contacted",
    label: "Contacted",
    badgeClass: "bg-[#0057FF] text-[#F4F1EA] border-[#0B0B0D]",
  },
  {
    value: "proposal_sent",
    label: "Proposal Sent",
    badgeClass: "bg-[#FF2A85] text-[#0B0B0D] border-[#0B0B0D]",
  },
  {
    value: "won",
    label: "Won",
    badgeClass: "bg-[#16A34A] text-[#FFFFFF] border-[#0B0B0D]",
  },
  {
    value: "lost",
    label: "Lost",
    badgeClass: "bg-[#52525B] text-[#F4F1EA] border-[#0B0B0D]",
  },
];

export function getStatusMeta(status: LeadStatus) {
  return (
    LEAD_STATUS_OPTIONS.find((item) => item.value === status) ??
    LEAD_STATUS_OPTIONS[0]!
  );
}

export function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/admin";
  if (!raw.startsWith("/admin") || raw.startsWith("//")) return "/admin";
  return raw;
}

export function formatAdminDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function humanizeAction(action: string): string {
  switch (action) {
    case "lead_created":
      return "Lead submitted";
    case "status_changed":
      return "Status updated";
    case "assignee_changed":
      return "Assignee updated";
    case "note_added":
      return "Note added";
    case "marked_read":
      return "Marked as read";
    case "marked_unread":
      return "Marked as unread";
    case "lead_archived":
      return "Archived";
    case "lead_restored":
      return "Restored from archive";
    case "lead_deleted":
      return "Deleted";
    default:
      return action.replace(/_/g, " ");
  }
}
