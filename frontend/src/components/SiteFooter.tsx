"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Mail } from "lucide-react";
import { FOOTER_CONTENT, type VisualMode } from "@/data/site-content";

interface SiteFooterProps {
  mode: VisualMode;
}

function getSocialVisual(label: string): {
  bgClass: string;
  baseRotate: string;
  icon: React.ReactNode;
} {
  const key = label.trim().toLowerCase();

  if (key.includes("instagram")) {
    return {
      bgClass:
        "bg-[linear-gradient(135deg,#F58529_0%,#DD2A7B_52%,#8134AF_82%,#515BD4_100%)] text-white",
      baseRotate: "-rotate-6",
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      ),
    };
  }

  if (key.includes("linkedin")) {
    return {
      bgClass: "bg-[#0A66C2] text-white",
      baseRotate: "rotate-6",
      icon: (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.08 8.22C14.13 8.22 13.18 9.29 12.69 10.07V8.5H9.32C9.37 9.57 9.32 19.5 9.32 19.5H12.69V13.36C12.69 13.02 12.72 12.68 12.82 12.44C13.09 11.77 13.71 11.08 14.76 11.08C16.12 11.08 16.71 12.11 16.71 13.62V19.5H20.08L20.44 13.02Z" />
        </svg>
      ),
    };
  }

  if (key.includes("youtube")) {
    return {
      bgClass: "bg-[#FF0000] text-white",
      baseRotate: "-rotate-3",
      icon: (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />
        </svg>
      ),
    };
  }

  return {
    bgClass: "bg-[#FFD100] text-[#0B0B0D]",
    baseRotate: "rotate-3",
    icon: <Mail className="h-6 w-6 stroke-[2.2]" aria-hidden="true" />,
  };
}

export function SiteFooter({ mode }: SiteFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const easterRef = useRef<HTMLDivElement>(null);
  const stampBtnRef = useRef<HTMLButtonElement>(null);
  const footerBawaalRef = useRef<HTMLSpanElement>(null);
  const [burstVisible, setBurstVisible] = useState(false);
  const [hintText, setHintText] = useState("");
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
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.utils.toArray<HTMLElement>("[data-footer-float]").forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: idx % 2 === 0 ? 6 : -6, rotate: idx % 2 === 0 ? -7 : 7 },
          {
            y: idx % 2 === 0 ? -7 : 7,
            rotate: idx % 2 === 0 ? 7 : -7,
            duration: 1.55 + idx * 0.15,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      });

      if (footerBawaalRef.current) {
        gsap.fromTo(
          footerBawaalRef.current,
          { rotate: -2 },
          {
            rotate: 2,
            y: -2,
            duration: 1.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handlePendingClick = (label: string, el: HTMLButtonElement) => {
    setHintText(`${label} link coming soon!`);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        el,
        { scale: 0.85, rotate: -14 },
        { scale: 1, rotate: 0, duration: 0.45, ease: "elastic.out(1, 0.4)" }
      );
    }
    window.setTimeout(() => {
      setHintText((prev) => (prev === `${label} link coming soon!` ? "" : prev));
    }, 2200);
  };

  const handleStampClick = () => {
    if (
      !stampBtnRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    gsap.fromTo(
      stampBtnRef.current,
      { rotate: 0, scale: 0.88 },
      { rotate: 360, scale: 1, duration: 0.7, ease: "back.out(1.7)" }
    );
  };

  return (
    <footer
      ref={footerRef}
      aria-label="Footer"
      className={`relative w-full max-w-full overflow-x-clip border-t-2 bg-[#0B0B0D] text-[#F4F1EA] ${
        isBawaal ? "border-[#FF3B1D]" : "border-[#0B0B0D]"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#F4F1EA]/15 pb-10 lg:grid-cols-12 lg:items-end">
          {/* Brand & Pillars */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2.5">
              <p className="font-display flex flex-wrap items-center gap-2 text-4xl uppercase tracking-wide text-[#FFD100] sm:text-5xl">
                <span
                  ref={footerBawaalRef}
                  className="inline-block -rotate-1 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-3 py-0.5 text-[#0B0B0D] shadow-[4px_4px_0px_0px_#FFD100]"
                >
                  BAWAAL
                </span>
                <span>MEDIA.</span>
              </p>
            </div>

            <p className="mt-3 text-lg font-bold text-[#F4F1EA] sm:text-xl">
              {FOOTER_CONTENT.tagline}
            </p>
            <p className="font-mono-label mt-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C9C5BC]">
              {FOOTER_CONTENT.pillars}
            </p>
          </div>

          {/* Interactive Social Icon Buttons */}
          <div className="lg:col-span-5 lg:text-right">
            <p className="font-mono-label mb-3 text-xs font-bold uppercase tracking-widest text-[#C9C5BC]">
              Connect
            </p>
            <ul className="flex flex-wrap items-center gap-3.5 lg:justify-end">
              {FOOTER_CONTENT.socials.map((item) => {
                const visual = getSocialVisual(item.label);
                const isExternal = Boolean(item.href && item.href.startsWith("http"));
                const sharedClass = `flex h-13 w-13 cursor-pointer items-center justify-center rounded-2xl border-2 border-[#F4F1EA] shadow-[3px_3px_0px_0px_#F4F1EA] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-115 hover:rotate-12 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD100] ${visual.baseRotate} ${visual.bgClass}`;

                return (
                  <li key={item.label} data-footer-float>
                    {item.href ? (
                      <a
                        href={item.href}
                        aria-label={item.label}
                        title={item.label}
                        data-cursor="interactive"
                        {...(isExternal
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className={sharedClass}
                      >
                        {visual.icon}
                      </a>
                    ) : (
                      <button
                        type="button"
                        aria-label={`${item.label} (${item.placeholderNote || "coming soon"})`}
                        title={`${item.label} — link pending`}
                        data-cursor="interactive"
                        onClick={(e) => handlePendingClick(item.label, e.currentTarget)}
                        className={sharedClass}
                      >
                        {visual.icon}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {hintText && (
              <p className="font-mono-label mt-2.5 text-xs font-bold text-[#FFD100]" role="status">
                {hintText}
              </p>
            )}
          </div>
        </div>

        {/* Footer Easter Egg + Circular 100% Bawaal Stamp */}
        <div
          ref={easterRef}
          className="relative mt-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"
        >
          <p className="font-display text-2xl uppercase tracking-wide text-[#F4F1EA] sm:text-3xl">
            {FOOTER_CONTENT.easterEggText}
          </p>

          <div
            data-footer-float
            className={`relative shrink-0 transition-all duration-500 ${
              burstVisible ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          >
            <button
              ref={stampBtnRef}
              type="button"
              onClick={handleStampClick}
              aria-label="100% Bawaal stamp"
              title="Click me!"
              data-cursor="interactive"
              className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-[3px] border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D] shadow-[4px_4px_0px_0px_#FF3B1D] transition-transform duration-200 hover:-translate-y-1 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD100]"
            >
              <span className="text-sm font-black leading-none" aria-hidden="true">
                ★
              </span>
              <span className="font-display mt-0.5 text-xl uppercase leading-none tracking-wide">
                100%
              </span>
              <span className="font-mono-label text-[10px] font-black uppercase tracking-[0.14em]">
                BAWAAL
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
