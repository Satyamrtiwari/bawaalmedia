"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Loader2, Lock, Zap } from "lucide-react";
import { SITE_CONFIG, type VisualMode } from "@/data/site-content";
import { sanitizeNextPath } from "@/lib/admin-types";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const [mode, setMode] = useState<VisualMode>("marigold");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [wakingUp, setWakingUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isBawaal = mode === "bawaal";

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/auth/me", { credentials: "same-origin" })
      .then((res) => {
        if (!cancelled && res.ok) {
          router.replace(nextPath);
        }
      })
      .catch(() => {
        // stay on login page
      });
    return () => {
      cancelled = true;
    };
  }, [nextPath, router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setWakingUp(false);
    setSubmitting(true);

    const wakeTimer = window.setTimeout(() => {
      setWakingUp(true);
    }, 5000);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok) {
        let message = "Invalid email or password.";
        try {
          const data = (await res.json()) as {
            error?: { message?: string };
          };
          if (typeof data.error?.message === "string" && data.error.message) {
            message = data.error.message;
          }
        } catch {
          // keep generic error
        }
        setErrorMsg(message);
        return;
      }

      router.replace(nextPath);
    } catch {
      setErrorMsg("Couldn't reach the server right now. Please try again.");
    } finally {
      window.clearTimeout(wakeTimer);
      setSubmitting(false);
      setWakingUp(false);
    }
  };

  return (
    <main
      className={`min-h-screen w-full transition-colors duration-300 ${
        isBawaal ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#FFD100] text-[#0B0B0D]"
      }`}
    >
      <div className="halftone-dots pointer-events-none fixed inset-0 opacity-40" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-display text-2xl tracking-wide">
            {SITE_CONFIG.brandName}
          </span>
          <button
            type="button"
            onClick={() =>
              setMode((prev) => (prev === "marigold" ? "bawaal" : "marigold"))
            }
            aria-pressed={isBawaal}
            className={`font-mono-label poster-shadow-sm inline-flex items-center gap-1.5 border-2 px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider ${
              isBawaal
                ? "border-[#FFD100] bg-[#FF3B1D] text-[#0B0B0D]"
                : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
            }`}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBawaal ? "Bawaal" : "Marigold"}</span>
          </button>
        </div>

        <section
          className={`poster-shadow border-2 p-6 sm:p-8 ${
            isBawaal
              ? "border-[#F4F1EA] bg-[#141418] text-[#F4F1EA]"
              : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
          }`}
        >
          <span className="font-mono-label inline-flex items-center gap-1.5 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD100]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            ADMIN ACCESS
          </span>

          <h1 className="font-display mt-3 text-4xl uppercase leading-none tracking-wide">
            SIGN IN.
          </h1>
          <p
            className={`mt-2 text-sm font-medium ${
              isBawaal ? "text-[#C9C5BC]" : "text-[#27272A]"
            }`}
          >
            Private dashboard for Bawaal Media leads.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@bawaalmedia.com"
                className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
              />
            </div>

            {wakingUp && (
              <div
                role="status"
                className={`border-2 border-[#FFD100] p-3 text-xs font-bold ${
                  isBawaal
                    ? "bg-[#FFD100]/15 text-[#FFD100]"
                    : "bg-[#FFD100] text-[#0B0B0D]"
                }`}
              >
                Waking up the server, this can take up to a minute.
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className={`flex items-start gap-2 border-2 border-[#FF3B1D] p-3 text-xs font-bold ${
                  isBawaal
                    ? "bg-[#FF3B1D]/20 text-[#F4F1EA]"
                    : "bg-[#FF3B1D]/15 text-[#0B0B0D]"
                }`}
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B1D]"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="font-mono-label poster-shadow-sm inline-flex w-full items-center justify-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-75"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{submitting ? "SIGNING IN..." : "SIGN IN →"}</span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}
