"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT_CONTENT, type VisualMode } from "@/data/site-content";

interface AboutSectionProps {
  mode: VisualMode;
}

const PILLAR_ACCENTS = ["#FF3B1D", "#FF2A85", "#0057FF", "#FFD100"] as const;

export function AboutSection({ mode }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const isBawaal = mode === "bawaal";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduced || !underlineRef.current) {
        if (underlineRef.current) {
          gsap.set(underlineRef.current, { scaleX: 1 });
        }
        return;
      }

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
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Section Label & Decorative Editorial Index (non-interactive, borderless) */}
        <div className="lg:col-span-4">
          <div className="inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FFD100] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0B0B0D]">
            <span className="h-2 w-2 rounded-full bg-[#FF3B1D]" aria-hidden="true" />
            <span className="font-mono-label">{ABOUT_CONTENT.sectionTag}</span>
          </div>

          <ul
            aria-label="Core disciplines"
            className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:max-w-xs"
          >
            {ABOUT_CONTENT.pillarsPreview.map((pillar, idx) => (
              <li
                key={pillar}
                className={`font-mono-label flex items-center gap-2 border-b pb-2 text-xs font-bold uppercase tracking-wider ${
                  isBawaal
                    ? "border-[#F4F1EA]/15 text-[#E5E1D8]"
                    : "border-[#0B0B0D]/20 text-[#27272A]"
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      PILLAR_ACCENTS[idx % PILLAR_ACCENTS.length],
                  }}
                  aria-hidden="true"
                />
                <span>{pillar}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Editorial Copy Column */}
        <div className="lg:col-span-8">
          <h2
            id="about-heading"
            className="font-display text-4xl uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl"
          >
            <span className="block">{ABOUT_CONTENT.headingLine1}</span>
            <span className="mt-2 block">
              WE&apos;RE HERE TO MAKE YOU{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span className="relative z-10">HEARD.</span>
                <span
                  ref={underlineRef}
                  aria-hidden="true"
                  className="absolute bottom-0.5 left-0 z-0 h-3 w-full origin-left bg-[#FF3B1D]/85 sm:h-3.5"
                />
              </span>
            </span>
          </h2>

          <p
            className={`mt-6 max-w-2xl border-l-4 border-[#0057FF] pl-5 text-lg font-medium leading-relaxed sm:mt-8 sm:text-xl ${
              isBawaal ? "text-[#E5E1D8]" : "text-[#0B0B0D]"
            }`}
          >
            {ABOUT_CONTENT.body}
          </p>
        </div>
      </div>
    </section>
  );
}
