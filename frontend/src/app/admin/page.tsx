"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Zap,
} from "lucide-react";
import { TEAM_MEMBERS } from "@/data/team";
import {
  SITE_CONFIG,
  WHAT_WE_DO_CONTENT,
  type VisualMode,
} from "@/data/site-content";
import { ChangePasswordModal } from "@/components/admin/ChangePasswordModal";
import { LeadDetailModal } from "@/components/admin/LeadDetailModal";
import { LeadsChart } from "@/components/admin/LeadsChart";
import {
  LEAD_STATUS_OPTIONS,
  formatAdminDate,
  getStatusMeta,
  type AdminLeadListResponse,
  type AdminUser,
} from "@/lib/admin-types";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [mode, setMode] = useState<VisualMode>("marigold");
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [data, setData] = useState<AdminLeadListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Filters
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);

  // Modals
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const isBawaal = mode === "bawaal";
  const assignableNames = TEAM_MEMBERS.map((m) => m.name);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/auth/me", { credentials: "same-origin" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/admin/login?next=/admin");
          return;
        }
        if (!res.ok) throw new Error("Auth check failed");
        const me = (await res.json()) as AdminUser;
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Unable to verify session right now.");
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const buildQueryParams = useCallback(
    (includePagination = true) => {
      const params = new URLSearchParams();
      if (includePagination) {
        params.set("page", String(page));
        params.set("page_size", "20");
      }
      if (q.trim()) params.set("q", q.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (serviceFilter) params.set("service", serviceFilter);
      if (assigneeFilter) params.set("assigned_to", assigneeFilter);
      if (dateFrom) params.set("date_from", dateFrom);
      if (dateTo) params.set("date_to", dateTo);
      if (showArchived) params.set("show_archived", "true");
      return params.toString();
    },
    [assigneeFilter, dateFrom, dateTo, page, q, serviceFilter, showArchived, statusFilter]
  );

  const fetchLeads = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const qs = buildQueryParams(true);
      const res = await fetch(`/api/v1/admin/leads?${qs}`, {
        credentials: "same-origin",
      });
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin");
        return;
      }
      if (!res.ok) throw new Error("Failed to load leads.");
      setData((await res.json()) as AdminLeadListResponse);
    } catch {
      setErrorMsg("Could not load leads. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams, router, user]);

  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      fetchLeads();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [fetchLeads, user]);

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    router.replace("/admin/login");
  };

  const handleExportCsv = () => {
    const qs = buildQueryParams(false);
    window.location.href = `/api/v1/admin/leads/export.csv?${qs}`;
  };

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F1EA] text-[#0B0B0D]">
        <Loader2 className="h-7 w-7 animate-spin text-[#FF3B1D]" />
      </main>
    );
  }

  if (!user) {
    return (
      <main
        className={`flex min-h-screen items-center justify-center p-4 ${
          isBawaal ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#FFD100] text-[#0B0B0D]"
        }`}
      >
        <div
          className={`poster-shadow w-full max-w-md border-[3px] p-6 text-center ${
            isBawaal
              ? "border-[#F4F1EA] bg-[#1C1C21]"
              : "border-[#0B0B0D] bg-[#F4F1EA]"
          }`}
        >
          <p className="font-mono-label mb-2 text-xs font-extrabold uppercase text-[#FF3B1D]">
            Admin Panel
          </p>
          <h1 className="font-display mb-3 text-3xl tracking-wide">
            Couldn&apos;t Connect
          </h1>
          <p className="mb-5 text-sm font-medium">
            {errorMsg || "Unable to verify your session right now."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="font-mono-label poster-shadow-sm border-2 border-[#0B0B0D] bg-[#FF3B1D] px-4 py-2 text-xs font-extrabold uppercase text-[#0B0B0D]"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => router.replace("/admin/login?next=/admin")}
              className="font-mono-label poster-shadow-sm border-2 border-[#0B0B0D] bg-[#FFFFFF] px-4 py-2 text-xs font-extrabold uppercase text-[#0B0B0D]"
            >
              Go to Login
            </button>
          </div>
        </div>
      </main>
    );
  }

  const stats = data?.stats;

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-300 ${
        isBawaal ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#F4F1EA] text-[#0B0B0D]"
      }`}
    >
      {/* Top Bar */}
      <header
        className={`sticky top-0 z-30 border-b-2 px-4 py-3 sm:px-6 ${
          isBawaal
            ? "border-[#FF3B1D]/50 bg-[#0B0B0D]"
            : "border-[#0B0B0D] bg-[#FFD100]"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-2xl tracking-wide">
              {SITE_CONFIG.brandName}
            </span>
            <span className="font-mono-label border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2 py-0.5 text-xs font-extrabold uppercase text-[#FFD100]">
              ADMIN
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-label hidden text-xs font-bold sm:inline">
              {user.name} ({user.role})
            </span>

            <button
              type="button"
              onClick={() =>
                setMode((prev) => (prev === "marigold" ? "bawaal" : "marigold"))
              }
              aria-pressed={isBawaal}
              className={`font-mono-label inline-flex items-center gap-1 border-2 px-2.5 py-1.5 text-xs font-bold uppercase ${
                isBawaal
                  ? "border-[#FFD100] bg-[#FF3B1D] text-[#0B0B0D]"
                  : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isBawaal ? "Bawaal" : "Marigold"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className={`font-mono-label inline-flex items-center gap-1 border-2 px-2.5 py-1.5 text-xs font-bold uppercase ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                  : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Password</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="font-mono-label inline-flex items-center gap-1 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-3 py-1.5 text-xs font-extrabold uppercase text-[#0B0B0D]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Stat Cards */}
        {stats && (
          <section
            aria-label="Lead summary"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8"
          >
            {[
              { label: "Total", value: stats.total, accent: false },
              { label: "Unread", value: stats.unread, accent: true },
              { label: "Today", value: stats.new_today, accent: false },
              { label: "This Week", value: stats.new_this_week, accent: false },
              { label: "New", value: stats.by_status.new ?? 0, accent: false },
              {
                label: "Contacted",
                value: stats.by_status.contacted ?? 0,
                accent: false,
              },
              {
                label: "Proposal",
                value: stats.by_status.proposal_sent ?? 0,
                accent: false,
              },
              { label: "Won", value: stats.by_status.won ?? 0, accent: false },
            ].map((card) => (
              <div
                key={card.label}
                className={`poster-shadow-sm border-2 p-3 ${
                  card.accent
                    ? "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
                    : isBawaal
                      ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                      : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
                }`}
              >
                <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider opacity-75">
                  {card.label}
                </p>
                <p className="font-display mt-1 text-3xl leading-none">
                  {card.value}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Chart & Top Services */}
        {stats && <LeadsChart stats={stats} mode={mode} />}

        {/* Filters */}
        <section
          className={`poster-shadow-sm border-2 p-4 ${
            isBawaal
              ? "border-[#F4F1EA] bg-[#141418]"
              : "border-[#0B0B0D] bg-[#FFFFFF]"
          }`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#52525B]" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, email, company..."
                className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] py-2 pl-8 pr-3 text-xs font-medium text-[#0B0B0D]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2.5 py-2 text-xs font-bold text-[#0B0B0D]"
            >
              <option value="">All Statuses</option>
              {LEAD_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by service"
              className="border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2.5 py-2 text-xs font-bold text-[#0B0B0D]"
            >
              <option value="">All Services</option>
              {WHAT_WE_DO_CONTENT.services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.title}
                </option>
              ))}
            </select>

            <select
              value={assigneeFilter}
              onChange={(e) => {
                setAssigneeFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by assignee"
              className="border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2.5 py-2 text-xs font-bold text-[#0B0B0D]"
            >
              <option value="">All Assignees</option>
              <option value="__unassigned__">Unassigned</option>
              {assignableNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchLeads}
                aria-label="Refresh leads"
                className="font-mono-label inline-flex flex-1 items-center justify-center gap-1 border-2 border-[#0B0B0D] bg-[#FFD100] px-2.5 py-2 text-xs font-extrabold uppercase text-[#0B0B0D]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
              {user.role === "admin" && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="font-mono-label inline-flex items-center justify-center gap-1 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-2.5 py-2 text-xs font-extrabold uppercase text-[#0B0B0D]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CSV</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="font-mono-label font-bold">From:</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2 py-1 text-xs text-[#0B0B0D]"
              />
              <label className="font-mono-label font-bold">To:</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2 py-1 text-xs text-[#0B0B0D]"
              />
            </div>

            <label className="font-mono-label inline-flex cursor-pointer items-center gap-2 text-xs font-bold uppercase">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => {
                  setShowArchived(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 accent-[#FF3B1D]"
              />
              <span>Show archived ({stats?.archived ?? 0})</span>
            </label>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="border-2 border-[#FF3B1D] bg-[#FF3B1D]/15 p-3 text-xs font-bold"
          >
            {errorMsg}
          </div>
        )}

        {/* Leads List */}
        <section>
          {loading && !data ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#FF3B1D]" />
            </div>
          ) : !data || data.items.length === 0 ? (
            <div
              className={`border-2 border-dashed p-10 text-center ${
                isBawaal ? "border-[#F4F1EA]/40" : "border-[#0B0B0D]/40"
              }`}
            >
              <p className="font-display text-2xl uppercase">No leads found.</p>
              <p className="mt-1 text-xs opacity-70">
                Try adjusting your filters or wait for new briefs to arrive.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div
                className={`poster-shadow-sm hidden overflow-x-auto border-2 md:block ${
                  isBawaal
                    ? "border-[#F4F1EA] bg-[#141418]"
                    : "border-[#0B0B0D] bg-[#FFFFFF]"
                }`}
              >
                <table className="w-full text-left text-xs">
                  <thead
                    className={`font-mono-label border-b-2 uppercase tracking-wider ${
                      isBawaal
                        ? "border-[#F4F1EA]/30 bg-[#1C1C21]"
                        : "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
                    }`}
                  >
                    <tr>
                      <th className="px-4 py-3">Lead</th>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Assigned</th>
                      <th className="px-4 py-3">Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((lead) => {
                      const statusMeta = getStatusMeta(lead.status);
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => setSelectedLeadId(lead.id)}
                          className={`cursor-pointer border-b transition-colors ${
                            isBawaal
                              ? "border-[#F4F1EA]/15 hover:bg-[#1C1C21]"
                              : "border-[#0B0B0D]/15 hover:bg-[#F4F1EA]"
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {!lead.is_read && (
                                <span
                                  aria-label="Unread lead"
                                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF3B1D]"
                                />
                              )}
                              <div>
                                <p className="font-bold">
                                  {lead.name}
                                  {lead.is_archived && (
                                    <span className="ml-1.5 font-mono-label text-[10px] uppercase text-[#FF2A85]">
                                      Archived
                                    </span>
                                  )}
                                </p>
                                <p className="opacity-70">{lead.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">{lead.company || "—"}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`font-mono-label inline-block border px-2 py-0.5 font-bold uppercase ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {lead.assigned_to || (
                              <span className="opacity-55">Unassigned</span>
                            )}
                          </td>
                          <td className="font-mono-label px-4 py-3 opacity-75">
                            {formatAdminDate(lead.created_at)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {data.items.map((lead) => {
                  const statusMeta = getStatusMeta(lead.status);
                  return (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => setSelectedLeadId(lead.id)}
                      className={`poster-shadow-sm block w-full border-2 p-4 text-left ${
                        isBawaal
                          ? "border-[#F4F1EA] bg-[#1C1C21]"
                          : "border-[#0B0B0D] bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {!lead.is_read && (
                            <span
                              aria-label="Unread lead"
                              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF3B1D]"
                            />
                          )}
                          <span className="font-display text-xl uppercase">
                            {lead.name}
                          </span>
                        </div>
                        <span
                          className={`font-mono-label shrink-0 border px-2 py-0.5 text-[10px] font-bold uppercase ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs opacity-75">{lead.email}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-70">
                        <span>{lead.assigned_to || "Unassigned"}</span>
                        <span className="font-mono-label">
                          {formatAdminDate(lead.created_at)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pagination */}
              {data.total_pages > 1 && (
                <div className="mt-4 flex items-center justify-between text-xs font-bold">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="font-mono-label border-2 border-current px-3 py-1.5 uppercase disabled:opacity-40"
                  >
                    ← Prev
                  </button>
                  <span className="font-mono-label">
                    Page {data.page} of {data.total_pages} ({data.total} leads)
                  </span>
                  <button
                    type="button"
                    disabled={page >= data.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="font-mono-label border-2 border-current px-3 py-1.5 uppercase disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <LeadDetailModal
        leadId={selectedLeadId}
        open={selectedLeadId !== null}
        mode={mode}
        userRole={user.role}
        onClose={() => setSelectedLeadId(null)}
        onUpdated={fetchLeads}
      />

      <ChangePasswordModal
        open={passwordModalOpen}
        mode={mode}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  );
}
