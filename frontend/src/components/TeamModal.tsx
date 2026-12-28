"use client";

import { useRef } from "react";
import Image from "next/image";
import { UserPlus, X } from "lucide-react";
import { TEAM_CONTENT, type VisualMode } from "@/data/site-content";
import {
  FUTURE_MEMBER_SLOT,
  TEAM_MEMBERS,
  isAvatarPlaceholder,
  type TeamAccent,
} from "@/data/team";
import {
  useAnimatedModal,
  useDialogAccessibility,
} from "@/hooks/useDialogAccessibility";

interface TeamModalProps {
  open: boolean;
  onClose: () => void;
  mode: VisualMode;
}

function getAccentColor(accent: TeamAccent): string {
  switch (accent) {
    case "vermilion":
      return "#FF3B1D";
    case "pink":
      return "#FF2A85";
    case "blue":
      return "#0057FF";
  }
}

export function TeamModal({ open, onClose, mode }: TeamModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isBawaal = mode === "bawaal";

  const { rendered, visible } = useAnimatedModal(open, 160);
  useDialogAccessibility(open, onClose, modalRef, closeBtnRef);

  if (!rendered) return null;

  return (
    <div
      onClick={onClose}
      className={`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/75 p-4 backdrop-blur-sm ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`modal-panel poster-shadow flex max-h-[90dvh] w-full max-w-[960px] flex-col overflow-hidden border-2 ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        } ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
        }`}
      >
        {/* Pinned Non-Scrolling Header (Close button always visible) */}
        <div
          className={`flex shrink-0 items-start justify-between gap-4 border-b-2 px-5 py-4 sm:px-7 sm:py-5 ${
            isBawaal
              ? "border-[#FF3B1D]/40 bg-[#0B0B0D]"
              : "border-[#0B0B0D] bg-[#FFD100]"
          }`}
        >
          <div>
            <span className="font-mono-label inline-flex items-center border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD100]">
              {TEAM_CONTENT.sectionTag}
            </span>
            <h3
              id="team-modal-title"
              className="font-display mt-2.5 text-3xl uppercase leading-none tracking-wide sm:text-4xl"
            >
              {TEAM_CONTENT.drawerTitle}
            </h3>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close team modal"
            className={`poster-shadow-sm inline-flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
              isBawaal
                ? "focus-visible:outline-[#FFD100]"
                : "focus-visible:outline-[#0B0B0D]"
            }`}
          >
            <X className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div
          data-lenis-prevent
          className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM_MEMBERS.map((member) => {
              const isAvatar = isAvatarPlaceholder(member.image);
              return (
                <article
                  key={member.id}
                  className={`poster-shadow-sm group flex flex-col border-2 p-4 transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 ${
                    isBawaal
                      ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                      : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
                  }`}
                >
                  <div
                    className={`relative aspect-square w-full overflow-hidden border-2 border-[#0B0B0D] bg-[#FFD100] ${
                      isBawaal ? "ring-1 ring-[#F4F1EA]/25" : ""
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
                      unoptimized
                      sizes="(max-width: 640px) 88vw, (max-width: 1024px) 44vw, 280px"
                      className={`transition-transform duration-300 group-hover:scale-[1.03] group-active:scale-[0.99] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-active:scale-100 ${
                        isAvatar
                          ? "object-contain object-bottom pt-2"
                          : "object-cover object-top ring-4 ring-inset ring-[#FFD100]/90"
                      }`}
                    />
                  </div>

                  <div className="mt-4 flex flex-1 flex-col justify-between">
                    <div>
                      <div
                        className="h-1 w-10"
                        style={{ backgroundColor: getAccentColor(member.accent) }}
                        aria-hidden="true"
                      />
                      <h4 className="font-display mt-2.5 text-2xl uppercase leading-tight tracking-wide">
                        {member.name}
                      </h4>
                      {member.role && (
                        <p
                          className={`font-mono-label mt-1 text-xs font-bold uppercase tracking-wider ${
                            isBawaal ? "text-[#FFD100]" : "text-[#27272A]"
                          }`}
                        >
                          {member.role}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Sixth Placeholder Card (Future Growth) */}
            <article
              aria-label={`${FUTURE_MEMBER_SLOT.title}, ${FUTURE_MEMBER_SLOT.subtitle}`}
              className={`flex flex-col border-2 border-dashed p-4 ${
                isBawaal
                  ? "border-[#F4F1EA]/45 bg-[#141418] text-[#F4F1EA]"
                  : "border-[#0B0B0D]/65 bg-[#FFFFFF]/70 text-[#0B0B0D]"
              }`}
            >
              <div
                className={`relative flex aspect-square w-full items-center justify-center border-2 border-dashed ${
                  isBawaal
                    ? "border-[#F4F1EA]/30 bg-[#1C1C21]"
                    : "border-[#0B0B0D]/30 bg-[#FFD100]/25"
                }`}
                aria-hidden="true"
              >
                <UserPlus className="h-12 w-12 opacity-45" />
              </div>

              <div className="mt-4">
                <div
                  className={`h-1 w-10 border-b-2 border-dashed ${
                    isBawaal ? "border-[#F4F1EA]/40" : "border-[#0B0B0D]/40"
                  }`}
                  aria-hidden="true"
                />
                <h4 className="font-display mt-2.5 text-2xl uppercase leading-tight tracking-wide">
                  {FUTURE_MEMBER_SLOT.title}
                </h4>
                <p
                  className={`font-mono-label mt-1 text-xs font-bold uppercase tracking-wider ${
                    isBawaal ? "text-[#C9C5BC]" : "text-[#52525B]"
                  }`}
                >
                  {FUTURE_MEMBER_SLOT.subtitle}
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
