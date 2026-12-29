"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT_CONTENT, type VisualMode } from "@/data/site-content";
import { BlurRevealText } from "./BlurRevealText";

interface AboutSectionProps {
  mode: VisualMode;
}

/** Swap these paths anytime to update the photos inside the 3 phones. */
const ABOUT_STUDIO_IMAGE = "/images/about-studio-hd.jpg";
const PHONE_STRATEGY_IMAGE = "/images/phone-strategy-hd.jpg";
const PHONE_BRANDING_IMAGE = "/images/services/design-branding.jpg";
const PHONE_HIGHLIGHTS_IMAGE = "/images/phone-creator-hd.jpg";

interface PillarStyle {
  accentBg: string;
  iconColor: string;
  hoverRotate: string;
  icon: "target" | "sparkle" | "chip" | "rocket";
}

const PILLAR_STYLES: readonly PillarStyle[] = [
  { accentBg: "#FF2A85", iconColor: "#0B0B0D", hoverRotate: "hover:-rotate-2", icon: "target" },
  { accentBg: "#FFD100", iconColor: "#0B0B0D", hoverRotate: "hover:rotate-2", icon: "sparkle" },
  { accentBg: "#0057FF", iconColor: "#0B0B0D", hoverRotate: "hover:-rotate-2", icon: "chip" },
  { accentBg: "#FF3B1D", iconColor: "#0B0B0D", hoverRotate: "hover:rotate-2", icon: "rocket" },
];

function StarburstBadge({ bgColor }: { bgColor: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-2 -top-2.5 z-20 flex h-7 w-7 items-center justify-center transition-transform duration-300 group-hover/pill:scale-115 sm:-right-3 sm:-top-3.5 sm:h-9 sm:w-9"
    >
      <svg
        data-star-spin
        viewBox="0 0 40 40"
        className="h-full w-full drop-shadow-[0_1px_0_rgba(11,11,13,0.2)]"
      >
        <path
          d="M20 2 L24.2 5.2 L29.4 4.1 L31.2 9.1 L36.1 10.9 L35 16.1 L38.2 20 L35 23.9 L36.1 29.1 L31.2 30.9 L29.4 35.9 L24.2 34.8 L20 38 L15.8 34.8 L10.6 35.9 L8.8 30.9 L3.9 29.1 L5 23.9 L1.8 20 L5 16.1 L3.9 10.9 L8.8 9.1 L10.6 4.1 L15.8 5.2 Z"
          fill={bgColor}
          stroke="#0B0B0D"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M20 12.2 L22.2 16.8 L27.3 17.5 L23.6 21.1 L24.5 26.2 L20 23.8 L15.5 26.2 L16.4 21.1 L12.7 17.5 L17.8 16.8 Z"
          fill="#0B0B0D"
        />
      </svg>
    </span>
  );
}

function PillarIcon({ type, color }: { type: PillarStyle["icon"]; color: string }) {
  if (type === "target") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill={color} stroke="none" />
        <path d="M16.5 7.5 21 3" />
      </svg>
    );
  }
  if (type === "sparkle") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
        aria-hidden="true"
      >
        <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z" />
        <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
      </svg>
    );
  }
  if (type === "chip") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
        aria-hidden="true"
      >
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
        <path d="M10.5 10.5L9 12l1.5 1.5M13.5 10.5L15 12l-1.5 1.5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
      aria-hidden="true"
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

/** Persists across mode toggles/re-renders; resets only on full page refresh. */
let hasPaperPlaneFlown = false;

type PhoneKey = "left" | "center" | "right";

