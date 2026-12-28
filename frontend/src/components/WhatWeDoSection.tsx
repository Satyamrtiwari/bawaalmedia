"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import {
  WHAT_WE_DO_CONTENT,
  type ServiceItem,
  type VisualMode,
} from "@/data/site-content";
import { BlurRevealText } from "./BlurRevealText";
import { MagneticButton } from "./MagneticButton";

interface WhatWeDoSectionProps {
  mode: VisualMode;
  onExploreCta?: () => void;
}

/**
 * Swap or add any service artwork path here in one line.
 * Services without a raster path automatically render their matching pop-art SVG panel.
 */
const SERVICE_IMAGES: Partial<Record<ServiceItem["id"], string>> = {
  "strategy-planning": "/images/services/strategy-planning.jpg",
  "social-media-management": "/images/services/social-media-management.jpg",
  "content-creation": "/images/services/content-creation.jpg",
  "design-branding": "/images/services/design-branding.jpg",
  "video-production": "/images/services/video-production.jpg",
  "website-design-development": "/images/services/website-design-development.jpg",
  "performance-marketing": "/images/services/performance-marketing.jpg",
  "digital-growth-analytics": "/images/services/digital-growth-analytics.jpg",
};

const DECK_TILTS = [0, -2.2, 2.4, -2.8, 2.0, -2.5, 2.6, -1.8] as const;
const CHIP_DOTS = ["#FF3B1D", "#FF2A85", "#0057FF", "#FFD100"] as const;

function getAccentBadgeClass(accent: ServiceItem["accent"]): string {
  switch (accent) {
    case "vermilion":
      return "bg-[#FF3B1D] text-[#0B0B0D]";
    case "pink":
      return "bg-[#FF2A85] text-[#0B0B0D]";
    case "blue":
      return "bg-[#0057FF] text-[#F4F1EA]";
  }
}

function getAccentShadowColor(accent: ServiceItem["accent"], index: number): string {
  if (index === 2) return "#FFD100";
  switch (accent) {
    case "vermilion":
      return "#FF3B1D";
    case "pink":
      return "#FF2A85";
    case "blue":
      return "#0057FF";
  }
}

