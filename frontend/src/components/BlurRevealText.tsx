"use client";

import { useEffect, useRef, useState } from "react";

interface BlurRevealTextProps {
  text: string;
  className?: string;
  /** Delay between consecutive words in ms */
  staggerMs?: number;
  /** Initial delay before first word reveals in ms */
  delayMs?: number;
  /** Blur radius in px before revealing */
  blurPx?: number;
  /** Transition duration per word in ms */
  durationMs?: number;
}

/**
 * Word-by-word scroll-triggered blur-to-sharp reveal (matching the smooth
 * frosted-focus entrance feel) while strictly respecting reduced motion.
 */
export function BlurRevealText({
  text,
  className = "",
  staggerMs = 45,
  delayMs = 0,
  blurPx = 10,
  durationMs = 580,
}: BlurRevealTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [useBlur, setUseBlur] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    // Skip expensive per-word CSS blur filters on mobile GPUs for buttery 60fps scrolling
    if (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches) {
      setUseBlur(false);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <span ref={ref} className={`inline ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          style={{
            display: "inline-block",
            filter: useBlur ? (visible ? "blur(0px)" : `blur(${blurPx}px)`) : "none",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0px)" : "translateY(10px)",
            transitionProperty: useBlur ? "filter, opacity, transform" : "opacity, transform",
            transitionDuration: `${durationMs}ms`,
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            transitionDelay: visible ? `${delayMs + idx * staggerMs}ms` : "0ms",
            willChange: visible ? "auto" : useBlur ? "filter, opacity, transform" : "opacity, transform",
          }}
        >
          {word}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}
