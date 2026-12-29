"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight, UserPlus, Users } from "lucide-react";
import { TEAM_CONTENT, type VisualMode } from "@/data/site-content";
import {
  FUTURE_MEMBER_SLOT,
  TEAM_MEMBERS,
  isAvatarPlaceholder,
} from "@/data/team";
import { BlurRevealText } from "./BlurRevealText";
import { MagneticButton } from "./MagneticButton";
import { TeamModal } from "./TeamModal";

interface TeamSectionProps {
  mode: VisualMode;
}

const SHADOW_COLORS = ["#FFD100", "#FF2A85", "#0057FF", "#FF3B1D", "#FFD100", "#0057FF", "#FF2A85"] as const;

export function TeamSection({ mode }: TeamSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const highlightBoxRef = useRef<HTMLSpanElement>(null);
  const spotlightCardRef = useRef<HTMLDivElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  /** 0..4 = real members, 5 = Future member dashed slot */
  const [activeIndex, setActiveIndex] = useState(0);
  const isBawaal = mode === "bawaal";

  const isFutureSelected = activeIndex === TEAM_MEMBERS.length;
  const activeMember = !isFutureSelected ? TEAM_MEMBERS[activeIndex] : undefined;
  const accentShadow = isFutureSelected
    ? "#FF2A85"
    : SHADOW_COLORS[activeIndex % SHADOW_COLORS.length] ?? "#FFD100";

  // Continuous gentle shake on the yellow highlight box (matches Hero/Footer stickers)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      if (highlightBoxRef.current) {
        gsap.fromTo(
          highlightBoxRef.current,
          { rotate: -1 },
          {
            rotate: 1,
            y: -2,
            duration: 1.9,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Snappy pop-in animation whenever the spotlight member switches
  useEffect(() => {
    if (
      !spotlightCardRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    gsap.fromTo(
      spotlightCardRef.current,
      { scale: 0.94, rotate: activeIndex % 2 === 0 ? -2.5 : 2.5, y: 8 },
      {
        scale: 1,
        rotate: activeIndex % 2 === 0 ? 1.5 : -1.5,
        y: 0,
        duration: 0.36,
        ease: "back.out(1.8)",
      }
    );
  }, [activeIndex]);

  return (
    <>
      <section
        id="team"
        ref={sectionRef}
        aria-labelledby="team-heading"
        className={`relative w-full max-w-full overflow-x-clip border-t-2 py-16 transition-colors duration-300 sm:py-24 ${isBawaal
            ? "border-[#FF3B1D]/40 bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#EAF4F0] text-[#0B0B0D]"
          }`}
      >
        <div
          className="halftone-dots pointer-events-none absolute inset-0 opacity-30"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:gap-x-10 lg:gap-y-0 lg:px-8">
          {/* 1. Copy Block (Top on mobile, Top-Left on desktop) */}
          <div className="min-w-0 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end">
            <span className="font-mono-label poster-shadow-sm inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FFD100] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0B0B0D]">
              <span className="h-2 w-2 rounded-full bg-[#0057FF]" aria-hidden="true" />
              {TEAM_CONTENT.sectionTag}
            </span>

            <h2
              id="team-heading"
              className="font-display mt-5 text-4xl uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-[3.5rem]"
            >
              <span className="block">
                <BlurRevealText text={TEAM_CONTENT.headingLine1} staggerMs={50} />
              </span>
              <span
                ref={highlightBoxRef}
                className="poster-shadow-sm mt-3 inline-block border-2 border-[#0B0B0D] bg-[#FFD100] px-4 py-2 text-[#0B0B0D] sm:px-5 sm:py-2.5"
              >
                <BlurRevealText
                  text={TEAM_CONTENT.headingLine2}
                  staggerMs={45}
                  delayMs={180}
                />
              </span>
            </h2>

            <p
              className={`mt-6 max-w-xl text-base font-medium leading-relaxed sm:text-lg ${isBawaal ? "text-[#E5E1D8]" : "text-[#0B0B0D]"
                }`}
            >
              <BlurRevealText
                text={TEAM_CONTENT.body}
                staggerMs={18}
                delayMs={140}
                blurPx={7}
                durationMs={460}
              />
            </p>
          </div>

          {/* 3. Mini Thumbnails + Meet the Team Button (Below big card on mobile, Bottom-Left on desktop) */}
          <div className="order-3 min-w-0 lg:order-none lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start">
            {/* Interactive 6-Thumbnail Selector (Hover or Click/Tap to spotlight) */}
            <div className="mt-2 lg:mt-8">
              <p
                className={`font-mono-label mb-3 text-xs font-bold uppercase tracking-widest ${isBawaal ? "text-[#C9C5BC]" : "text-[#52525B]"
                  }`}
              >

              </p>

              <ul
                aria-label="Select a Bawaal Media team member"
                className="flex flex-wrap items-center gap-2.5 sm:gap-3"
              >
                {TEAM_MEMBERS.map((member, idx) => {
                  const isActive = activeIndex === idx;
                  const isAvatar = isAvatarPlaceholder(member.image);
                  return (
                    <li key={member.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onFocus={() => setActiveIndex(idx)}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={
                          member.role
                            ? `Spotlight ${member.name}, ${member.role}`
                            : `Spotlight ${member.name}`
                        }
                        aria-pressed={isActive}
                        title={member.role ? `${member.name} — ${member.role}` : member.name}
                        className={`relative h-14 w-14 cursor-pointer overflow-hidden rounded-xl border-2 bg-[#FFD100] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B1D] sm:h-16 sm:w-16 ${isActive
                            ? "-translate-y-1.5 scale-105 border-[#0B0B0D] shadow-[3px_3px_0px_0px_#FFD100] ring-2 ring-[#FF3B1D]"
                            : isBawaal
                              ? "border-[#F4F1EA]/50 opacity-80 hover:-translate-y-1 hover:opacity-100"
                              : "border-[#0B0B0D]/70 opacity-85 hover:-translate-y-1 hover:opacity-100"
                          }`}
                      >
                        <div
                          className="halftone-dots pointer-events-none absolute inset-0 opacity-45"
                          aria-hidden="true"
                        />
                        <Image
                          src={member.image}
                          alt={member.alt}
                          fill
                          loading="lazy"
                          unoptimized
                          sizes="64px"
                          className={
                            isAvatar
                              ? "object-contain object-bottom pt-0.5"
                              : "object-cover object-top"
                          }
                        />
                      </button>
                    </li>
                  );
                })}

                {/* 6th Future Member Slot Thumbnail */}
                <li>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(TEAM_MEMBERS.length)}
                    onFocus={() => setActiveIndex(TEAM_MEMBERS.length)}
                    onClick={() => setActiveIndex(TEAM_MEMBERS.length)}
                    aria-label={`${FUTURE_MEMBER_SLOT.title}, ${FUTURE_MEMBER_SLOT.subtitle}`}
                    aria-pressed={isFutureSelected}
                    title={`${FUTURE_MEMBER_SLOT.title} — ${FUTURE_MEMBER_SLOT.subtitle}`}
                    className={`flex h-14 w-14 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B1D] sm:h-16 sm:w-16 ${isFutureSelected
                        ? "-translate-y-1.5 scale-105 border-[#FF2A85] bg-[#FFD100] text-[#0B0B0D] shadow-[3px_3px_0px_0px_#FF2A85]"
                        : isBawaal
                          ? "border-[#F4F1EA]/55 bg-[#141418] text-[#F4F1EA]/80 hover:-translate-y-1 hover:border-[#FFD100]"
                          : "border-[#0B0B0D]/65 bg-[#FFFFFF] text-[#0B0B0D]/70 hover:-translate-y-1 hover:border-[#0B0B0D]"
                      }`}
                  >
                    <UserPlus className="h-6 w-6" aria-hidden="true" />
                  </button>
                </li>
              </ul>
            </div>

            {/* Meet the Team Modal Trigger */}
            <div className="mt-8">
              <MagneticButton
                onClick={() => setDrawerOpen(true)}
                className="font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B1D] sm:text-sm"
              >
                <Users className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                <span>{TEAM_CONTENT.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          {/* Right Column: Interactive Spotlight Portrait Card (Above thumbnails on mobile) */}
          <div className="order-2 flex items-center justify-center lg:order-none lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:justify-end">
            <div
              ref={spotlightCardRef}
              onClick={() => setDrawerOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setDrawerOpen(true);
                }
              }}
              aria-label="Open full team modal"
              className="group relative w-full max-w-[380px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B1D]"
            >
              <div
                className={`overflow-hidden rounded-3xl border-[3px] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-0 ${isFutureSelected ? "border-dashed" : "border-solid"
                  } ${isBawaal
                    ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                    : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
                  }`}
                style={{
                  boxShadow: `10px 10px 0px 0px ${accentShadow}`,
                }}
              >
                {/* Portrait Frame */}
                <div
                  className={`relative aspect-[4/4.35] w-full overflow-hidden border-b-[3px] ${isFutureSelected
                      ? isBawaal
                        ? "border-dashed border-[#F4F1EA]/40 bg-[#141418]"
                        : "border-dashed border-[#0B0B0D]/40 bg-[#F4F1EA]"
                      : "border-[#0B0B0D] bg-[#FFD100]"
                    }`}
                >
                  {/* Corner Counter Pill */}
                  <span className="font-mono-label absolute right-3.5 top-3.5 z-20 rounded-full border-2 border-[#0B0B0D] bg-[#FF2A85] px-3 py-1 text-xs font-black tracking-widest text-[#0B0B0D] shadow-[2px_2px_0px_0px_#0B0B0D]">
                    {String(activeIndex + 1).padStart(2, "0")} / {String(TEAM_MEMBERS.length + 1).padStart(2, "0")}
                  </span>

                  {activeMember ? (
                    <>
                      <div
                        className="halftone-dots pointer-events-none absolute inset-0 opacity-40"
                        aria-hidden="true"
                      />
                      <Image
                        src={activeMember.image}
                        alt={activeMember.alt}
                        fill
                        loading="lazy"
                        unoptimized
                        sizes="(max-width: 640px) 90vw, 380px"
                        className={
                          isAvatarPlaceholder(activeMember.image)
                            ? "object-contain object-bottom pt-4 transition-transform duration-500 ease-out group-hover:scale-105"
                            : "object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                        }
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                      <span className="flex h-20 w-20 items-center justify-center rounded-2xl border-[3px] border-dashed border-current/40 bg-[#FFD100]/25">
                        <UserPlus className="h-10 w-10" aria-hidden="true" />
                      </span>
                      <p className="font-display mt-5 text-3xl uppercase tracking-wide">
                        {FUTURE_MEMBER_SLOT.title}
                      </p>
                      <p
                        className={`font-mono-label mt-1.5 text-xs font-bold uppercase tracking-widest ${isBawaal ? "text-[#C9C5BC]" : "text-[#52525B]"
                          }`}
                      >
                        {FUTURE_MEMBER_SLOT.subtitle}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Name & Role Strip */}
                <div className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-display truncate text-2xl uppercase leading-none tracking-wide sm:text-[1.75rem]">
                      {activeMember ? activeMember.name : FUTURE_MEMBER_SLOT.title}
                    </p>
                    {(!activeMember || activeMember.role) && (
                      <p
                        className={`font-mono-label mt-1 truncate text-xs font-bold uppercase tracking-wider ${isBawaal ? "text-[#FFD100]" : "text-[#52525B]"
                          }`}
                      >
                        {activeMember ? activeMember.role : FUTURE_MEMBER_SLOT.subtitle}
                      </p>
                    )}
                  </div>

                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-transform duration-300 group-hover:rotate-12 ${isBawaal
                        ? "border-[#F4F1EA] bg-[#141418] text-[#FFD100] group-hover:bg-[#FFD100] group-hover:text-[#0B0B0D]"
                        : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D] group-hover:bg-[#FFD100]"
                      }`}
                  >
                    <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TeamModal
        open={drawerOpen}
        mode={mode}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
