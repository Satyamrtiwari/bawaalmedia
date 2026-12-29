"use client";

import { useRef, useState } from "react";
import { Menu, X, Zap } from "lucide-react";
import { NAV_ITEMS, SITE_CONFIG, type VisualMode } from "@/data/site-content";
import {
  useAnimatedModal,
  useDialogAccessibility,
} from "@/hooks/useDialogAccessibility";
import { MagneticButton } from "./MagneticButton";

interface SiteHeaderProps {
  mode: VisualMode;
  onToggleMode: () => void;
  onOpenContact?: () => void;
}

export function SiteHeader({
  mode,
  onToggleMode,
  onOpenContact,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileModalRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const isBawaal = mode === "bawaal";

  const { rendered: mobileRendered, visible: mobileVisible } =
    useAnimatedModal(mobileOpen, 160);
  useDialogAccessibility(
    mobileOpen,
    () => setMobileOpen(false),
    mobileModalRef,
    mobileCloseRef
  );

  const visibleNavItems = SITE_CONFIG.features.showWhyBawaal
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.href !== "#why-bawaal");

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 w-full max-w-full overflow-x-clip border-b-2 transition-colors duration-300 ${
          isBawaal
            ? "border-[#F4F1EA]/20 bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#0E1A3D] text-[#F4F1EA]"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          {/* Wordmark */}
          <a
            href="#top"
            className="group inline-flex min-w-0 shrink items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0D] sm:gap-2"
            data-cursor="interactive"
          >
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rotate-12 border-2 border-[#0B0B0D] bg-[#FF3B1D] transition-transform duration-200 group-hover:rotate-45 sm:h-3 sm:w-3"
              aria-hidden="true"
            />
            <span className="font-display inline-flex items-center gap-1.5 truncate text-xl tracking-wide sm:text-2xl">
              <span className="inline-block -rotate-1 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-1.5 py-0 text-[#0B0B0D] shadow-[2px_2px_0px_0px_#FFD100] transition-transform duration-200 group-hover:rotate-1 sm:px-2">
                BAWAAL
              </span>
              <span className="text-[#F4F1EA]">MEDIA.</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {visibleNavItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-cursor="interactive"
                className={`font-mono-label relative text-xs font-bold tracking-[0.14em] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-[#FFD100] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isBawaal
                    ? "text-[#F4F1EA] hover:text-[#FFD100] focus-visible:outline-[#FFD100]"
                    : "text-[#F4F1EA] hover:text-[#FFD100] focus-visible:outline-[#FFD100]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleMode}
              aria-pressed={isBawaal}
              aria-label={
                isBawaal
                  ? "Bawaal Mode is ON. Switch back to Marigold Pop mode."
                  : "Bawaal Mode is OFF. Activate dark Signal Ink mode."
              }
              data-cursor="interactive"
              className={`font-mono-label poster-shadow-sm inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border-2 px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all active:translate-x-[1px] active:translate-y-[1px] sm:px-3 ${
                isBawaal
                  ? "border-[#FFD100] bg-[#FF3B1D] text-[#0B0B0D]"
                  : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D] hover:bg-[#FF2A85]"
              }`}
            >
              <Zap
                className={`h-3.5 w-3.5 ${isBawaal ? "fill-[#0B0B0D]" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isBawaal ? "BAWAAL MODE: ON" : "BAWAAL MODE: OFF"}
              </span>
              <span className="sm:hidden">Mode</span>
              <span
                aria-hidden="true"
                className={`inline-block h-2 w-2 rounded-full border border-[#0B0B0D] ${
                  isBawaal ? "bg-[#FFD100]" : "bg-[#0B0B0D]/25"
                }`}
              />
            </button>

            <div className="hidden sm:block">
              <MagneticButton
                onClick={onOpenContact}
                href={onOpenContact ? undefined : "#contact"}
                className="font-mono-label poster-shadow-sm inline-flex items-center border-2 border-[#0B0B0D] bg-[#FF3B1D] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD100]"
              >
                START A CONVERSATION
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-haspopup="dialog"
              aria-label="Open navigation menu"
              className={`inline-flex h-11 w-11 items-center justify-center border-2 transition-transform active:scale-95 lg:hidden ${
                isBawaal
                  ? "border-[#F4F1EA] bg-[#1C1C21] text-[#F4F1EA]"
                  : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
              }`}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Centered Mobile Navigation Modal */}
      {mobileRendered && (
        <div
          onClick={() => setMobileOpen(false)}
          className={`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/75 p-4 backdrop-blur-sm lg:hidden ${
            mobileVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            ref={mobileModalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-nav-modal-title"
            onClick={(e) => e.stopPropagation()}
            className={`modal-panel poster-shadow flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden border-2 ${
              mobileVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            } ${
              isBawaal
                ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
                : "border-[#0B0B0D] bg-[#FFFFFF] text-[#0B0B0D]"
            }`}
          >
            <div
              className={`flex shrink-0 items-center justify-between border-b-2 px-5 py-4 ${
                isBawaal
                  ? "border-[#FF3B1D]/40 bg-[#0B0B0D]"
                  : "border-[#0B0B0D] bg-[#FFD100]"
              }`}
            >
              <h2
                id="mobile-nav-modal-title"
                className="font-display text-2xl uppercase tracking-wide"
              >
                {SITE_CONFIG.brandName}
              </h2>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="poster-shadow-sm inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D] transition-transform active:scale-95"
              >
                <X className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
              </button>
            </div>

            <nav
              data-lenis-prevent
              aria-label="Mobile navigation"
              className="min-h-0 flex-1 overflow-y-auto p-5"
            >
              <div className="flex flex-col gap-3">
                {visibleNavItems.map((item, idx) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="font-display flex min-h-[44px] items-center justify-between border-b-2 border-current/15 pb-2.5 text-2xl tracking-wide transition-colors active:text-[#FF3B1D]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono-label border border-[#0B0B0D] bg-[#FFD100] px-2 py-0.5 text-xs font-extrabold text-[#0B0B0D]">
                      0{idx + 2}
                    </span>
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenContact?.();
                  }}
                  className="font-mono-label poster-shadow-sm mt-3 inline-flex min-h-[44px] w-full items-center justify-center border-2 border-[#0B0B0D] bg-[#FF3B1D] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D] active:scale-[0.98]"
                >
                  START A CONVERSATION
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
