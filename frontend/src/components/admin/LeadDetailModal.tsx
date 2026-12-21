"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Archive,
  ArchiveRestore,
  Clock,
  Loader2,
  Mail,
  MessageSquarePlus,
  Phone,
  Trash2,
  X,
} from "lucide-react";
import { TEAM_MEMBERS } from "@/data/team";
import { WHAT_WE_DO_CONTENT, type VisualMode } from "@/data/site-content";
import {
  useAnimatedModal,
  useDialogAccessibility,
} from "@/hooks/useDialogAccessibility";
import {
  LEAD_STATUS_OPTIONS,
  formatAdminDate,
  getStatusMeta,
  humanizeAction,
  type AdminLeadDetail,
  type LeadStatus,
  type UserRole,
} from "@/lib/admin-types";

interface LeadDetailModalProps {
  leadId: number | null;
  open: boolean;
  mode: VisualMode;
  userRole: UserRole;
  onClose: () => void;
  onUpdated: () => void;
}

const SERVICE_LABEL_MAP = new Map<string, string>(
  WHAT_WE_DO_CONTENT.services.map((s) => [s.id, s.title])
);

export function LeadDetailModal({
  leadId,
  open,
  mode,
  userRole,
  onClose,
  onUpdated,
}: LeadDetailModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isBawaal = mode === "bawaal";
  const isAdmin = userRole === "admin";

  const { rendered, visible } = useAnimatedModal(open, 160);
  useDialogAccessibility(open, onClose, modalRef, closeBtnRef);

  const [lead, setLead] = useState<AdminLeadDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [noteText, setNoteText] = useState("");
  const [addingNote, setAddingNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const assignableNames = TEAM_MEMBERS.map((m) => m.name);

  useEffect(() => {
    if (!open || leadId === null) return;
    let cancelled = false;
    setLoading(true);
    setErrorMsg("");
    setConfirmDelete(false);

    fetch(`/api/v1/admin/leads/${leadId}`, { credentials: "same-origin" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Could not load lead details.");
        }
        const data = (await res.json()) as AdminLeadDetail;
        if (cancelled) return;
        setLead(data);
        if (!data.is_read) {
          const patchRes = await fetch(`/api/v1/admin/leads/${leadId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ is_read: true }),
          });
          if (patchRes.ok && !cancelled) {
            const updated = (await patchRes.json()) as AdminLeadDetail;
            setLead(updated);
            onUpdated();
          }
        }
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Failed to load lead details.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, leadId]);

  const applyPatch = async (patch: Record<string, unknown>) => {
    if (!lead) return;
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/v1/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(payload?.error?.message || "Update failed.");
      }
      const updated = (await res.json()) as AdminLeadDetail;
      setLead(updated);
      onUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lead || !noteText.trim()) return;
    setAddingNote(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/v1/admin/leads/${lead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ body: noteText.trim() }),
      });
      if (!res.ok) {
        throw new Error("Could not add note.");
      }
      setNoteText("");
      const detailRes = await fetch(`/api/v1/admin/leads/${lead.id}`, {
        credentials: "same-origin",
      });
      if (detailRes.ok) {
        setLead((await detailRes.json()) as AdminLeadDetail);
      }
      onUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not add note.");
    } finally {
      setAddingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!lead) return;
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/v1/admin/leads/${lead.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(payload?.error?.message || "Delete failed.");
      }
      onUpdated();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  if (!rendered) return null;

  const replyHref = lead
    ? `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(
        `Re: Your Bawaal Media brief (#${lead.id})`
      )}`
    : "#";

  return (
    <div
      onClick={onClose}
      className={`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/75 p-4 backdrop-blur-sm ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-detail-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`modal-panel poster-shadow flex max-h-[90dvh] w-full max-w-[920px] flex-col overflow-hidden border-2 ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        } ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
        }`}
      >
        {/* Pinned Header */}
        <div
          className={`flex shrink-0 items-start justify-between gap-4 border-b-2 px-5 py-4 sm:px-6 ${
            isBawaal
              ? "border-[#FF3B1D]/40 bg-[#0B0B0D]"
              : "border-[#0B0B0D] bg-[#FFD100]"
          }`}
        >
          <div className="min-w-0">
            <span className="font-mono-label inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD100]">
              LEAD #{lead?.id ?? leadId}
              {lead?.is_archived && (
                <span className="text-[#FF2A85]">· ARCHIVED</span>
              )}
            </span>
            <h2
              id="lead-detail-modal-title"
              className="font-display mt-2 truncate text-3xl uppercase leading-none tracking-wide"
            >
              {lead?.name ?? "Loading..."}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lead details"
            className="poster-shadow-sm inline-flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D]"
          >
            <X className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div
          data-lenis-prevent
          className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6"
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#FF3B1D]" />
            </div>
          ) : errorMsg && !lead ? (
            <p className="font-mono-label text-sm font-bold text-[#FF3B1D]">
              {errorMsg}
            </p>
          ) : lead ? (
            <div className="space-y-6">
              {errorMsg && (
                <div
                  role="alert"
                  className="border-2 border-[#FF3B1D] bg-[#FF3B1D]/15 p-3 text-xs font-bold"
                >
                  {errorMsg}
                </div>
              )}

              {/* Contact + Quick Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-[#FF3B1D]" />
                    {lead.email}
                  </span>
                  {lead.phone && (
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1.5 underline"
                    >
                      <Phone className="h-4 w-4 text-[#0057FF]" />
                      {lead.phone}
                    </a>
                  )}
                  {lead.company && (
                    <span
                      className={`font-mono-label border px-2 py-0.5 text-xs font-bold ${
                        isBawaal
                          ? "border-[#F4F1EA]/30 bg-[#1C1C21]"
                          : "border-[#0B0B0D]/30 bg-[#FFFFFF]"
                      }`}
                    >
                      {lead.company}
                    </span>
                  )}
                </div>

                <a
                  href={replyHref}
                  className="font-mono-label poster-shadow-sm inline-flex items-center gap-1.5 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reply by email</span>
                </a>
              </div>

              {/* Brief Message */}
              <div
                className={`border-2 p-4 ${
                  isBawaal
                    ? "border-[#F4F1EA]/40 bg-[#141418]"
                    : "border-[#0B0B0D] bg-[#FFFFFF]"
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-label text-xs font-bold uppercase tracking-widest opacity-70">
                    Brief Message
                  </span>
                  <span className="font-mono-label text-xs opacity-70">
                    {formatAdminDate(lead.created_at)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {lead.message}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lead.services.map((srv) => (
                    <span
                      key={srv}
                      className="font-mono-label border border-[#0B0B0D] bg-[#FFD100] px-2 py-0.5 text-xs font-bold text-[#0B0B0D]"
                    >
                      {SERVICE_LABEL_MAP.get(srv) ?? srv}
                    </span>
                  ))}
                </div>
              </div>

              {/* Workflow Controls */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="lead-status-select"
                    className="font-mono-label mb-1 block text-xs font-bold uppercase tracking-wider"
                  >
                    Status
                  </label>
                  <select
                    id="lead-status-select"
                    value={lead.status}
                    disabled={saving}
                    onChange={(e) =>
                      applyPatch({ status: e.target.value as LeadStatus })
                    }
                    className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2.5 py-2 text-xs font-bold text-[#0B0B0D]"
                  >
                    {LEAD_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lead-assignee-select"
                    className="font-mono-label mb-1 block text-xs font-bold uppercase tracking-wider"
                  >
                    Assign To
                  </label>
                  <select
                    id="lead-assignee-select"
                    value={lead.assigned_to ?? ""}
                    disabled={saving}
                    onChange={(e) =>
                      applyPatch({ assigned_to: e.target.value || null })
                    }
                    className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2.5 py-2 text-xs font-bold text-[#0B0B0D]"
                  >
                    <option value="">Unassigned</option>
                    {assignableNames.map((memberName) => (
                      <option key={memberName} value={memberName}>
                        {memberName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => applyPatch({ is_read: !lead.is_read })}
                    className={`font-mono-label w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-wider ${
                      isBawaal
                        ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                        : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
                    }`}
                  >
                    {lead.is_read ? "Mark Unread" : "Mark Read"}
                  </button>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      applyPatch({ is_archived: !lead.is_archived })
                    }
                    className={`font-mono-label inline-flex w-full items-center justify-center gap-1.5 border-2 px-3 py-2 text-xs font-bold uppercase tracking-wider ${
                      lead.is_archived
                        ? "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
                        : isBawaal
                          ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                          : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
                    }`}
                  >
                    {lead.is_archived ? (
                      <>
                        <ArchiveRestore className="h-3.5 w-3.5" />
                        <span>Restore</span>
                      </>
                    ) : (
                      <>
                        <Archive className="h-3.5 w-3.5" />
                        <span>Archive</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Notes Thread & Activity Timeline */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Notes Thread */}
                <section
                  className={`border-2 p-4 ${
                    isBawaal
                      ? "border-[#F4F1EA]/30 bg-[#141418]"
                      : "border-[#0B0B0D] bg-[#FFFFFF]"
                  }`}
                >
                  <h3 className="font-mono-label mb-3 text-xs font-extrabold uppercase tracking-widest">
                    Internal Notes ({lead.notes.length})
                  </h3>

                  <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                    {lead.notes.length === 0 ? (
                      <p className="text-xs opacity-60">No notes yet.</p>
                    ) : (
                      lead.notes.map((note) => (
                        <div
                          key={note.id}
                          className={`border-l-4 border-[#FFD100] p-2.5 text-xs ${
                            isBawaal ? "bg-[#1C1C21]" : "bg-[#F4F1EA]"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-2 font-bold">
                            <span>{note.author_name}</span>
                            <span className="font-mono-label text-[11px] opacity-65">
                              {formatAdminDate(note.created_at)}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {note.body}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleAddNote} className="mt-3 space-y-2">
                    <textarea
                      rows={2}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add a follow-up note..."
                      className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#0B0B0D] placeholder:text-[#52525B]"
                    />
                    <button
                      type="submit"
                      disabled={addingNote || !noteText.trim()}
                      className="font-mono-label inline-flex items-center gap-1.5 border-2 border-[#0B0B0D] bg-[#FFD100] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D] disabled:opacity-60"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span>{addingNote ? "Saving..." : "Add Note"}</span>
                    </button>
                  </form>
                </section>

                {/* Activity Timeline */}
                <section
                  className={`border-2 p-4 ${
                    isBawaal
                      ? "border-[#F4F1EA]/30 bg-[#141418]"
                      : "border-[#0B0B0D] bg-[#FFFFFF]"
                  }`}
                >
                  <h3 className="font-mono-label mb-3 text-xs font-extrabold uppercase tracking-widest">
                    Activity Timeline
                  </h3>

                  <ul className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                    {lead.activity.length === 0 ? (
                      <li className="text-xs opacity-60">No activity recorded.</li>
                    ) : (
                      lead.activity.map((event) => (
                        <li
                          key={event.id}
                          className="flex items-start gap-2.5 border-b border-current/10 pb-2 text-xs"
                        >
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF3B1D]" />
                          <div className="min-w-0 flex-1">
                            <p className="font-bold">
                              {humanizeAction(event.action)}{" "}
                              <span className="font-normal opacity-75">
                                by {event.actor_name}
                              </span>
                            </p>
                            {event.detail && (
                              <p className="opacity-75">{event.detail}</p>
                            )}
                            <p className="font-mono-label mt-0.5 text-[11px] opacity-55">
                              {formatAdminDate(event.created_at)}
                            </p>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </section>
              </div>

              {/* Admin-Only Permanent Delete */}
              {isAdmin && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-current/15 pt-4">
                  <span
                    className={`font-mono-label inline-block border px-2 py-0.5 text-xs font-bold uppercase ${
                      getStatusMeta(lead.status).badgeClass
                    }`}
                  >
                    Current: {getStatusMeta(lead.status).label}
                  </span>

                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <span className="font-mono-label text-xs font-bold text-[#FF3B1D]">
                        Delete permanently?
                      </span>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleDelete}
                        className="font-mono-label border-2 border-[#0B0B0D] bg-[#B91C1C] px-3 py-1.5 text-xs font-extrabold uppercase text-[#FFFFFF]"
                      >
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="font-mono-label border-2 border-current px-3 py-1.5 text-xs font-bold uppercase"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="font-mono-label inline-flex items-center gap-1.5 border-2 border-[#B91C1C] px-3 py-1.5 text-xs font-bold uppercase text-[#B91C1C] hover:bg-[#B91C1C] hover:text-[#FFFFFF]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete Lead</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
