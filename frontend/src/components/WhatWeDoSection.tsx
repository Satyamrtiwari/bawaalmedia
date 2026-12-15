"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import {
  WHAT_WE_DO_CONTENT,
  type ServiceItem,
  type VisualMode,
} from "@/data/site-content";
import { MagneticButton } from "./MagneticButton";

interface WhatWeDoSectionProps {
  mode: VisualMode;
  onExploreCta?: () => void;
}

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

function getAccentTopBar(accent: ServiceItem["accent"]): string {
  switch (accent) {
    case "vermilion":
      return "#FF3B1D";
    case "pink":
      return "#FF2A85";
    case "blue":
      return "#0057FF";
  }
}

function ServiceCard({
  service,
  isBawaal,
  focusable = false,
  onFocusCard,
}: {
  service: ServiceItem;
  isBawaal: boolean;
  focusable?: boolean;
  onFocusCard?: () => void;
}) {
  return (
    <article
      tabIndex={focusable ? 0 : undefined}
      onFocus={onFocusCard}
      aria-label={`${service.number}. ${service.title}`}
      className={`poster-shadow relative flex h-full flex-col border-2 p-5 outline-none transition-shadow focus-visible:ring-4 focus-visible:ring-[#FF3B1D] sm:p-6 ${
        isBawaal
          ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
          : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
      }`}
    >
      {/* Top small accent bar */}
      <div
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ backgroundColor: getAccentTopBar(service.accent) }}
        aria-hidden="true"
      />

      {/* Uniform top block height on desktop so "Includes" starts at the exact same Y across all 8 cards */}
      <div className="flex flex-col justify-start lg:h-[212px] lg:shrink-0">
        <div className="mt-1 flex items-center justify-between gap-3">
          <span
            className={`font-mono-label inline-flex items-center border-2 border-[#0B0B0D] px-2.5 py-0.5 text-xs font-black tracking-widest ${getAccentBadgeClass(
              service.accent
            )}`}
          >
            {service.number}
          </span>
          <span
            className={`font-mono-label text-xs font-bold uppercase tracking-widest ${
              isBawaal ? "text-[#C9C5BC]" : "text-[#27272A]"
            }`}
          >
            ONE ROOF
          </span>
        </div>

        <h3 className="font-display mt-3.5 text-2xl uppercase leading-tight tracking-wide sm:text-[1.75rem]">
          {service.title}
        </h3>

        <p
          className={`mt-2 text-sm font-bold leading-snug sm:text-base ${
            isBawaal ? "text-[#FFD100]" : "text-[#0B0B0D]"
          }`}
        >
          {service.hook}
        </p>
      </div>

      <div className="mt-4 border-t-2 border-current/15 pt-4">
        <p
          data-includes-label="true"
          className={`font-mono-label mb-2.5 text-xs font-bold uppercase tracking-widest ${
            isBawaal ? "text-[#C9C5BC]" : "text-[#27272A]"
          }`}
        >
          Includes
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {service.includes.map((item) => (
            <li
              key={item}
              className={`font-mono-label border px-2.5 py-1 text-xs font-medium ${
                isBawaal
                  ? "border-[#F4F1EA]/25 bg-[#141418] text-[#F4F1EA]"
                  : "border-[#0B0B0D]/30 bg-[#FFFFFF] text-[#0B0B0D]"
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function WhatWeDoSection({ mode, onExploreCta }: WhatWeDoSectionProps) {
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isBawaal = mode === "bawaal";

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const stage = desktopStageRef.current;
      const track = trackRef.current;
      if (!stage || !track) return;

      const getDistance = () =>
        Math.max(0, track.scrollWidth - stage.clientWidth);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          pin: true,
          scrub: 0.5,
          start: "top 64px",
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(900, getDistance())}`,
          onUpdate: (self) => {
            const idx = Math.min(
              WHAT_WE_DO_CONTENT.services.length - 1,
              Math.floor(self.progress * WHAT_WE_DO_CONTENT.services.length)
            );
            setActiveIndex(idx);
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [reducedMotion, mode]);

  const scrollToService = useCallback((index: number) => {
    const stage = desktopStageRef.current;
    if (!stage) return;
    const triggers = ScrollTrigger.getAll();
    const st = triggers.find((t) => t.trigger === stage);
    if (!st) return;

    const fraction = index / Math.max(1, WHAT_WE_DO_CONTENT.services.length - 1);
    const targetY = st.start + fraction * (st.end - st.start);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, []);

  return (
    <section
      id="what-we-do"
      aria-labelledby="what-we-do-heading"
      className="relative w-full max-w-full overflow-x-clip"
    >
      {/* Marigold Section-Break Header Band */}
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
              <span className="h-2 w-2 rounded-full bg-[#FF2A85]" aria-hidden="true" />
              {WHAT_WE_DO_CONTENT.sectionTag}
            </span>
            <h2
              id="what-we-do-heading"
              className="font-display mt-4 text-4xl uppercase leading-[0.94] tracking-tight sm:text-5xl lg:text-6xl"
            >
              {WHAT_WE_DO_CONTENT.heading}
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
                {WHAT_WE_DO_CONTENT.intro}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cream Services Stage */}
      <div
        className={`transition-colors duration-300 ${
          isBawaal ? "bg-[#141418] text-[#F4F1EA]" : "bg-[#F4F1EA] text-[#0B0B0D]"
        }`}
      >
        {/* Mobile & Tablet (< lg): Clean Vertical List of 8 Services */}
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:hidden">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {WHAT_WE_DO_CONTENT.services.map((service) => (
              <ServiceCard
                key={service.number}
                service={service}
                isBawaal={isBawaal}
              />
            ))}
          </div>

          <div className="mt-8 flex justify-start">
            <MagneticButton
              onClick={onExploreCta}
              href={onExploreCta ? undefined : "#contact"}
              className="font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0D] sm:text-sm"
            >
              <span>{WHAT_WE_DO_CONTENT.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </MagneticButton>
          </div>
        </div>

        {/* Desktop (>= lg): Vertically Centered Pinned Horizontal Scroll Track */}
        {!reducedMotion ? (
          <div
            ref={desktopStageRef}
            className="hidden lg:flex lg:min-h-[calc(100vh-64px)] lg:flex-col lg:justify-center lg:overflow-hidden lg:py-8"
          >
            {/* Small Visible Heading + Progress & Quick-Jump Bar */}
            <div className="mx-auto mb-5 flex w-full max-w-7xl items-center justify-between gap-4 px-8">
              <div className="flex items-center gap-4">
                <p className="font-display text-2xl uppercase tracking-wide">
                  {WHAT_WE_DO_CONTENT.smallHeading}
                </p>
                <div className="flex items-center gap-1.5">
                  {WHAT_WE_DO_CONTENT.services.map((srv, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={srv.number}
                        type="button"
                        onClick={() => scrollToService(idx)}
                        aria-label={`Jump to service ${srv.number}: ${srv.title}`}
                        className={`font-mono-label border-2 px-2.5 py-1 text-xs font-bold transition-all ${
                          isCurrent
                            ? "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
                            : isBawaal
                              ? "border-[#F4F1EA]/25 bg-[#1C1C21] text-[#F4F1EA] hover:border-[#FF3B1D]"
                              : "border-[#0B0B0D]/25 bg-[#F4F1EA] text-[#0B0B0D] hover:border-[#0B0B0D]"
                        }`}
                      >
                        {srv.number}
                      </button>
                    );
                  })}
                </div>
              </div>

              <span className="font-mono-label text-xs font-extrabold uppercase tracking-widest">
                0{activeIndex + 1} / 0{WHAT_WE_DO_CONTENT.services.length}
              </span>
            </div>

            {/* Horizontal Cards Track */}
            <div className="w-full overflow-hidden">
              <div
                ref={trackRef}
                data-services-track="true"
                className="flex w-max items-stretch gap-6 px-8 xl:px-16"
              >
                {WHAT_WE_DO_CONTENT.services.map((service, idx) => (
                  <div
                    key={service.number}
                    className="h-[440px] w-[360px] shrink-0"
                  >
                    <ServiceCard
                      service={service}
                      isBawaal={isBawaal}
                      focusable
                      onFocusCard={() => scrollToService(idx)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Reachable CTA Right Inside the Desktop Stage */}
            <div className="mx-auto mt-7 flex w-full max-w-7xl justify-center px-8">
              <MagneticButton
                onClick={onExploreCta}
                href={onExploreCta ? undefined : "#contact"}
                className="font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0D]"
              >
                <span>{WHAT_WE_DO_CONTENT.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        ) : (
          /* Reduced-Motion Fallback: Clean Vertical List on Desktop */
          <div
            data-reduced-vertical-list="true"
            className="mx-auto hidden max-w-4xl px-8 py-14 lg:block"
          >
            <p className="font-display mb-6 text-2xl uppercase tracking-wide">
              {WHAT_WE_DO_CONTENT.smallHeading}
            </p>
            <div className="flex flex-col gap-5">
              {WHAT_WE_DO_CONTENT.services.map((service) => (
                <ServiceCard
                  key={service.number}
                  service={service}
                  isBawaal={isBawaal}
                  focusable
                />
              ))}
            </div>
            <div className="mt-8 flex justify-start">
              <MagneticButton
                onClick={onExploreCta}
                href={onExploreCta ? undefined : "#contact"}
                className="font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0D]"
              >
                <span>{WHAT_WE_DO_CONTENT.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
