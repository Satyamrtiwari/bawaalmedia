"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WHY_BAWAAL_CONTENT, type VisualMode, type WhyReason } from "@/data/site-content";

interface WhyBawaalSectionProps {
  mode: VisualMode;
}

function getAccentChipClass(accent: WhyReason["accent"]): string {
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
  const sectionRef = useRef<HTMLElement>(null);
  const isBawaal = mode === "bawaal";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduced) return;

      gsap.from("[data-why-card]", {
        y: 16,
        duration: 0.45,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="why-bawaal"
      ref={sectionRef}
      aria-labelledby="why-bawaal-heading"
      className="relative w-full max-w-full overflow-x-clip"
    >
      {/* Marigold Section-Break Header */}
      <div
        className={`border-y-2 py-12 transition-colors duration-300 sm:py-16 ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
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
              {WHY_BAWAAL_CONTENT.heading}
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
                {WHY_BAWAAL_CONTENT.intro}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cream 5-Pillar Grid */}
      <div
        className={`py-14 transition-colors duration-300 sm:py-20 ${
          isBawaal ? "bg-[#141418] text-[#F4F1EA]" : "bg-[#F4F1EA] text-[#0B0B0D]"
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-6 lg:gap-6 lg:px-8">
          {WHY_BAWAAL_CONTENT.reasons.map((reason, idx) => (
            <article
              key={reason.number}
              data-why-card
              className={`poster-shadow flex flex-col justify-between border-2 p-5 sm:p-6 ${
                idx < 3 ? "lg:col-span-2" : "lg:col-span-3"
              } ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                  : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
              }`}
            >
              <div>
                <span
                  className={`font-mono-label inline-flex items-center border-2 border-[#0B0B0D] px-2.5 py-0.5 text-xs font-black tracking-widest ${getAccentChipClass(
                    reason.accent
                  )}`}
                >
                  {reason.number}
                </span>
                <h3 className="font-display mt-4 text-2xl uppercase leading-tight tracking-wide sm:text-3xl">
                  {reason.title}
                </h3>
              </div>

              <p
                className={`mt-3 text-base font-medium leading-relaxed ${
                  isBawaal ? "text-[#E5E1D8]" : "text-[#27272A]"
                }`}
              >
                {reason.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
