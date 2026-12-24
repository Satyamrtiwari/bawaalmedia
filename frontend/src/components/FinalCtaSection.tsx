"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Mail } from "lucide-react";
import { FINAL_CTA_CONTENT, type VisualMode } from "@/data/site-content";
import { BlurRevealText } from "./BlurRevealText";
import { MagneticButton } from "./MagneticButton";

interface FinalCtaSectionProps {
  mode: VisualMode;
  onStartConversation: () => void;
}

export function FinalCtaSection({
  mode,
  onStartConversation,
}: FinalCtaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isBawaal = mode === "bawaal";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-final-cta-card]", {
        y: 16,
        duration: 0.45,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="final-cta-heading"
      className={`relative w-full max-w-full overflow-x-clip border-t-2 py-16 transition-colors duration-300 sm:py-24 ${
        isBawaal
          ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
          : "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
      }`}
    >
      <div className="halftone-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div
          data-final-cta-card
          className={`poster-shadow border-2 p-6 sm:p-10 lg:p-12 ${
            isBawaal
              ? "border-[#F4F1EA] bg-[#141418] text-[#F4F1EA]"
              : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-label inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFD100]">
              <span className="h-2 w-2 rounded-full bg-[#FF3B1D]" aria-hidden="true" />
              {FINAL_CTA_CONTENT.sectionTag}
            </span>

            <span className="font-mono-label -rotate-2 border-2 border-[#0B0B0D] bg-[#FF2A85] px-2.5 py-0.5 text-xs font-black uppercase tracking-widest text-[#0B0B0D]">
              WE&apos;RE LISTENING
            </span>
          </div>

          <h2
            id="final-cta-heading"
            className="font-display mt-6 text-4xl uppercase leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl"
          >
            <span className="block">
              <BlurRevealText text={FINAL_CTA_CONTENT.headingLine1} staggerMs={50} />
            </span>
            <span className="mt-2 inline-block border-2 border-[#0B0B0D] bg-[#FFD100] px-3 py-1 text-[#0B0B0D]">
              <BlurRevealText
                text={FINAL_CTA_CONTENT.headingLine2}
                staggerMs={45}
                delayMs={180}
              />
            </span>
          </h2>

          <p
            className={`mt-6 max-w-2xl text-base font-semibold leading-relaxed sm:text-xl ${
              isBawaal ? "text-[#E5E1D8]" : "text-[#0B0B0D]"
            }`}
          >
            <BlurRevealText
              text={FINAL_CTA_CONTENT.body}
              staggerMs={20}
              delayMs={140}
              blurPx={7}
              durationMs={480}
            />
          </p>

          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <MagneticButton
              onClick={onStartConversation}
              className="font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-4 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B1D] sm:text-sm"
            >
              <span>{FINAL_CTA_CONTENT.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </MagneticButton>

            <a
              href={`mailto:${FINAL_CTA_CONTENT.email}`}
              data-cursor="interactive"
              className={`font-mono-label inline-flex items-center gap-2 border-2 px-4 py-3.5 text-xs font-bold tracking-wide transition-colors sm:text-sm ${
                isBawaal
                  ? "border-[#F4F1EA]/40 bg-[#1C1C21] text-[#F4F1EA] hover:border-[#FFD100] hover:text-[#FFD100]"
                  : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D] hover:bg-[#0057FF] hover:text-[#F4F1EA]"
              }`}
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{FINAL_CTA_CONTENT.email}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
