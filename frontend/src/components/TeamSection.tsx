"use client";

import { useState } from "react";
import Image from "next/image";
import { Users, UserPlus, ArrowUpRight } from "lucide-react";
import { TEAM_CONTENT, type VisualMode } from "@/data/site-content";
import {
  FUTURE_MEMBER_SLOT,
  TEAM_MEMBERS,
  isAvatarPlaceholder,
} from "@/data/team";
import { MagneticButton } from "./MagneticButton";
import { TeamModal } from "./TeamModal";

interface TeamSectionProps {
  mode: VisualMode;
}

export function TeamSection({ mode }: TeamSectionProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isBawaal = mode === "bawaal";

  return (
    <>
      <section
        id="team"
        aria-labelledby="team-heading"
        className={`relative w-full max-w-full overflow-x-clip border-t-2 py-16 transition-colors duration-300 sm:py-24 ${
          isBawaal
            ? "border-[#FF3B1D]/40 bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <span className="font-mono-label inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FFD100] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0B0B0D]">
              <span className="h-2 w-2 rounded-full bg-[#0057FF]" aria-hidden="true" />
              {TEAM_CONTENT.sectionTag}
            </span>

            <h2
              id="team-heading"
              className="font-display mt-5 text-4xl uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl"
            >
              <span className="block">{TEAM_CONTENT.headingLine1}</span>
              <span className="mt-3 inline-block border-2 border-[#0B0B0D] bg-[#FFD100] px-4 py-2 text-[#0B0B0D] sm:px-5 sm:py-2.5">
                {TEAM_CONTENT.headingLine2}
              </span>
            </h2>

            <p
              className={`mt-6 max-w-2xl text-lg font-medium leading-relaxed sm:text-xl ${
                isBawaal ? "text-[#E5E1D8]" : "text-[#0B0B0D]"
              }`}
            >
              {TEAM_CONTENT.body}
            </p>

            {/* 5 Team Faces + 6th Future Member Slot + Meet the Team Trigger */}
            <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5">
              <ul
                aria-label="Bawaal Media team members"
                className="flex items-center -space-x-2"
              >
                {TEAM_MEMBERS.map((member, idx) => {
                  const isAvatar = isAvatarPlaceholder(member.image);
                  return (
                    <li
                      key={member.id}
                      style={{ zIndex: TEAM_MEMBERS.length + 1 - idx }}
                      title={`${member.name} — ${member.role}`}
                      className={`poster-shadow-sm relative h-12 w-12 shrink-0 overflow-hidden border-2 bg-[#FFD100] transition-transform duration-200 hover:z-20 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:h-14 sm:w-14 ${
                        isBawaal ? "border-[#F4F1EA]" : "border-[#0B0B0D]"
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
                        sizes="56px"
                        className={
                          isAvatar
                            ? "object-contain object-bottom pt-0.5"
                            : "object-cover object-center ring-2 ring-inset ring-[#FFD100]/85"
                        }
                      />
                    </li>
                  );
                })}

                <li
                  style={{ zIndex: 1 }}
                  title={`${FUTURE_MEMBER_SLOT.title}, ${FUTURE_MEMBER_SLOT.subtitle.toLowerCase()}`}
                  aria-label={`${FUTURE_MEMBER_SLOT.title}, ${FUTURE_MEMBER_SLOT.subtitle}`}
                  className={`relative flex h-12 w-12 shrink-0 items-center justify-center border-2 border-dashed sm:h-14 sm:w-14 ${
                    isBawaal
                      ? "border-[#F4F1EA]/55 bg-[#141418] text-[#F4F1EA]/75"
                      : "border-[#0B0B0D]/65 bg-[#FFFFFF] text-[#0B0B0D]/65"
                  }`}
                >
                  <UserPlus className="h-5 w-5" aria-hidden="true" />
                </li>
              </ul>

              <MagneticButton
                onClick={() => setDrawerOpen(true)}
                className={`font-mono-label poster-shadow inline-flex items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-sm ${
                  isBawaal
                    ? "focus-visible:outline-[#FFD100]"
                    : "focus-visible:outline-[#0B0B0D]"
                }`}
              >
                <Users className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                <span>{TEAM_CONTENT.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      <TeamModal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        mode={mode}
      />
    </>
  );
}
