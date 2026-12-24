"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT_CONTENT, type VisualMode } from "@/data/site-content";
import { BlurRevealText } from "./BlurRevealText";

interface AboutSectionProps {
  mode: VisualMode;
}

/** Swap this single path whenever you want to replace the studio placeholder photo. */
const ABOUT_STUDIO_IMAGE = "/images/about-studio.jpg";

const PILLAR_ACCENTS = ["#FF3B1D", "#FF2A85", "#0057FF", "#FFD100"] as const;

/** Persists across mode toggles/re-renders; resets only on full page refresh. */
let hasPaperPlaneFlown = false;

export function AboutSection({ mode }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const trailMaskRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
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

      // Subtle ambient sway/shake on collage stickers
      gsap.utils.toArray<HTMLElement>("[data-about-float]").forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -5 : 5,
          rotate: idx % 2 === 0 ? -1.8 : 2.2,
          duration: 2.8 + idx * 0.35,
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

        // Hidden before launch: dashed trail revealed only inside the sliding mask behind the plane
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

            // Run slightly past 1 so the tail fully clears out after the plane exits top-right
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

                // Sliding visible segment strictly behind the plane — grows in, then erases behind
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
          {/* Origami Red & Marigold Paper Plane pointing +X */}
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
          <line
            x1="-12"
            y1="0"
            x2="24"
            y2="0"
            stroke="#0B0B0D"
            strokeWidth="2"
          />
        </g>
      </svg>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Exact Approved Copy + Hoverable Pillar Pill Chips */}
        <div className="lg:col-span-7">
          <div className="poster-shadow-sm inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FFD100] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0B0B0D]">
            <span className="h-2 w-2 rounded-full bg-[#FF3B1D]" aria-hidden="true" />
            <span className="font-mono-label">{ABOUT_CONTENT.sectionTag}</span>
          </div>

          <h2
            id="about-heading"
            className="font-display mt-5 text-4xl uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-[3.6rem]"
          >
            <span className="block">
              <BlurRevealText text={ABOUT_CONTENT.headingLine1} staggerMs={50} />
            </span>
            <span className="mt-2 block">
              <BlurRevealText
                text="WE'RE HERE TO MAKE YOU"
                staggerMs={45}
                delayMs={180}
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
            className={`mt-6 max-w-xl border-l-4 border-[#0057FF] pl-5 text-lg font-medium leading-relaxed sm:mt-7 sm:text-xl ${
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

          {/* 4 Hoverable Pillar Pill Chips */}
          <ul
            aria-label="Core disciplines"
            className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3"
          >
            {ABOUT_CONTENT.pillarsPreview.map((pillar, idx) => (
              <li key={pillar}>
                <span
                  className={`font-mono-label poster-shadow-sm inline-flex cursor-default items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:-rotate-2 ${
                    isBawaal
                      ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA] hover:bg-[#FFD100] hover:text-[#0B0B0D]"
                      : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D] hover:bg-[#FFD100]"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#0B0B0D]/40"
                    style={{
                      backgroundColor:
                        PILLAR_ACCENTS[idx % PILLAR_ACCENTS.length],
                    }}
                    aria-hidden="true"
                  />
                  <span>{pillar}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Interactive Shaking Poster Collage */}
        <div className="relative mx-auto flex w-full max-w-[520px] items-center justify-center py-6 lg:col-span-5 lg:max-w-none">
          <div className="relative h-[340px] w-full max-w-[500px] sm:h-[400px]">
            {/* Back Sticker Card: UNDER ONE ROOF. (fully visible to the right of the photo card) */}
            <div
              data-about-float
              className="absolute right-0 top-10 z-10 w-[52%] sm:right-0 sm:top-11"
            >
              <div
                className={`halftone-dots poster-shadow flex aspect-[4/4.3] flex-col items-start justify-center border-[3px] py-4 pl-14 pr-4 text-left transition-transform duration-300 ease-out hover:-translate-y-2 hover:rotate-3 hover:scale-105 sm:pl-20 sm:pr-5 ${
                  isBawaal
                    ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                    : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
                }`}
              >
                <span className="font-display text-3xl uppercase leading-[0.94] tracking-tight sm:text-[2.65rem]">
                  <span className="block">UNDER</span>
                  <span className="block">ONE</span>
                  <span className="block text-[#FF3B1D]">ROOF.</span>
                </span>
              </div>
            </div>

            {/* Front Tilted Studio Photo Card (Easy 1-line swap via ABOUT_STUDIO_IMAGE) */}
            <div
              data-about-float
              className="absolute left-0 top-0 z-20 w-[56%] sm:left-0"
            >
              <div className="group relative transition-transform duration-300 ease-out hover:-translate-y-2 hover:-rotate-3 hover:scale-[1.04]">
                {/* Red masking tape accent on top */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 left-1/2 z-30 h-6 w-20 -translate-x-1/2 -rotate-3 bg-[#FF3B1D]/90 ring-1 ring-[#0B0B0D]/30"
                />
                <div
                  className={`poster-shadow relative aspect-[4/4.6] w-full overflow-hidden border-[3px] ${
                    isBawaal
                      ? "border-[#F4F1EA] bg-[#1C1C21]"
                      : "border-[#0B0B0D] bg-[#FFFFFF]"
                  }`}
                >
                  <Image
                    src={ABOUT_STUDIO_IMAGE}
                    alt="Bawaal Media creative team collaborating around moodboards and cameras"
                    fill
                    sizes="(max-width: 640px) 62vw, 290px"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
              </div>
            </div>

            {/* Bottom-Right Overlapping Circular Stamp: ★ 100% BAWAAL */}
            <div
              data-about-float
              className="absolute bottom-1 right-[24%] z-30 sm:bottom-2 sm:right-[22%]"
            >
              <div className="poster-shadow-sm flex h-24 w-24 cursor-default flex-col items-center justify-center rounded-full border-[3px] border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-12 hover:scale-110 sm:h-28 sm:w-28">
                <span className="text-sm font-black leading-none" aria-hidden="true">
                  ★
                </span>
                <span className="font-display mt-0.5 text-xl uppercase leading-none tracking-wide sm:text-2xl">
                  100%
                </span>
                <span className="font-mono-label text-[10px] font-black uppercase tracking-[0.14em] sm:text-xs">
                  BAWAAL
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
