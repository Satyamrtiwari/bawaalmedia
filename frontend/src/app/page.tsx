"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroSection } from "@/components/HeroSection";
import { IntroLoader } from "@/components/IntroLoader";
import { SiteHeader } from "@/components/SiteHeader";
import { TornPosterDivider } from "@/components/TornPosterDivider";
import { SITE_CONFIG, type VisualMode } from "@/data/site-content";

const CustomCursor = dynamic(
  () => import("@/components/CustomCursor").then((m) => m.CustomCursor),
  { ssr: false }
);
const AboutSection = dynamic(
  () => import("@/components/AboutSection").then((m) => m.AboutSection)
);
const WhatWeDoSection = dynamic(
  () => import("@/components/WhatWeDoSection").then((m) => m.WhatWeDoSection)
);
const WhyBawaalSection = dynamic(
  () => import("@/components/WhyBawaalSection").then((m) => m.WhyBawaalSection)
);
const TeamSection = dynamic(
  () => import("@/components/TeamSection").then((m) => m.TeamSection)
);
const FinalCtaSection = dynamic(
  () => import("@/components/FinalCtaSection").then((m) => m.FinalCtaSection)
);
const SiteFooter = dynamic(
  () => import("@/components/SiteFooter").then((m) => m.SiteFooter)
);
const ContactModal = dynamic(
  () => import("@/components/ContactModal").then((m) => m.ContactModal),
  { ssr: false }
);

export default function HomePage() {
  const [mode, setMode] = useState<VisualMode>("marigold");
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
  }, [mode]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    // Use native 60/120Hz touch scrolling on mobile/tablet to eliminate Lenis jitter & lag
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    if (isTouchDevice) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onScrollLock = (e: Event) => {
      const custom = e as CustomEvent<{ locked: boolean }>;
      if (custom.detail?.locked) lenis.stop();
      else lenis.start();
    };
    window.addEventListener("bawaal:scrolllock", onScrollLock);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.removeEventListener("bawaal:scrolllock", onScrollLock);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const handleToggleMode = () => {
    setMode((prev) => (prev === "marigold" ? "bawaal" : "marigold"));
  };

  const isBawaal = mode === "bawaal";

  return (
    <>
      <IntroLoader />
      <CustomCursor />
      <SiteHeader
        mode={mode}
        onToggleMode={handleToggleMode}
        onOpenContact={() => setContactOpen(true)}
      />
      <main>
        <HeroSection mode={mode} onPrimaryCta={() => setContactOpen(true)} />
        <TornPosterDivider
          topColor="#0B0B0D"
          bottomColor={isBawaal ? "#141418" : "#F4F1EA"}
          mode={mode}
        />
        <AboutSection mode={mode} />
        <TornPosterDivider
          topColor={isBawaal ? "#141418" : "#F4F1EA"}
          bottomColor={isBawaal ? "#0B0B0D" : "#FFD100"}
          mode={mode}
        />
        <WhatWeDoSection
          mode={mode}
          onExploreCta={() => setContactOpen(true)}
        />
        {SITE_CONFIG.features.showWhyBawaal && (
          <>
            <TornPosterDivider
              topColor={isBawaal ? "#141418" : "#F4F1EA"}
              bottomColor={isBawaal ? "#0B0B0D" : "#FFD100"}
              mode={mode}
            />
            <WhyBawaalSection mode={mode} />
          </>
        )}
        <TeamSection mode={mode} />
        <TornPosterDivider
          topColor={isBawaal ? "#0B0B0D" : "#F4F1EA"}
          bottomColor={isBawaal ? "#0B0B0D" : "#FFD100"}
          mode={mode}
        />
        <FinalCtaSection
          mode={mode}
          onStartConversation={() => setContactOpen(true)}
        />
      </main>
      <SiteFooter mode={mode} />
      {contactOpen && (
        <ContactModal
          open={contactOpen}
          onClose={() => setContactOpen(false)}
          mode={mode}
        />
      )}
    </>
  );
}
