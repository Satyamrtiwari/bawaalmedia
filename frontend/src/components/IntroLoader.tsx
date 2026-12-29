"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/data/site-content";

/**
 * Small, non-blocking branded loader pill shown ONLY while the document
 * is still finishing its initial load. Never blocks the hero or adds fake delays.
 */
export function IntroLoader() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!SITE_CONFIG.features.enableIntroLoader) return;
    if (document.readyState === "complete") return;

    setLoading(true);

    const handleLoaded = () => {
      setLoading(false);
    };

    window.addEventListener("load", handleLoaded, { once: true });
    return () => {
      window.removeEventListener("load", handleLoaded);
    };
  }, []);

  if (!loading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Bawaal Media"
      className="pointer-events-none fixed bottom-4 right-4 z-50 inline-flex items-center gap-2.5 border-2 border-[#0B0B0D] bg-[#FFD100] px-3.5 py-2 text-[#0B0B0D] shadow-[3px_3px_0px_0px_#0B0B0D] motion-reduce:animate-none"
    >
      <span
        aria-hidden="true"
        className="h-3.5 w-3.5 rounded-full border-2 border-[#0B0B0D] border-t-[#FF3B1D] motion-safe:animate-spin"
      />
      <span className="font-mono-label text-xs font-black uppercase tracking-[0.12em]">
        {SITE_CONFIG.brandName}
      </span>
    </div>
  );
}
