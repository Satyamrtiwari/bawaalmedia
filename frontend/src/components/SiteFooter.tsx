"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Mail, Sparkles } from "lucide-react";
import { FOOTER_CONTENT, type VisualMode } from "@/data/site-content";

interface SiteFooterProps {
  mode: VisualMode;
}

export function SiteFooter({ mode }: SiteFooterProps) {
  const easterRef = useRef<HTMLDivElement>(null);
  const [burstVisible, setBurstVisible] = useState(false);
  const isBawaal = mode === "bawaal";

  useEffect(() => {
    const el = easterRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBurstVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBurstVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <footer
      aria-label="Footer"
      className={`relative w-full max-w-full overflow-x-clip border-t-2 bg-[#0B0B0D] text-[#F4F1EA] ${
        isBawaal ? "border-[#FF3B1D]" : "border-[#0B0B0D]"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#F4F1EA]/15 pb-10 lg:grid-cols-12 lg:items-end">
          {/* Brand & Pillars */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2.5">
              <span
                className="inline-block h-3.5 w-3.5 rotate-12 border-2 border-[#F4F1EA] bg-[#FF3B1D]"
                aria-hidden="true"
              />
              <p className="font-display text-4xl uppercase tracking-wide text-[#FFD100] sm:text-5xl">
                {FOOTER_CONTENT.brandName}
              </p>
            </div>

            <p className="mt-3 text-lg font-bold text-[#F4F1EA] sm:text-xl">
              {FOOTER_CONTENT.tagline}
            </p>
            <p className="font-mono-label mt-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C9C5BC]">
              {FOOTER_CONTENT.pillars}
            </p>
          </div>

          {/* Social Links (Marked Placeholders + Active Email) */}
          <div className="lg:col-span-5">
            <p className="font-mono-label mb-3 text-xs font-bold uppercase tracking-widest text-[#C9C5BC]">
              Connect
            </p>
            <ul className="flex flex-wrap gap-2.5">
              {FOOTER_CONTENT.socials.map((item) =>
                item.href ? (
                  <li key={item.label} className="basis-full sm:basis-auto">
                    <a
                      href={item.href}
                      data-cursor="interactive"
                      className="font-mono-label inline-flex items-center gap-1.5 border-2 border-[#FFD100] bg-[#FFD100] px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD100]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ) : (
                  <li key={item.label}>
                    <span
                      aria-label={`${item.label} (${item.placeholderNote})`}
                      className="font-mono-label inline-flex items-center gap-2 border-2 border-dashed border-[#F4F1EA]/35 bg-[#141418] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#E5E1D8]"
                    >
                      <span>{item.label}</span>
                      <span className="border border-[#FF2A85] bg-[#FF2A85] px-1.5 py-0.5 text-xs font-black text-[#0B0B0D]">
                        {item.placeholderNote}
                      </span>
                    </span>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        {/* Footer Easter Egg + Stamp Burst */}
        <div
          ref={easterRef}
          className="relative mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
          <p className="font-display text-2xl uppercase tracking-wide text-[#F4F1EA] sm:text-3xl">
            {FOOTER_CONTENT.easterEggText}
          </p>

          {/* Stamp / Sticker Burst */}
          <div
            className={`relative inline-flex shrink-0 items-center gap-2 transition-all duration-500 ${
              burstVisible
                ? "scale-100 rotate-[-3deg] opacity-100"
                : "scale-75 rotate-6 opacity-0"
            }`}
          >
            {/* Burst particles (SVG) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 48"
              className="pointer-events-none absolute -inset-x-4 -inset-y-2 h-14 w-[calc(100%+2rem)]"
            >
              <circle cx="8" cy="10" r="3" fill="#FFD100" />
              <circle cx="112" cy="8" r="3" fill="#FF2A85" />
              <rect x="4" y="34" width="6" height="6" fill="#0057FF" transform="rotate(20 7 37)" />
              <rect x="108" y="32" width="6" height="6" fill="#FF3B1D" transform="rotate(-15 111 35)" />
            </svg>

            <span className="font-mono-label relative z-10 inline-flex items-center gap-1.5 border-2 border-[#FFD100] bg-[#FF3B1D] px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-[#0B0B0D] shadow-[3px_3px_0px_0px_#FFD100]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{FOOTER_CONTENT.stampLabel}</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
