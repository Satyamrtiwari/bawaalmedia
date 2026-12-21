"use client";

import { useRef, useState, type FormEvent } from "react";
import { KeyRound, Loader2, X } from "lucide-react";
import type { VisualMode } from "@/data/site-content";
import {
  useAnimatedModal,
  useDialogAccessibility,
} from "@/hooks/useDialogAccessibility";

interface ChangePasswordModalProps {
  open: boolean;
  mode: VisualMode;
  onClose: () => void;
}

export function ChangePasswordModal({
  open,
  mode,
  onClose,
}: ChangePasswordModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isBawaal = mode === "bawaal";

  const { rendered, visible } = useAnimatedModal(open, 160);
  useDialogAccessibility(open, onClose, modalRef, closeBtnRef);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!rendered) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    setErrorMsg("");

    if (newPassword.length < 10) {
      setErrorMsg("New password must be at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("New passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        message?: string;
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        setErrorMsg(data?.error?.message || "Could not update password.");
        return;
      }
      setMessage(data?.message || "Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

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
        aria-labelledby="change-password-title"
        onClick={(e) => e.stopPropagation()}
        className={`modal-panel poster-shadow w-full max-w-md overflow-hidden border-2 ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        } ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#141418] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
        }`}
      >
        <div
          className={`flex items-center justify-between border-b-2 px-5 py-4 ${
            isBawaal
              ? "border-[#FF3B1D]/40 bg-[#0B0B0D]"
              : "border-[#0B0B0D] bg-[#FFD100]"
          }`}
        >
          <h2
            id="change-password-title"
            className="font-display inline-flex items-center gap-2 text-2xl uppercase tracking-wide"
          >
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            <span>Change Password</span>
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close password modal"
            className="inline-flex h-9 w-9 items-center justify-center border-2 border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D]"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="font-mono-label mb-1 block text-xs font-bold uppercase">
              Current Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0B0B0D]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-xs font-bold uppercase">
              New Password (min 10 chars)
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0B0B0D]"
            />
          </div>
          <div>
            <label className="font-mono-label mb-1 block text-xs font-bold uppercase">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0B0B0D]"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-bold text-[#FF3B1D]">
              {errorMsg}
            </p>
          )}
          {message && (
            <p role="status" className="text-xs font-bold text-[#16A34A]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="font-mono-label poster-shadow-sm inline-flex w-full items-center justify-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D] disabled:opacity-70"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Update Password</span>
          </button>
        </form>
      </div>
    </div>
  );
}