function PopArtFallbackArtwork({ id }: { id: ServiceItem["id"] }) {
  if (id === "strategy-planning") {
    return (
      <svg
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="640" height="420" fill="#FFD100" />
        <polygon points="360,0 640,0 640,420 220,420" fill="#0057FF" />
        <circle cx="470" cy="210" r="96" fill="#F4F1EA" stroke="#0B0B0D" strokeWidth="6" />
        <circle cx="470" cy="210" r="62" fill="#FF3B1D" stroke="#0B0B0D" strokeWidth="5" />
        <circle cx="470" cy="210" r="28" fill="#FFD100" stroke="#0B0B0D" strokeWidth="5" />
        <line x1="566" y1="112" x2="478" y2="202" stroke="#0B0B0D" strokeWidth="7" strokeLinecap="round" />
        <polygon points="566,112 544,106 560,130" fill="#FFD100" stroke="#0B0B0D" strokeWidth="4" />
        <path
          d="M 70 320 C 140 190, 220 290, 310 175 C 350 128, 385 135, 420 160"
          fill="none"
          stroke="#0B0B0D"
          strokeWidth="6"
          strokeDasharray="12 10"
          strokeLinecap="round"
        />
        <g transform="translate(150,180) rotate(-8)">
          <circle cx="0" cy="-34" r="26" fill="#FF2A85" stroke="#0B0B0D" strokeWidth="5" />
          <path d="M-28 54 L-16 -10 L16 -10 L28 54 Z" fill="#F4F1EA" stroke="#0B0B0D" strokeWidth="5" strokeLinejoin="round" />
          <rect x="-36" y="54" width="72" height="16" rx="5" fill="#0B0B0D" />
        </g>
        <path d="M270 84 L280 110 L306 120 L280 130 L270 156 L260 130 L234 120 L260 110 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="4" />
      </svg>
    );
  }

  if (id === "social-media-management") {
    return (
      <svg
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="640" height="420" fill="#0057FF" />
        <polygon points="340,0 640,0 640,420 200,420" fill="#FF2A85" />
        <g transform="translate(320,210) rotate(-6)">
          <rect x="-74" y="-128" width="148" height="256" rx="24" fill="#F4F1EA" stroke="#0B0B0D" strokeWidth="6" />
          <rect x="-58" y="-102" width="116" height="186" rx="12" fill="#FFD100" stroke="#0B0B0D" strokeWidth="4" />
          <rect x="-28" y="-116" width="56" height="8" rx="4" fill="#0B0B0D" />
          <polygon points="-16,-34 -16,22 32,-6" fill="#FF3B1D" stroke="#0B0B0D" strokeWidth="4" strokeLinejoin="round" />
          <rect x="-40" y="48" width="80" height="11" rx="5" fill="#0B0B0D" />
          <rect x="-40" y="66" width="54" height="9" rx="4" fill="#0B0B0D" opacity="0.55" />
        </g>
        <g transform="translate(160,140) rotate(-10)">
          <rect x="-50" y="-36" width="100" height="72" rx="18" fill="#FF3B1D" stroke="#0B0B0D" strokeWidth="5" />
          <path d="M0 18 C-22 2, -26 -14, -12 -22 C-4 -26, 0 -14, 0 -14 C0 -14, 4 -26, 12 -22 C26 -14, 22 2, 0 18 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="3.5" />
        </g>
        <g transform="translate(485,135) rotate(8)">
          <rect x="-54" y="-34" width="108" height="68" rx="18" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="5" />
          <circle cx="-22" cy="0" r="8" fill="#0B0B0D" />
          <circle cx="0" cy="0" r="8" fill="#0B0B0D" />
          <circle cx="22" cy="0" r="8" fill="#0B0B0D" />
        </g>
        <path d="M480 270 L490 296 L516 306 L490 316 L480 342 L470 316 L444 306 L470 296 Z" fill="#FFD100" stroke="#0B0B0D" strokeWidth="4" />
        <path d="M160 285 L168 304 L187 312 L168 320 L160 339 L152 320 L133 312 L152 304 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="4" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 420"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <rect width="640" height="420" fill="#0057FF" />
      <polygon points="360,0 640,0 640,420 190,420" fill="#FFD100" />
      <g transform="translate(270,225) rotate(-7)">
        <rect x="-108" y="-46" width="216" height="134" rx="14" fill="#141418" stroke="#0B0B0D" strokeWidth="6" />
        <g transform="translate(-108,-46) rotate(-14)">
          <rect x="0" y="-40" width="216" height="40" rx="6" fill="#F4F1EA" stroke="#0B0B0D" strokeWidth="6" />
          <polygon points="22,-40 52,-40 34,0 4,0" fill="#0B0B0D" />
          <polygon points="80,-40 110,-40 92,0 62,0" fill="#0B0B0D" />
          <polygon points="138,-40 168,-40 150,0 120,0" fill="#0B0B0D" />
        </g>
        <polygon points="-26,-10 -26,56 38,23" fill="#FF3B1D" stroke="#F4F1EA" strokeWidth="4" strokeLinejoin="round" />
      </g>
      <g transform="translate(485,210) rotate(12)">
        <rect x="-60" y="-122" width="120" height="244" rx="10" fill="#0B0B0D" />
        <rect x="-40" y="-96" width="80" height="54" rx="4" fill="#FF2A85" />
        <rect x="-40" y="-26" width="80" height="54" rx="4" fill="#F4F1EA" />
        <rect x="-40" y="44" width="80" height="54" rx="4" fill="#FF3B1D" />
      </g>
      <path d="M130 92 L140 118 L166 128 L140 138 L130 164 L120 138 L94 128 L120 118 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="4" />
    </svg>
  );
}

function SplitCardContent({
  service,
  index,
  isBawaal,
  onClick,
  tall = false,
}: {
  service: ServiceItem;
  index: number;
  isBawaal: boolean;
  onClick?: () => void;
  tall?: boolean;
}) {
  const imageSrc = SERVICE_IMAGES[service.id];
  const shadowColor = getAccentShadowColor(service.accent, index);

  return (
    <article
      onClick={onClick}
      className={`group relative grid h-full w-full grid-cols-1 grid-rows-[160px_1fr] overflow-hidden rounded-2xl border-[3px] transition-transform active:scale-[0.99] sm:grid-rows-[190px_1fr] md:grid-cols-12 md:grid-rows-1 md:rounded-3xl ${
        tall ? "h-full" : ""
      } ${
        isBawaal
          ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
          : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
      } ${onClick ? "cursor-pointer" : ""}`}
      style={{
        boxShadow: `6px 6px 0px 0px ${shadowColor}`,
      }}
    >
      {/* Left Content Panel (Bottom on mobile, Left on desktop) */}
      <div
        className={`order-2 flex min-h-0 flex-col justify-start gap-2.5 p-3.5 sm:p-5 md:order-1 md:col-span-7 md:justify-between md:gap-0 md:border-r-[3px] lg:p-8 ${
          isBawaal ? "border-[#F4F1EA]/25" : "border-[#0B0B0D]"
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <span
              className={`font-mono-label inline-flex items-center rounded-full border-2 border-[#0B0B0D] px-2.5 py-0.5 text-[10px] font-black tracking-widest md:px-3 md:text-xs ${getAccentBadgeClass(
                service.accent
              )}`}
            >
              {service.number}
            </span>

            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:rotate-12 group-active:scale-95 md:h-9 md:w-9 lg:h-10 lg:w-10 ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#141418] text-[#FFD100] group-hover:bg-[#FFD100] group-hover:text-[#0B0B0D]"
                  : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D] group-hover:bg-[#FFD100]"
              }`}
            >
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5] md:h-4 md:w-4 lg:h-5 lg:w-5" />
            </span>
          </div>

          <h3 className="font-display mt-1.5 text-[1.45rem] uppercase leading-[0.94] tracking-tight sm:mt-2 sm:text-3xl md:mt-3 md:text-4xl lg:mt-4 lg:text-[clamp(2.25rem,3.6vw,3.35rem)]">
            {service.title}
          </h3>

          <p
            className={`mt-1 max-w-xl text-xs font-medium leading-snug sm:mt-1.5 sm:text-sm md:mt-2 md:text-base lg:mt-2.5 lg:text-lg ${
              isBawaal ? "text-[#C9C5BC]" : "text-[#27272A]"
            }`}
          >
            {service.hook}
          </p>
        </div>

        <div className="mt-2 border-t-2 border-current/10 pt-2 md:mt-4 md:pt-3 lg:mt-5 lg:pt-4">
          <p
            className={`font-mono-label mb-1.5 text-[9.5px] font-bold uppercase tracking-widest md:mb-2 md:text-[11px] ${
              isBawaal ? "text-[#C9C5BC]" : "text-[#52525B]"
            }`}
          >
            Includes
          </p>
          <ul aria-label={`${service.title} includes`} className="flex flex-wrap gap-1 sm:gap-1.5 md:gap-2">
            {service.includes.map((item, chipIdx) => (
              <li key={item}>
                <span
                  className={`font-mono-label poster-shadow-sm inline-flex cursor-default items-center gap-1 rounded-full border-[1.5px] px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:-rotate-2 active:scale-95 active:bg-[#FFD100] active:text-[#0B0B0D] sm:border-2 sm:px-2.5 sm:text-[10px] md:gap-1.5 md:px-3 md:py-1 md:text-xs md:tracking-wider ${
                    isBawaal
                      ? "border-[#F4F1EA] bg-[#141418] text-[#F4F1EA] hover:bg-[#FFD100] hover:text-[#0B0B0D]"
                      : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D] hover:bg-[#FFD100]"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full border border-[#0B0B0D]/40 md:h-2 md:w-2"
                    style={{
                      backgroundColor: CHIP_DOTS[chipIdx % CHIP_DOTS.length],
                    }}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right Photo Panel (Top on mobile, Right on desktop) */}
      <div className="relative order-1 min-h-0 overflow-hidden border-b-[3px] border-[#0B0B0D] md:order-2 md:col-span-5 md:min-h-full md:border-b-0">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={`${service.title} illustration`}
            fill
            unoptimized
            quality={100}
            priority={index === 0}
            sizes="(max-width: 768px) 100vw, 55vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105">
            <PopArtFallbackArtwork id={service.id} />
          </div>
        )}
      </div>
    </article>
  );
}

export function WhatWeDoSection({ mode, onExploreCta }: WhatWeDoSectionProps) {
  const deckWrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isBawaal = mode === "bawaal";
  const services = WHAT_WE_DO_CONTENT.services;
  const total = services.length;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const wrapper = deckWrapperRef.current;
    if (!wrapper) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-deck-card]", wrapper);
      if (cards.length < 2) return;

      const isMobile = () => window.innerWidth < 768;

      // Apply clean fanned stack transforms for continuous active position `pos` (0..total-1)
      const renderDeck = (pos: number) => {
        const currentIdx = Math.min(total - 1, Math.max(0, Math.round(pos)));
        setActiveIndex((prev) => (prev === currentIdx ? prev : currentIdx));
        const tiltFactor = isMobile() ? 0.42 : 0.65;

        cards.forEach((card, i) => {
          const offset = i - pos;
          if (offset < -0.02) {
            // Card scrolled past -> falls cleanly down with 100% solid crispness (no blur/fade ghosting)
            const dropProgress = Math.min(1, Math.abs(offset));
            gsap.set(card, {
              yPercent: dropProgress * 125,
              xPercent: dropProgress * (i % 2 === 0 ? -3 : 3),
              rotate: dropProgress * (i % 2 === 0 ? -7 : 7) * (isMobile() ? 0.7 : 1),
              scale: 1 - dropProgress * 0.03,
              opacity: dropProgress >= 0.99 ? 0 : 1,
              zIndex: total + 10 - i,
              pointerEvents: "none",
            });
          } else {
            // Active card sits straight & crisp; max 3 upcoming cards peek solidly behind it
            const depth = Math.min(offset, 3);
            const tiltBase = DECK_TILTS[i % DECK_TILTS.length] ?? 0;
            const visibleWeight = Math.min(1, depth);
            gsap.set(card, {
              yPercent: -depth * (isMobile() ? 1.8 : 2.2),
              xPercent: 0,
              rotate: tiltBase * visibleWeight * tiltFactor,
              scale: 1 - depth * (isMobile() ? 0.028 : 0.03),
              opacity: offset > 3.2 ? 0 : 1,
              zIndex: total - i,
              pointerEvents: offset < 0.35 ? "auto" : "none",
            });
          }
        });
      };

      // Initialize stacked deck immediately at card 01
      renderDeck(0);

      if (reduced) return;

      const st = ScrollTrigger.create({
        trigger: wrapper,
        start: "top top",
        end: () =>
          `+=${(total - 1) * (isMobile() ? Math.max(260, window.innerHeight * 0.42) : Math.max(460, window.innerHeight * 0.62))}`,
        pin: true,
        scrub: isMobile() ? true : 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          renderDeck(self.progress * (total - 1));
        },
      });

      triggerRef.current = st;
    }, wrapper);

    return () => {
      ctx.revert();
      triggerRef.current = null;
    };
  }, [mode, total]);

  const jumpToCard = useCallback(
    (index: number) => {
      const st = triggerRef.current;
      if (!st) {
        setActiveIndex(index);
        return;
      }
      const fraction = index / Math.max(1, total - 1);
      const targetY = st.start + fraction * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    },
    [total]
  );

  return (
    <section
      id="what-we-do"
      aria-labelledby="what-we-do-heading"
      className={`relative w-full max-w-full overflow-x-clip transition-colors duration-300 ${
        isBawaal ? "bg-[#141418] text-[#F4F1EA]" : "bg-[#EFEAF4] text-[#0B0B0D]"
      }`}
    >
      {/* Soft Deep Lavender Section-Break Header Band */}
      <div
        className={`border-y-2 py-12 transition-colors duration-300 sm:py-16 ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#DDD4EC] text-[#0B0B0D]"
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="font-mono-label inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFD100]">
              <span className="h-2 w-2 rounded-full bg-[#FF2A85]" aria-hidden="true" />
              {WHAT_WE_DO_CONTENT.sectionTag}
            </span>
            <h2
              id="what-we-do-heading"
              className="font-display mt-4 text-4xl uppercase leading-[0.94] tracking-tight sm:text-5xl lg:text-6xl"
            >
              <BlurRevealText text={WHAT_WE_DO_CONTENT.heading} staggerMs={50} />
            </h2>
          </div>

          <div className="lg:col-span-5">
            <div
              className={`poster-shadow-sm border-2 p-4 sm:p-5 ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                  : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
              }`}
            >
              <p className="text-base font-semibold leading-relaxed">
                <BlurRevealText
                  text={WHAT_WE_DO_CONTENT.intro}
                  staggerMs={20}
                  delayMs={120}
                  blurPx={7}
                  durationMs={480}
                />
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Responsive Pinned Deck Stage (Mobile + Tablet + Desktop) */}
      <div
        ref={deckWrapperRef}
        className={`relative flex h-[100dvh] min-h-[100svh] flex-col justify-between overflow-hidden pb-3 pt-[64px] transition-colors duration-300 md:pb-6 md:pt-[72px] ${
          isBawaal ? "bg-[#141418] text-[#F4F1EA]" : "bg-[#EFEAF4] text-[#0B0B0D]"
        }`}
      >
        <div
          className="halftone-dots pointer-events-none absolute inset-0 opacity-35"
          aria-hidden="true"
        />

        {/* Always-Visible Deck Index & Jump Pills (all 8 fit cleanly on one row on mobile) */}
        <div className="relative z-30 mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-1.5 px-3 pb-1 pt-2 sm:gap-2 sm:px-6 md:pb-2 lg:px-8">
          <div className="flex min-w-0 flex-nowrap items-center gap-1 sm:flex-wrap sm:gap-1.5 lg:gap-2">
            <span className="font-mono-label mr-1 hidden shrink-0 text-xs font-extrabold uppercase tracking-[0.16em] sm:inline">
              03 // DECK
            </span>
            {services.map((s, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToCard(idx)}
                  aria-label={`Jump to service ${s.number}: ${s.title}`}
                  className={`font-mono-label shrink-0 cursor-pointer rounded-full border-2 px-1.5 py-0.5 text-[9px] font-extrabold transition-all sm:px-3 sm:text-xs ${
                    isActive
                      ? "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D] shadow-[2px_2px_0px_0px_#0B0B0D]"
                      : isBawaal
                        ? "border-[#F4F1EA]/30 bg-[#1C1C21] text-[#E5E1D8] hover:border-[#FFD100]"
                        : "border-[#0B0B0D]/40 bg-[#FFFFFF] text-[#0B0B0D] hover:border-[#0B0B0D]"
                  }`}
                >
                  {s.number}
                </button>
              );
            })}
          </div>

          <span className="font-mono-label shrink-0 rounded-full border-2 border-[#0B0B0D] bg-[#FFD100] px-2 py-0.5 text-[9px] font-black tracking-widest text-[#0B0B0D] sm:px-3 sm:text-xs">
            {String(activeIndex + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
          </span>
        </div>

        {/* Fanned Stacked Deck (auto-scales smoothly across mobile, tablet & desktop) */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-6xl items-center justify-center px-3 py-1 sm:px-6 md:py-2 lg:px-8">
          <div className="relative h-[clamp(395px,63dvh,470px)] w-full md:h-[clamp(300px,58svh,420px)]">
            {services.map((service, index) => (
              <div
                key={service.id}
                data-deck-card
                className="absolute inset-0 origin-bottom will-change-transform"
              >
                <SplitCardContent
                  service={service}
                  index={index}
                  isBawaal={isBawaal}
                  onClick={onExploreCta}
                  tall
                />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Always-Visible Centered CTA */}
        <div className="relative z-30 mx-auto flex w-full max-w-6xl shrink-0 justify-center px-4 pb-2 pt-4 sm:px-6 md:pb-3 md:pt-5 lg:px-8">
          <MagneticButton
            onClick={onExploreCta}
            href={onExploreCta ? undefined : "#contact"}
            className="font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B1D] sm:px-6 sm:text-sm"
          >
            <span>{WHAT_WE_DO_CONTENT.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