export function AboutSection({ mode }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const trailMaskRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const [activePhone, setActivePhone] = useState<PhoneKey>("center");
  const isBawaal = mode === "bawaal";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduced) {
        if (underlineRef.current) gsap.set(underlineRef.current, { scaleX: 1 });
        if (planeRef.current) gsap.set(planeRef.current, { opacity: 0 });
        return;
      }

      if (underlineRef.current) {
        gsap.fromTo(
          underlineRef.current,
          { scaleX: 0.15 },
          {
            scaleX: 1,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
              once: true,
            },
          }
        );
      }

      // Light bouncing on the 3 smartphone mockups
      gsap.utils.toArray<HTMLElement>("[data-phone-bounce]").forEach((el, idx) => {
        gsap.to(el, {
          y: idx === 1 ? -10 : -7,
          duration: 1.9 + idx * 0.28,
          delay: idx * 0.18,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      // Clean rhythmic equalizer/broadcast pulse on the 3 soundwave arcs beside "NOISE."
      gsap.utils.toArray<SVGElement>("[data-sound-arc]").forEach((el, idx) => {
        gsap.fromTo(
          el,
          { opacity: 0.25, x: -2 },
          {
            opacity: 1,
            x: 2 + idx,
            duration: 0.45,
            delay: idx * 0.14,
            repeat: -1,
            yoyo: true,
            repeatDelay: 0.22,
            ease: "sine.inOut",
          }
        );
      });

      // Continuously rotate the scalloped starburst badges on all 4 pills without hovering
      gsap.utils.toArray<SVGElement>("[data-star-spin]").forEach((el, idx) => {
        gsap.to(el, {
          rotation: idx % 2 === 0 ? 360 : -360,
          duration: 7 + idx * 0.8,
          repeat: -1,
          ease: "none",
          transformOrigin: "50% 50%",
        });
      });

      // Gentle ambient bounce on the "02 // ABOUT US" tag
      gsap.to("[data-about-badge-bounce]", {
        y: -5,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Gentle staggered bounce on the 4 pillar pills
      gsap.utils.toArray<HTMLElement>("[data-pillar-bounce]").forEach((el, idx) => {
        gsap.to(el, {
          y: -4,
          duration: 1.35 + (idx % 2) * 0.22,
          delay: idx * 0.16,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      // One-time paper plane flight from bottom-left -> top-right on scroll (only once per refresh)
      if (
        !hasPaperPlaneFlown &&
        trailRef.current &&
        trailMaskRef.current &&
        planeRef.current
      ) {
        const path = trailRef.current;
        const maskPath = trailMaskRef.current;
        const plane = planeRef.current;
        const length = path.getTotalLength();
        const tailLen = length * 0.28;

        gsap.set(maskPath, {
          strokeDasharray: `${tailLen} ${length * 2}`,
          strokeDashoffset: tailLen,
        });
        gsap.set(path, { opacity: 0 });
        gsap.set(plane, { opacity: 0 });

        const progress = { t: 0 };

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
          onEnter: () => {
            if (hasPaperPlaneFlown) return;
            hasPaperPlaneFlown = true;

            const startPt = path.getPointAtLength(0);
            gsap.set(plane, {
              opacity: 1,
              attr: { transform: `translate(${startPt.x}, ${startPt.y}) rotate(-28)` },
            });
            gsap.set(path, { opacity: 0.85 });

            const endT = (length + tailLen) / length;
            gsap.to(progress, {
              t: endT,
              duration: 2.35,
              ease: "power1.inOut",
              onUpdate: () => {
                const rawDist = progress.t * length;
                const clampedDist = Math.min(length, rawDist);
                const pt = path.getPointAtLength(clampedDist);
                const nextPt = path.getPointAtLength(Math.min(length, clampedDist + 2));
                const angle =
                  (Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x) * 180) / Math.PI;

                if (rawDist <= length) {
                  plane.setAttribute(
                    "transform",
                    `translate(${pt.x}, ${pt.y}) rotate(${angle})`
                  );
                } else {
                  gsap.set(plane, { opacity: 0 });
                }

                maskPath.style.strokeDashoffset = `${tailLen - rawDist}`;
              },
              onComplete: () => {
                gsap.set([plane, path], { opacity: 0 });
              },
            });
          },
        });
      } else if (hasPaperPlaneFlown && planeRef.current && trailRef.current) {
        gsap.set([planeRef.current, trailRef.current], { opacity: 0 });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className={`relative w-full max-w-full overflow-x-clip py-16 transition-colors duration-300 sm:py-24 ${
        isBawaal ? "bg-[#141418] text-[#F4F1EA]" : "bg-[#F4F1EA] text-[#0B0B0D]"
      }`}
    >
      {/* One-time diagonal paper plane + trailing dashed contrail (bottom-left -> top-right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 620"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      >
        <defs>
          <mask id="about-plane-trail-mask" maskUnits="userSpaceOnUse">
            <path
              ref={trailMaskRef}
              d="M -30 590 C 260 540, 420 340, 740 280 C 1030 225, 1210 110, 1480 35"
              fill="none"
              stroke="white"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </mask>
        </defs>
        <path
          ref={trailRef}
          d="M -30 590 C 260 540, 420 340, 740 280 C 1030 225, 1210 110, 1480 35"
          fill="none"
          stroke={isBawaal ? "#FFD100" : "#0B0B0D"}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="10 10"
          mask="url(#about-plane-trail-mask)"
          style={{ opacity: 0 }}
        />
        <g ref={planeRef} style={{ opacity: 0 }}>
          <polygon
            points="-22,-13 24,0 -22,13 -12,0"
            fill="#FF3B1D"
            stroke="#0B0B0D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polygon
            points="-12,0 24,0 -22,13"
            fill="#FFD100"
            stroke="#0B0B0D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="-12" y1="0" x2="24" y2="0" stroke="#0B0B0D" strokeWidth="2" />
        </g>
      </svg>

      {/* Subtle corner dashed loop accents matching the concept art */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        className="pointer-events-none absolute bottom-3 left-0 z-0 hidden h-16 w-24 opacity-25 sm:block"
      >
        <path
          d="M -6 72 C 28 70, 52 50, 42 36 C 34 24, 18 34, 28 50 C 40 70, 82 58, 114 14"
          fill="none"
          stroke={isBawaal ? "#FFD100" : "#0B0B0D"}
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        className="pointer-events-none absolute bottom-3 right-0 z-0 hidden h-16 w-24 opacity-25 sm:block"
      >
        <path
          d="M 126 70 C 90 66, 68 44, 78 30 C 86 18, 102 28, 92 44 C 80 64, 42 54, 12 10"
          fill="none"
          stroke={isBawaal ? "#FFD100" : "#0B0B0D"}
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column: Upgraded Badge + Exact Copy + Bouncing Scream "NOISE." + Split-Icon Pills */}
        <div className="lg:col-span-6">
          {/* Original sharp yellow 02 // ABOUT US tag — bold sans font + gentle bounce */}
          <div data-about-badge-bounce className="inline-block">
            <div className="poster-shadow-sm inline-flex cursor-default items-center gap-2 border-2 border-[#0B0B0D] bg-[#FFD100] px-3.5 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-[#0B0B0D] transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105 hover:-rotate-1">
              <span className="h-2 w-2 rounded-full bg-[#FF3B1D]" aria-hidden="true" />
              <span className="font-sans">{ABOUT_CONTENT.sectionTag}</span>
            </div>
          </div>

          <h2
            id="about-heading"
            className="font-display mt-5 text-[2.55rem] uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-[3.55rem]"
          >
            {/* Line 1 with bouncing comic scream / soundwave burst behind "NOISE." */}
            <span className="block">
              <BlurRevealText text="WE'RE NOT HERE TO ADD TO" staggerMs={45} />
            </span>
            <span className="mt-1 block">
              <BlurRevealText text="THE" delayMs={140} />{" "}
              <span className="group/noise relative inline-block whitespace-nowrap">
                <span
                  className={`relative z-10 inline-block transition-transform duration-200 group-hover/noise:scale-105 ${
                    isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
                  }`}
                >
                  <BlurRevealText text="NOISE." delayMs={180} />
                </span>

                {/* Clean bold 3-arc broadcast soundwave beside NOISE. */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 42 52"
                  fill="none"
                  className="pointer-events-none ml-1.5 inline-block h-10 w-8 -translate-y-1 align-middle sm:ml-2 sm:h-12 sm:w-10"
                >
                  <path
                    data-sound-arc
                    d="M7 18 C 12 22.5, 12 29.5, 7 34"
                    stroke="#FF3B1D"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    data-sound-arc
                    d="M17 11 C 25 18.5, 25 33.5, 17 41"
                    stroke="#FF3B1D"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    data-sound-arc
                    d="M27 4 C 38 15, 38 37, 27 48"
                    stroke="#FF3B1D"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>

            {/* Line 2 */}
            <span className="mt-2.5 block">
              <BlurRevealText
                text="WE'RE HERE TO MAKE YOU"
                staggerMs={45}
                delayMs={210}
              />{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span className="relative z-10">
                  <BlurRevealText text="HEARD." delayMs={380} />
                </span>
                <span
                  ref={underlineRef}
                  aria-hidden="true"
                  className="absolute bottom-0.5 left-0 z-0 h-3 w-full origin-left bg-[#FF3B1D]/85 sm:h-3.5"
                />
              </span>
            </span>
          </h2>

          <p
            className={`mt-6 max-w-xl border-l-4 border-[#0057FF] pl-5 text-base font-medium leading-relaxed sm:mt-7 sm:text-xl ${
              isBawaal ? "text-[#E5E1D8]" : "text-[#0B0B0D]"
            }`}
          >
            <BlurRevealText
              text={ABOUT_CONTENT.body}
              staggerMs={18}
              delayMs={120}
              blurPx={7}
              durationMs={480}
            />
          </p>

          {/* 4 Retro Stamped Ribbon Capsules (05 style) — single-column on narrow phones, 2x2 on sm+ */}
          <ul
            aria-label="Core disciplines"
            className="mt-8 grid max-w-[460px] grid-cols-1 gap-x-4 gap-y-4 pr-2 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-6 sm:pr-0"
          >
            {ABOUT_CONTENT.pillarsPreview.map((pillar, idx) => {
              const style = PILLAR_STYLES[idx % PILLAR_STYLES.length]!;
              return (
                <li key={pillar} data-pillar-bounce>
                  <div
                    className={`group/pill relative inline-flex w-full cursor-pointer select-none transition-transform duration-200 ease-out hover:-translate-y-1.5 hover:scale-[1.06] active:-translate-y-1 active:scale-[0.98] ${style.hoverRotate}`}
                  >
                    {/* Colored hard offset pill backing */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 translate-x-[5px] translate-y-[6px] rounded-full transition-transform duration-200 group-hover/pill:translate-x-[7px] group-hover/pill:translate-y-[8px]"
                      style={{ backgroundColor: style.accentBg }}
                    />

                    {/* Main Cream Capsule Body */}
                    <div
                      className={`relative z-10 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border-[2.5px] pl-3 pr-5 py-2.5 sm:gap-2.5 sm:px-5 sm:py-3 ${
                        isBawaal
                          ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                          : "border-[#0B0B0D] bg-[#FAF6EE] text-[#0B0B0D]"
                      }`}
                    >
                      <span className="shrink-0 transition-transform duration-300 group-hover/pill:-rotate-12 group-hover/pill:scale-110">
                        <PillarIcon
                          type={style.icon}
                          color={isBawaal ? "#F4F1EA" : "#0B0B0D"}
                        />
                      </span>
                      <span className="font-sans text-[10px] font-black uppercase tracking-[0.04em] sm:text-[13px] sm:tracking-[0.06em]">
                        {pillar}
                      </span>
                    </div>

                    {/* Top-right Scalloped Starburst Seal */}
                    <StarburstBadge bgColor={style.accentBg} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Column: Interactive Fanned 3-Smartphone Showcase (lightly bouncing) */}
        <div
          className="relative mx-auto flex w-full max-w-[540px] items-center justify-center py-4 lg:col-span-6 lg:max-w-none"
          onMouseLeave={() => setActivePhone("center")}
        >
          <div className="relative h-[340px] w-full max-w-[520px] sm:h-[430px] lg:h-[470px]">
            {/* LEFT PHONE: BAWAAL STUDIO */}
            <div
              onMouseEnter={() => setActivePhone("left")}
              onClick={() => setActivePhone("left")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActivePhone("left");
                }
              }}
              aria-label="Preview Bawaal Studio phone screen"
              className={`absolute left-[3%] top-[9%] w-[36%] origin-bottom-right cursor-pointer transition-all duration-300 ease-out focus:outline-none sm:left-[4%] sm:top-[10%] sm:w-[34%] ${
                activePhone === "left"
                  ? "z-30 -rotate-1 scale-[1.06]"
                  : "z-10 -rotate-[8deg] scale-[0.98] hover:scale-100"
              }`}
            >
              <div data-phone-bounce>
                <div className="relative aspect-[9/19.2] w-full rounded-[24px] border-[5px] border-[#11131A] bg-[#11131A] p-[2px] shadow-[0_18px_36px_-10px_rgba(11,11,13,0.45)] sm:rounded-[30px] sm:border-[6px]">
                  {/* Dynamic Island */}
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1.5 z-20 h-2.5 w-10 -translate-x-1/2 rounded-full bg-[#0B0B0D] sm:top-2 sm:h-3.5 sm:w-14"
                  />
                  {/* Screen Content */}
                  <div className="flex h-full w-full flex-col overflow-hidden rounded-[18px] bg-[#FAF8F4] px-2 pt-6 pb-2 text-[#0B0B0D] sm:rounded-[23px] sm:px-2.5 sm:pt-8 sm:pb-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[10px] uppercase tracking-tight sm:text-xs">
                        BAWAAL STUDIO
                      </span>
                      <span className="flex flex-col gap-[2px]" aria-hidden="true">
                        <span className="h-[1.5px] w-2.5 bg-[#0B0B0D]" />
                        <span className="h-[1.5px] w-2.5 bg-[#0B0B0D]" />
                      </span>
                    </div>

                    {/* Mini Strategy & Campaigns Cards */}
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <div className="rounded-lg bg-[#FFD100] p-1.5 text-[#0B0B0D]">
                        <span className="block text-[10px] leading-none">◎</span>
                        <span className="font-display mt-1 block text-[7px] uppercase leading-tight sm:text-[8px]">
                          STRATEGY
                        </span>
                        <span className="mt-0.5 block h-0.5 w-5 rounded bg-[#0B0B0D]/30" />
                      </div>
                      <div className="rounded-lg bg-[#FF6B4A] p-1.5 text-white">
                        <span className="block text-[10px] leading-none">✦</span>
                        <span className="font-display mt-1 block text-[7px] uppercase leading-tight sm:text-[8px]">
                          CAMPAIGNS
                        </span>
                        <span className="mt-0.5 block h-0.5 w-5 rounded bg-white/50" />
                      </div>
                    </div>

                    {/* Strategy Photo Card */}
                    <div className="relative mt-2 flex-1 overflow-hidden rounded-lg border border-[#0B0B0D]/15 bg-white">
                      <Image
                        src={PHONE_STRATEGY_IMAGE}
                        alt="Strategy planning board with sticky notes"
                        fill
                        loading="lazy"
                        quality={95}
                        sizes="(max-width: 640px) 45vw, 320px"
                        className="object-cover"
                      />
                    </div>

                    {/* Lower Branding Strip */}
                    <div className="relative mt-1.5 h-12 overflow-hidden rounded-lg border border-[#0B0B0D]/10 sm:h-16">
                      <Image
                        src={PHONE_BRANDING_IMAGE}
                        alt="Brand design moodboard"
                        fill
                        loading="lazy"
                        quality={95}
                        sizes="(max-width: 640px) 45vw, 320px"
                        className="object-cover"
                      />
                    </div>

                    {/* Mini Pill Tags */}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <span className="rounded-full bg-[#0057FF] px-1.5 py-0.5 text-[5.5px] font-bold uppercase text-white sm:text-[6.5px]">
                        BRANDING
                      </span>
                      <span className="rounded-full bg-[#FF2A85] px-1.5 py-0.5 text-[5.5px] font-bold uppercase text-white sm:text-[6.5px]">
                        SOCIAL
                      </span>
                      <span className="rounded-full bg-[#FFD100] px-1.5 py-0.5 text-[5.5px] font-bold uppercase text-[#0B0B0D] sm:text-[6.5px]">
                        VIDEO
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PHONE: AGENCY HIGHLIGHTS */}
            <div
              onMouseEnter={() => setActivePhone("right")}
              onClick={() => setActivePhone("right")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActivePhone("right");
                }
              }}
              aria-label="Preview Agency Highlights phone screen"
              className={`absolute right-[3%] top-[9%] w-[36%] origin-bottom-left cursor-pointer transition-all duration-300 ease-out focus:outline-none sm:right-[4%] sm:top-[10%] sm:w-[34%] ${
                activePhone === "right"
                  ? "z-30 rotate-1 scale-[1.06]"
                  : "z-10 rotate-[8deg] scale-[0.98] hover:scale-100"
              }`}
            >
              <div data-phone-bounce>
                <div className="relative aspect-[9/19.2] w-full rounded-[24px] border-[5px] border-[#11131A] bg-[#11131A] p-[2px] shadow-[0_18px_36px_-10px_rgba(11,11,13,0.45)] sm:rounded-[30px] sm:border-[6px]">
                  {/* Dynamic Island */}
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1.5 z-20 h-2.5 w-10 -translate-x-1/2 rounded-full bg-[#0B0B0D] sm:top-2 sm:h-3.5 sm:w-14"
                  />
                  {/* Screen Content */}
                  <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[18px] bg-[#FFD100] sm:rounded-[23px]">
                    {/* Creator photo full-bleed inside the yellow top section */}
                    <div className="relative z-10 mt-5 h-[56%] w-full overflow-hidden sm:mt-6 sm:h-[58%]">
                      <Image
                        src={PHONE_HIGHLIGHTS_IMAGE}
                        alt="Young creative photographer holding a DSLR camera"
                        fill
                        loading="lazy"
                        quality={95}
                        sizes="(max-width: 640px) 45vw, 320px"
                        className="object-cover object-top"
                      />
                    </div>

                    {/* Bottom White Sheet */}
                    <div className="relative z-10 mt-auto rounded-t-[20px] bg-white px-2.5 pt-2.5 pb-2.5 text-center sm:px-3 sm:pt-3 sm:pb-3">
                      <span className="font-display block text-[11px] uppercase leading-[0.95] text-[#0E1A3D] sm:text-sm">
                        AGENCY
                        <br />
                        HIGHLIGHTS
                      </span>
                      <span className="mx-auto mt-1.5 block h-1 w-12 rounded-full bg-[#0E1A3D]/15" />
                      <span className="mx-auto mt-1 block h-1 w-8 rounded-full bg-[#0E1A3D]/10" />
                      <a
                        href="#contact"
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono-label mt-2 block w-full rounded-full bg-[#0E1A3D] px-2 py-1.5 text-[6px] font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#FF3B1D] sm:py-2 sm:text-[7.5px]"
                      >
                        START A PROJECT
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CENTER HERO PHONE: UNDER ONE ROOF. ★ 100% BAWAAL */}
            <div
              onMouseEnter={() => setActivePhone("center")}
              onClick={() => setActivePhone("center")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActivePhone("center");
                }
              }}
              aria-label="Preview Under One Roof hero phone screen"
              className={`absolute left-1/2 top-0 w-[40%] -translate-x-1/2 cursor-pointer transition-all duration-300 ease-out focus:outline-none sm:w-[37.5%] ${
                activePhone === "center"
                  ? "z-30 scale-[1.03]"
                  : "z-20 scale-[0.96] hover:scale-100"
              }`}
            >
              <div data-phone-bounce>
                <div className="relative aspect-[9/19.2] w-full rounded-[26px] border-[5px] border-[#0E1016] bg-[#0E1016] p-[2px] shadow-[0_24px_48px_-12px_rgba(11,11,13,0.52)] sm:rounded-[34px] sm:border-[7px]">
                  {/* Dynamic Island */}
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1.5 z-20 h-2.5 w-12 -translate-x-1/2 rounded-full bg-[#0B0B0D] sm:top-2 sm:h-4 sm:w-16"
                  />
                  {/* Screen Content */}
                  <div className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#F4F1EA] sm:rounded-[26px]">
                    {/* Top Editorial Copy Header */}
                    <div className="flex flex-col items-center px-2 pt-7 pb-2 text-center sm:px-3 sm:pt-10 sm:pb-3">
                      <span className="font-display text-lg uppercase leading-[0.92] tracking-tight text-[#0B0B0D] sm:text-[1.65rem]">
                        <span className="block">UNDER</span>
                        <span className="block text-[#FF3B1D]">ONE ROOF.</span>
                      </span>
                      <span className="font-mono-label mt-2 inline-flex items-center gap-1 rounded-full border border-[#0B0B0D] bg-[#FFD100] px-2.5 py-0.5 text-[6.5px] font-black uppercase tracking-wider text-[#0B0B0D] shadow-[1.5px_1.5px_0px_#0B0B0D] sm:mt-2.5 sm:px-3 sm:py-1 sm:text-[8px]">
                        <span aria-hidden="true">★</span> 100% BAWAAL
                      </span>
                    </div>

                    {/* Hero Studio Photo */}
                    <div className="relative flex-1 overflow-hidden border-t-2 border-[#0B0B0D]/10">
                      <Image
                        src={ABOUT_STUDIO_IMAGE}
                        alt="Bawaal Media creative team collaborating around moodboards and cameras"
                        fill
                        loading="lazy"
                        quality={95}
                        sizes="(max-width: 640px) 55vw, 420px"
                        className="object-cover object-center transition-transform duration-500 ease-out hover:scale-105"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
