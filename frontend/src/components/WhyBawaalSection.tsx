"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  WHY_BAWAAL_CONTENT,
  type VisualMode,
  type WhyReason,
} from "@/data/site-content";
import { BlurRevealText } from "./BlurRevealText";

interface WhyBawaalSectionProps {
  mode: VisualMode;
}

const REASON_IMAGES: readonly string[] = [
  "/images/why/01-thinking.jpg",
  "/images/why/02-creativity.jpg",
  "/images/why/03-execution.jpg",
  "/images/why/04-oneteam.jpg",
  "/images/why/05-details.jpg",
];

const SHORT_TAB_LABELS: readonly string[] = [
  "360° THINKING",
  "CREATIVITY",
  "STRATEGY",
  "ONE TEAM",
  "DETAILS",
];

function getShadowColor(accent: WhyReason["accent"]): string {
  switch (accent) {
    case "vermilion":
      return "#FF3B1D";
    case "pink":
      return "#FF2A85";
    case "blue":
      return "#0057FF";
  }
}

function getPillClass(accent: WhyReason["accent"]): string {
  switch (accent) {
    case "vermilion":
      return "bg-[#FF3B1D] text-[#0B0B0D]";
    case "pink":
      return "bg-[#FF2A85] text-[#0B0B0D]";
    case "blue":
      return "bg-[#0057FF] text-[#F4F1EA]";
  }
}

