"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { HERO_CONTENT, type VisualMode } from "@/data/site-content";
import { MagneticButton } from "./MagneticButton";

interface HeroSectionProps {
  mode: VisualMode;
  onPrimaryCta?: () => void;
}

const ACCENT_DOTS = ["#FF3B1D", "#FF2A85", "#0057FF", "#FFD100"] as const;

export function HeroSection({ mode, onPrimaryCta }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const strikeRef = useRef<HTMLSpanElement>(null);
  const bawaalWordRef = useRef<HTMLSpanElement>(null);
  const speakerRef = useRef<HTMLDivElement>(null);

  const isBawaal = mode === "bawaal";

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduced) {
        if (strikeRef.current) {
          gsap.set(strikeRef.current, { scaleX: 1 });
        }
        return;
      }

      const tl = gsap.timeline({ delay: 0.05 });

      tl.from("[data-hero-reveal]", {
        y: 12,
        duration: 0.4,
        stagger: 0.04,
        ease: "power3.out",
        clearProps: "transform",
      })
        .fromTo(
          strikeRef.current,
          { scaleX: 0.2 },
          {
            scaleX: 1,
            duration: 0.35,
            ease: "power4.out",
          },
          "-=0.25"
        )
        .fromTo(
          bawaalWordRef.current,
          { scale: 0.92, rotate: -3 },
          {
            scale: 1,
            rotate: -1.5,
            duration: 0.4,
            ease: "back.out(2)",
          },
          "-=0.2"
        );

      if (speakerRef.current) {
        gsap.to(speakerRef.current, {
          y: -8,
          rotate: 2,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="top"
      ref={rootRef}
      aria-label="Hero"
      className={`relative w-full max-w-full overflow-x-clip transition-colors duration-300 ${
        isBawaal ? "bg-[#0B0B0D] text-[#F4F1EA]" : "bg-[#FFD100] text-[#0B0B0D]"
      }`}
    >
      {/* Desktop Approved Marigold Street-Poster Collage Backdrop */}
      {!isBawaal && (
        <div
          className="pointer-events-none absolute inset-0 hidden md:block"
          aria-hidden="true"
        >
          <Image
            src="/images/hero-marigold.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Soft matte marigold veil behind headline & copy card so typography stays razor-clean */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,209,0,0.97)_0%,rgba(255,209,0,0.95)_50%,rgba(255,209,0,0.72)_70%,rgba(255,209,0,0.12)_100%)]" />
        </div>
      )}

      {/* Mobile Approved 9:16 Marigold Street-Poster Collage Backdrop */}
      {!isBawaal && (
        <div
          className="pointer-events-none absolute inset-0 md:hidden"
          aria-hidden="true"
        >
          <Image
            src="/images/hero-marigold-mobile.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Clean marigold center wash so borders stay crisp and text remains WCAG AAA */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,209,0,0.96)_0%,rgba(255,209,0,0.9)_62%,rgba(255,209,0,0.16)_100%)]" />
        </div>
      )}

      {/* Bawaal Mode (Dark Signal Ink) Approved IMG-01 Night Backdrop */}
      {isBawaal && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Image
            src="/images/hero-bawaal.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,13,0.96)_0%,rgba(11,11,13,0.92)_54%,rgba(11,11,13,0.52)_78%,rgba(11,11,13,0.22)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-1 bg-[#FF3B1D]" />
        </div>
      )}

      {/* Main Hero Container */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-4 px-4 pb-6 pt-5 sm:gap-8 sm:px-6 sm:pb-10 sm:pt-10 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-12 lg:pt-12">
        {/* Left Editorial Column */}
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          {/* Top Poster Tag + Accent Dots */}
          <div
            data-hero-reveal
            className="mb-3 flex flex-wrap items-center gap-2.5 sm:mb-5"
          >
            <span className="font-mono-label inline-flex items-center gap-1.5 border-2 border-[#0B0B0D] bg-[#0B0B0D] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#FFD100]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF3B1D]" aria-hidden="true" />
              {HERO_CONTENT.tagline}
            </span>
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border border-[#0B0B0D] bg-[#FF3B1D]" />
              <span className="h-2.5 w-2.5 rounded-full border border-[#0B0B0D] bg-[#FF2A85]" />
              <span className="h-2.5 w-2.5 rounded-full border border-[#0B0B0D] bg-[#0057FF]" />
            </span>
          </div>

          {/* Kinetic Eyebrow: HEY, BRAND! STILL PLAYING + Large SAFE? with Clear Red Strike + NOPE */}
          <p
            data-hero-reveal
            className={`font-mono-label mb-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs font-extrabold uppercase tracking-[0.1em] sm:mb-3 sm:text-base sm:tracking-[0.12em] ${
              isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
            }`}
          >
            <span>{HERO_CONTENT.eyebrowPrefix}</span>
            <span className="inline-flex items-center gap-3 sm:gap-2.5">
              <span className="font-display relative inline-block px-1.5 text-2xl leading-none tracking-wide sm:text-4xl">
                <span className="relative z-10">{HERO_CONTENT.eyebrowStrikeWord}</span>
                {/* Clear Vermilion Strike-through */}
                <span
                  ref={strikeRef}
                  aria-hidden="true"
                  className="absolute -left-0.5 top-1/2 z-20 h-[5px] w-[calc(100%+4px)] origin-left -translate-y-1/2 -rotate-3 bg-[#FF3B1D] ring-1 ring-[#0B0B0D]"
                />
              </span>
              <span className="font-mono-label ml-1 inline-block -rotate-3 border-2 border-[#0B0B0D] bg-[#FF2A85] px-2.5 py-0.5 text-xs font-black tracking-widest text-[#0B0B0D]">
                NOPE
              </span>
            </span>
          </p>

          {/* Main Display Headline */}
          <h1
            data-hero-reveal
            className={`font-display text-[2.5rem] uppercase leading-[0.94] tracking-tight sm:text-[4.75rem] sm:leading-[0.92] lg:text-[5.75rem] xl:text-[6.5rem] ${
              isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
            }`}
          >
            LET&apos;S MAKE SOME{" "}
            <span
              ref={bawaalWordRef}
              className={`poster-shadow relative mx-0.5 inline-block -rotate-1 border-2 px-2.5 py-0.5 sm:mx-1 sm:px-3 ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#FF3B1D] text-[#0B0B0D]"
                  : "border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D]"
              }`}
            >
              BAWAAL
            </span>{" "}
            TOGETHER.
          </h1>

          {/* Clean Readable Intro Copy Card */}
          <div
            data-hero-reveal
            className={`mt-4 max-w-2xl space-y-2 rounded-sm p-3.5 sm:mt-6 sm:space-y-3 sm:p-5 ${
              isBawaal
                ? "border-l-4 border-[#FF3B1D] bg-[#141418]/95 text-[#F4F1EA]"
                : "poster-shadow-sm border-2 border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
            }`}
          >
            <p className="text-sm font-semibold leading-snug sm:text-lg sm:leading-relaxed">
              {HERO_CONTENT.subcopy[0]}
            </p>
            <p
              className={`text-xs font-medium leading-relaxed sm:text-base ${
                isBawaal ? "text-[#C9C5BC]" : "text-[#27272A]"
              }`}
            >
              {HERO_CONTENT.subcopy[1]}
            </p>
          </div>

          {/* Primary & Secondary CTAs */}
          <div
            data-hero-reveal
            className="mt-4 flex flex-col items-stretch gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
          >
            <MagneticButton
              onClick={onPrimaryCta}
              href={onPrimaryCta ? undefined : "#contact"}
              className="font-mono-label poster-shadow inline-flex w-full items-center justify-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0D] sm:w-auto sm:px-6 sm:py-3.5 sm:text-sm"
            >
              <span>{HERO_CONTENT.primaryCta}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </MagneticButton>

            <MagneticButton
              href="#what-we-do"
              className={`font-mono-label poster-shadow-sm inline-flex w-full items-center justify-center gap-2 border-2 px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto sm:py-3.5 ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA] hover:bg-[#FFD100] hover:text-[#0B0B0D] focus-visible:outline-[#FFD100]"
                  : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D] hover:bg-[#0057FF] hover:text-[#F4F1EA] focus-visible:outline-[#0B0B0D]"
              }`}
            >
              <span>EXPLORE OUR MADNESS</span>
              <ArrowDown className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </MagneticButton>
          </div>
        </div>

        {/* Right Street-Poster Visual Column (Compact horizontal card on mobile < sm so CTAs + card fit above the fold) */}
        <div
          data-hero-reveal
          className="relative flex min-w-0 flex-col items-center justify-center lg:col-span-5 xl:col-span-4"
        >
          <div
            className={`poster-shadow relative w-full border-2 p-3 sm:max-w-[380px] sm:p-5 ${
              isBawaal
                ? "border-[#F4F1EA] bg-[#141418]"
                : "border-[#0B0B0D] bg-[#F4F1EA]"
            }`}
          >
            {/* Street-poster masking tape SVG accent on top */}
            <div
              className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 border border-[#0B0B0D]/40 bg-[#FF3B1D]/90 sm:-top-3 sm:h-6 sm:w-24"
              aria-hidden="true"
            />

            {/* Top corner sticker (desktop/tablet) */}
            <div className="mb-2 hidden items-center justify-between sm:flex">
              <span className="font-mono-label inline-flex items-center gap-1.5 border border-[#0B0B0D] bg-[#0057FF] px-2 py-0.5 text-xs font-bold uppercase tracking-widest text-[#F4F1EA]">
                ONE ROOF
              </span>
              <span
                className={`font-mono-label inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest ${
                  isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#FF3B1D]" aria-hidden="true" />
                WE DO BAWAAL
              </span>
            </div>

            {/* Responsive Poster Content: compact horizontal on mobile, vertical showcase on sm+ */}
            <div className="flex items-center gap-3 sm:block">
              <div
                ref={speakerRef}
                className="relative flex h-24 w-24 shrink-0 items-center justify-center sm:mx-auto sm:h-auto sm:aspect-square sm:w-full sm:max-w-[290px]"
              >
                <Image
                  src={
                    isBawaal
                      ? "/images/loudspeaker-bawaal.png"
                      : "/images/loudspeaker-marigold.png"
                  }
                  alt="Screen-printed desi street loudspeaker illustration representing Bawaal Media"
                  width={560}
                  height={560}
                  priority
                  className={`h-full w-full object-contain ${
                    isBawaal
                      ? "drop-shadow-[0_6px_16px_rgba(255,59,29,0.28)]"
                      : "drop-shadow-[4px_6px_0px_rgba(11,11,13,0.9)]"
                  }`}
                />
              </div>

              {/* Mobile compact label stack */}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:hidden">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-label border border-[#0B0B0D] bg-[#0057FF] px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-[#F4F1EA]">
                    ONE ROOF
                  </span>
                  <span className="font-mono-label border border-[#0B0B0D] bg-[#FF2A85] px-2 py-0.5 text-xs font-black uppercase tracking-wider text-[#0B0B0D]">
                    360°
                  </span>
                </div>
                <span
                  className={`font-display text-lg uppercase leading-tight tracking-wide ${
                    isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
                  }`}
                >
                  {HERO_CONTENT.stampLabel}
                </span>
              </div>
            </div>

            {/* Bottom Poster Stamp Strip (desktop/tablet) */}
            <div className="mt-2 hidden flex-wrap items-center justify-between gap-2 border-t-2 border-current/15 pt-3 sm:flex">
              <span
                className={`font-display text-lg uppercase tracking-wide ${
                  isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
                }`}
              >
                {HERO_CONTENT.stampLabel}
              </span>
              <span className="font-mono-label -rotate-2 border-2 border-[#0B0B0D] bg-[#FF2A85] px-2 py-0.5 text-xs font-black uppercase tracking-widest text-[#0B0B0D]">
                360° CREATIVE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Microcopy Marquee Strip */}
      <div
        aria-label="Agency highlights"
        className="marquee-wrapper relative z-10 w-full max-w-full overflow-hidden border-y-2 border-[#0B0B0D] bg-[#0B0B0D] py-2.5 text-[#FFD100] sm:py-3"
      >
        <div className="animate-marquee items-center">
          {[0, 1].map((loopIndex) => (
            <div
              key={loopIndex}
              aria-hidden={loopIndex === 1}
              className="flex shrink-0 items-center"
            >
              {HERO_CONTENT.microcopy.map((line, itemIndex) => (
                <div
                  key={`${loopIndex}-${line}`}
                  className="flex items-center gap-5 px-5"
                >
                  <span className="font-display text-lg uppercase tracking-wider text-[#F4F1EA] sm:text-2xl">
                    {line}
                  </span>
                  <span
                    className="inline-block h-2.5 w-2.5 rotate-45"
                    style={{
                      backgroundColor:
                        ACCENT_DOTS[itemIndex % ACCENT_DOTS.length],
                    }}
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
