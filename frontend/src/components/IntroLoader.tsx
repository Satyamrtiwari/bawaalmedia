"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/data/site-content";

export function IntroLoader() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!SITE_CONFIG.features.enableIntroLoader) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("bawaal-intro-seen") === "1") return;

    setVisible(true);

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1150);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("bawaal-intro-seen", "1");
    }, 1550);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  const handleSkip = () => {
    sessionStorage.setItem("bawaal-intro-seen", "1");
    setExiting(true);
    window.setTimeout(() => setVisible(false), 250);
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading Bawaal Media"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B0D] px-6 text-[#F4F1EA] transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="font-mono-label inline-flex items-center gap-2 border border-[#FF3B1D] bg-[#FF3B1D] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0D]">
          LOADING MADNESS
        </span>
        <p className="font-display text-5xl uppercase tracking-wide text-[#FFD100] sm:text-7xl">
          {SITE_CONFIG.brandName}
        </p>
        <p className="font-mono-label text-xs uppercase tracking-[0.25em] text-[#F4F1EA]/80 sm:text-sm">
          {SITE_CONFIG.tagline}
        </p>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="font-mono-label mt-10 border border-[#F4F1EA]/40 px-4 py-1.5 text-xs uppercase tracking-widest text-[#F4F1EA] transition-colors hover:border-[#FFD100] hover:text-[#FFD100] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD100]"
      >
        Skip →
      </button>
    </div>
  );
}