export function WhyBawaalSection({ mode }: WhyBawaalSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inStage, setInStage] = useState(false);
  /** Tracks whether each slide currently shows the image (true) or the big numeral (false). */
  const [flippedMap, setFlippedMap] = useState<Record<number, boolean>>({});
  const isBawaal = mode === "bawaal";
  const reasons = WHY_BAWAAL_CONTENT.reasons;
  const total = reasons.length;

  // ScrollTrigger: pin stage and slide reasons horizontally LEFT <-> RIGHT
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const wrapper = stageRef.current;
    if (!wrapper) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>("[data-why-slide]", wrapper);
      if (slides.length < 2) return;

      const isMobile = () => window.innerWidth < 768;

      const renderSlides = (pos: number) => {
        const currentIdx = Math.min(total - 1, Math.max(0, Math.round(pos)));
        setActiveIndex((prev) => (prev === currentIdx ? prev : currentIdx));

        slides.forEach((slide, i) => {
          const offset = i - pos;
          gsap.set(slide, {
            xPercent: offset * 100,
            force3D: true,
            opacity: Math.abs(offset) > 1.05 ? 0 : 1,
            pointerEvents: Math.abs(offset) < 0.35 ? "auto" : "none",
            zIndex: Math.round(10 - Math.abs(offset)),
          });
        });
      };

      renderSlides(0);

      if (reduced) {
        setInStage(true);
        return;
      }

      const st = ScrollTrigger.create({
        trigger: wrapper,
        start: "top top",
        end: () =>
          `+=${(total - 1) * (isMobile() ? Math.max(260, window.innerHeight * 0.42) : Math.max(400, window.innerHeight * 0.58))}`,
        pin: true,
        scrub: isMobile() ? true : 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => setInStage(true),
        onEnterBack: () => setInStage(true),
        onUpdate: (self) => {
          renderSlides(self.progress * (total - 1));
        },
      });

      triggerRef.current = st;
    }, wrapper);

    return () => {
      ctx.revert();
      triggerRef.current = null;
    };
  }, [mode, total]);

  // 1-second automatic 3D flip: Big Numeral -> Matching Image whenever landing on a reason
  useEffect(() => {
    if (!inStage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlippedMap((prev) => ({ ...prev, [activeIndex]: true }));
      return;
    }

    // Start showing the big numeral first
    setFlippedMap((prev) => ({ ...prev, [activeIndex]: false }));

    const timer = window.setTimeout(() => {
      setFlippedMap((prev) => ({ ...prev, [activeIndex]: true }));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [activeIndex, inStage]);

  const toggleFlip = (idx: number) => {
    setFlippedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const jumpToReason = useCallback(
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
      id="why-bawaal"
      aria-labelledby="why-bawaal-heading"
      className={`relative w-full max-w-full overflow-x-clip transition-colors duration-300 ${
        isBawaal ? "bg-[#0B0B0D]" : "bg-[#FFF8DC]"
      }`}
    >
      {/* Soft Peach Section-Break Header Band */}
      <div
        className={`border-y-2 py-12 transition-colors duration-300 sm:py-16 ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#FFE4C9] text-[#0B0B0D]"
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="font-mono-label inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFD100]">
              <span className="h-2 w-2 rounded-full bg-[#FF3B1D]" aria-hidden="true" />
              {WHY_BAWAAL_CONTENT.sectionTag}
            </span>
            <h2
              id="why-bawaal-heading"
              className="font-display mt-4 text-4xl uppercase leading-[0.94] tracking-tight sm:text-5xl lg:text-6xl"
            >
              <BlurRevealText text={WHY_BAWAAL_CONTENT.heading} staggerMs={50} />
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
                  text={WHY_BAWAAL_CONTENT.intro}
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

      {/* Unified Horizontal Slide + 3D Flip Spotlight Stage */}
      <div
        ref={stageRef}
        className={`relative flex h-[100dvh] min-h-[100svh] flex-col justify-between overflow-hidden pb-5 pt-[68px] transition-colors duration-300 md:pb-7 md:pt-[78px] ${
          isBawaal ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#FFF8DC] text-[#0B0B0D]"
        }`}
      >
        {/* Subtle Halftone Burst Behind Center */}
        <div
          className="halftone-dots pointer-events-none absolute inset-0 opacity-35"
          aria-hidden="true"
        />

        {/* Top Counter Strip */}
        <div className="relative z-20 mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-4 px-4 pt-2 sm:px-6 lg:px-8">
          <span
            className={`font-mono-label inline-flex items-center gap-2 rounded-full border-2 px-3 py-0.5 text-xs font-extrabold uppercase tracking-[0.16em] ${
              isBawaal
                ? "border-[#F4F1EA] bg-[#1C1C21] text-[#FFD100]"
                : "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
            }`}
          >
            {WHY_BAWAAL_CONTENT.sectionTag}
          </span>
        </div>

        {/* Horizontal Slide Track */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-1 items-center px-4 sm:px-6 lg:px-8">
          <div className="relative h-[clamp(360px,62svh,440px)] w-full">
            {reasons.map((reason, idx) => {
              const isFlipped = Boolean(flippedMap[idx]);
              const shadowColor = getShadowColor(reason.accent);
              const imgSrc = REASON_IMAGES[idx] ?? "/images/why/01-thinking.jpg";

              return (
                <article
                  key={reason.number}
                  data-why-slide
                  className={`absolute inset-0 flex flex-col items-center justify-center gap-5 px-4 will-change-transform md:grid md:grid-cols-12 md:gap-10 md:px-0 lg:gap-14 ${
                    idx > 0
                      ? isBawaal
                        ? "border-l-[3px] border-[#F4F1EA] md:pl-10 lg:pl-14"
                        : "border-l-[3px] border-[#0B0B0D] md:pl-10 lg:pl-14"
                      : ""
                  }`}
                >
                  {/* 3D Flip Coin: Front = Giant Numeral, Back = Matching Studio Image */}
                  <div className="flex w-full items-center justify-center md:col-span-5">
                    <button
                      type="button"
                      onClick={() => toggleFlip(idx)}
                      aria-label={
                        isFlipped
                          ? `Show number ${reason.number}`
                          : `Reveal image for ${reason.title}`
                      }
                      className="group relative aspect-square w-[clamp(190px,46vw,340px)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B1D] md:w-full md:max-w-[350px]"
                      style={{ perspective: "1200px" }}
                    >
                      <div
                        className="relative h-full w-full transition-transform duration-700"
                        style={{
                          transformStyle: "preserve-3d",
                          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      >
                        {/* FRONT FACE: Massive Sculptural Numeral */}
                        <div
                          className="absolute inset-0 flex items-center justify-center"
                          style={{ backfaceVisibility: "hidden" }}
                        >
                          <div
                            className={`halftone-dots flex h-full w-full items-center justify-center rounded-full border-2 border-dashed ${
                              isBawaal ? "border-[#F4F1EA]/20" : "border-[#0B0B0D]/15"
                            }`}
                          >
                            <span
                              className="font-display select-none text-[clamp(6.8rem,22vw,13.5rem)] leading-none tracking-tight text-[#FFD100]"
                              style={{
                                WebkitTextStroke: isBawaal ? "3px #0B0B0D" : "4px #0B0B0D",
                                textShadow: `8px 8px 0px ${shadowColor}`,
                              }}
                            >
                              {reason.number}
                            </span>
                          </div>
                        </div>

                        {/* BACK FACE: Matching Studio Image */}
                        <div
                          className={`absolute inset-0 overflow-hidden rounded-3xl border-[3px] ${
                            isBawaal ? "border-[#F4F1EA]" : "border-[#0B0B0D]"
                          }`}
                          style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                            boxShadow: `10px 10px 0px 0px ${shadowColor}`,
                          }}
                        >
                          <Image
                            src={imgSrc}
                            alt={reason.title}
                            fill
                            loading="lazy"
                            sizes="(max-width: 768px) 62vw, 350px"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Right Text Side (Box-free Bold Manifesto Typography) */}
                  <div className="min-w-0 text-center md:col-span-7 md:text-left">
                    <h3 className="font-display text-3xl uppercase leading-[0.94] tracking-tight sm:text-5xl lg:text-[4rem]">
                      {reason.title}.
                    </h3>

                    <p
                      className={`mx-auto mt-3 max-w-xl text-base font-medium leading-relaxed sm:text-xl md:mx-0 md:mt-5 ${
                        isBawaal ? "text-[#E5E1D8]" : "text-[#27272A]"
                      }`}
                    >
                      {reason.description}
                    </p>

                    <div className="mt-5 flex justify-center md:justify-start">
                      <span
                        className={`font-mono-label inline-flex items-center rounded-full border-2 border-[#0B0B0D] px-3.5 py-1 text-xs font-black uppercase tracking-widest shadow-[2px_2px_0px_0px_#0B0B0D] ${getPillClass(
                          reason.accent
                        )}`}
                      >
                        Reason {reason.number} of 0{total}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom 5-Tab Interactive Selector Bar */}
        <div className="relative z-20 mx-auto w-full max-w-6xl shrink-0 px-4 sm:px-6 lg:px-8">
          <div
            className={`grid grid-cols-5 divide-x-2 border-t-2 ${
              isBawaal
                ? "divide-[#F4F1EA]/20 border-[#F4F1EA]/20"
                : "divide-[#0B0B0D]/20 border-[#0B0B0D]/20"
            }`}
          >
            {reasons.map((reason, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={reason.number}
                  type="button"
                  onClick={() => jumpToReason(idx)}
                  aria-label={`Jump to reason ${reason.number}: ${reason.title}`}
                  className={`font-mono-label relative min-h-[44px] cursor-pointer px-2 pb-2 pt-3 text-center text-[10px] font-extrabold uppercase tracking-wider transition-colors sm:px-3 sm:text-xs md:text-left ${
                    isActive
                      ? isBawaal
                        ? "text-[#F4F1EA]"
                        : "text-[#0B0B0D]"
                      : isBawaal
                        ? "text-[#F4F1EA]/45 hover:text-[#F4F1EA]/80"
                        : "text-[#0B0B0D]/45 hover:text-[#0B0B0D]/80"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-[3px] left-0 right-0 h-[5px] rounded-full bg-[#FFD100]"
                    />
                  )}
                  <span className="mr-1.5">{reason.number}</span>
                  <span className="hidden md:inline">{SHORT_TAB_LABELS[idx]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
