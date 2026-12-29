"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { HERO_CONTENT, type VisualMode } from "@/data/site-content";
import { ConfettiBurst } from "./ConfettiBurst";
import { MagneticButton } from "./MagneticButton";

interface HeroSectionProps {
  mode: VisualMode;
  onPrimaryCta?: () => void;
}

const ACCENT_DOTS = ["#FF3B1D", "#FF2A85", "#0057FF", "#FFD100"] as const;

interface SocialBadge {
  id: string;
  label: string;
  positionClass: string;
  baseRotate: string;
  bgClass: string;
  icon: React.ReactNode;
}

const SOCIAL_BADGES: readonly SocialBadge[] = [
  {
    id: "youtube",
    label: "YouTube",
    positionClass:
      "left-1 top-2 sm:-left-10 sm:top-1 md:-left-14 md:top-2 lg:-left-16 lg:top-3",
    baseRotate: "-rotate-12",
    bgClass: "bg-[#FF0000] text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-7 sm:w-7 md:h-8 md:w-8" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    positionClass:
      "right-1 top-2 sm:-right-10 sm:top-2 md:-right-14 md:top-3 lg:-right-16 lg:top-4",
    baseRotate: "rotate-12",
    bgClass: "bg-[#0A66C2] text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.08 8.22C14.13 8.22 13.18 9.29 12.69 10.07V8.5H9.32C9.37 9.57 9.32 19.5 9.32 19.5H12.69V13.36C12.69 13.02 12.72 12.68 12.82 12.44C13.09 11.77 13.71 11.08 14.76 11.08C16.12 11.08 16.71 12.11 16.71 13.62V19.5H20.08L20.44 13.02Z" />
      </svg>
    ),
  },
  {
    id: "twitter",
    label: "X (Twitter)",
    positionClass:
      "bottom-1 left-1 sm:-left-10 sm:bottom-2 md:-left-14 md:bottom-2 lg:-left-16 lg:bottom-3",
    baseRotate: "-rotate-6",
    bgClass: "bg-[#0B0B0D] text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: "instagram",
    label: "Instagram",
    positionClass:
      "bottom-1 right-1 sm:-right-10 sm:bottom-2 md:-right-14 md:bottom-2 lg:-right-16 lg:bottom-3",
    baseRotate: "rotate-6",
    bgClass: "bg-[linear-gradient(135deg,#F58529_0%,#DD2A7B_52%,#8134AF_82%,#515BD4_100%)] text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export function HeroSection({ mode, onPrimaryCta }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const strikeRef = useRef<HTMLSpanElement>(null);
  const bawaalWordRef = useRef<HTMLSpanElement>(null);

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

      // Continuous subtle shake/sway on the red BAWAAL sticker box
      if (bawaalWordRef.current) {
        gsap.to(bawaalWordRef.current, {
          rotate: 1.5,
          y: -3,
          duration: 1.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 0.5,
        });
      }

      // Energetic ambient shake/wobble on corner social icon stickers
      gsap.utils.toArray<HTMLElement>("[data-social-float]").forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: idx % 2 === 0 ? 8 : -8, rotate: idx % 2 === 0 ? -8 : 8 },
          {
            y: idx % 2 === 0 ? -10 : 10,
            rotate: idx % 2 === 0 ? 8 : -8,
            duration: 1.45 + idx * 0.15,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      });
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
          {/* Centered soft marigold veil keeps the torn-paper collage vivid on all 4 edges */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(255,209,0,0.92)_0%,rgba(255,209,0,0.72)_46%,rgba(255,209,0,0.12)_76%,rgba(255,209,0,0)_100%)]" />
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
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,209,0,0.94)_0%,rgba(255,209,0,0.82)_58%,rgba(255,209,0,0.12)_100%)]" />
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
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(11,11,13,0.92)_0%,rgba(11,11,13,0.78)_52%,rgba(11,11,13,0.28)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-1 bg-[#FF3B1D]" />
        </div>
      )}

      {/* Candy-Crush style bottom-left party-popper confetti rain on load/refresh */}
      <ConfettiBurst />

      {/* Centered Hero Container (fluid vertical breathing room on taller phones) */}
      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col items-center justify-center gap-[clamp(0.75rem,2.4svh,1.75rem)] px-4 pb-10 pt-20 text-center sm:min-h-[calc(100svh-56px)] sm:gap-0 sm:px-6 sm:pb-14 sm:pt-24 lg:px-8">
        {/* 1. Original Tagline Pill */}
        <div
          data-hero-reveal
          className="mb-1 flex flex-wrap items-center justify-center gap-2.5 sm:mb-4"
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

        {/* 2. Exact Original Kinetic Eyebrow below tagline */}
        <p
          data-hero-reveal
          className={`font-mono-label mb-3 flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1 text-xs font-extrabold uppercase tracking-[0.1em] sm:mb-5 sm:text-base sm:tracking-[0.12em] ${
            isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
          }`}
        >
          <span>{HERO_CONTENT.eyebrowPrefix}</span>
          <span className="inline-flex items-center gap-3 sm:gap-2.5">
            <span className="font-display relative inline-block px-1.5 text-2xl leading-none tracking-wide sm:text-4xl">
              <span className="relative z-10">{HERO_CONTENT.eyebrowStrikeWord}</span>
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

        {/* 3. Exact Original Centered Headline + Floating Corner Social Stickers (sm+ only) */}
        <div className="relative mx-auto w-full max-w-4xl px-2 py-2 sm:px-14 sm:py-4">
          {SOCIAL_BADGES.map((badge) => (
            <div
              key={badge.id}
              data-social-float
              className={`absolute z-20 hidden sm:block ${badge.positionClass}`}
            >
              <span
                role="img"
                aria-label={badge.label}
                title={badge.label}
                className={`poster-shadow-sm flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border-2 border-[#0B0B0D] transition-transform duration-300 ease-out hover:-translate-y-1.5 hover:scale-125 hover:rotate-12 active:scale-110 active:rotate-6 md:h-16 md:w-16 ${badge.baseRotate} ${badge.bgClass}`}
              >
                {badge.icon}
              </span>
            </div>
          ))}

          <h1
            data-hero-reveal
            className={`font-display text-[clamp(2.35rem,10.6vw,6.85rem)] uppercase leading-[0.94] tracking-tight sm:leading-[0.92] ${
              isBawaal ? "text-[#F4F1EA]" : "text-[#0B0B0D]"
            }`}
          >
            <span className="block">LET&apos;S MAKE SOME</span>
            <span className="mt-1 block sm:mt-2">
              <span
                ref={bawaalWordRef}
                className={`poster-shadow relative mx-1 inline-block max-w-full -rotate-1 border-2 px-2.5 py-0.5 sm:mx-2 sm:px-4 ${
                  isBawaal
                    ? "border-[#F4F1EA] bg-[#FF3B1D] text-[#0B0B0D]"
                    : "border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D]"
                }`}
              >
                BAWAAL
              </span>{" "}
              TOGETHER.
            </span>
          </h1>
        </div>

        {/* 4. Exact Original Primary & Secondary CTAs (44px+ tap targets, active feedback) */}
        <div
          data-hero-reveal
          className="mt-2 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
        >
          <MagneticButton
            onClick={onPrimaryCta}
            href={onPrimaryCta ? undefined : "#contact"}
            className="font-mono-label poster-shadow inline-flex min-h-[44px] w-full items-center justify-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0D] sm:w-auto sm:px-7 sm:text-sm"
          >
            <span>{HERO_CONTENT.primaryCta}</span>
            <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </MagneticButton>

          <MagneticButton
            href="#what-we-do"
            className={`font-mono-label poster-shadow-sm inline-flex min-h-[44px] w-full items-center justify-center gap-2 border-2 px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto sm:px-7 sm:text-sm ${
              isBawaal
                ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA] hover:bg-[#FFD100] hover:text-[#0B0B0D] active:bg-[#FFD100] active:text-[#0B0B0D] focus-visible:outline-[#FFD100]"
                : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D] hover:bg-[#0057FF] hover:text-[#F4F1EA] active:bg-[#0057FF] active:text-[#F4F1EA] focus-visible:outline-[#0B0B0D]"
            }`}
          >
            <span>EXPLORE OUR MADNESS</span>
            <ArrowDown className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </MagneticButton>
        </div>

        {/* Mobile-only social media badges neatly stacked below CTAs (zero headline overlap) */}
        <div
          data-hero-reveal
          className="mt-2 flex items-center justify-center gap-3.5 sm:hidden"
        >
          {SOCIAL_BADGES.map((badge) => (
            <span
              key={`mob-${badge.id}`}
              data-social-float
              role="img"
              aria-label={badge.label}
              title={badge.label}
              className={`poster-shadow-sm flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-2 border-[#0B0B0D] transition-transform duration-200 active:scale-115 active:rotate-12 ${badge.baseRotate} ${badge.bgClass}`}
            >
              {badge.icon}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Microcopy Marquee Strip (unchanged) */}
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
