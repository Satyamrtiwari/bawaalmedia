"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [overNavText, setOverNavText] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [data-cursor="interactive"]')
      );
      setActive(interactive);
      setOverNavText(Boolean(target?.closest("header nav a")));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled || !visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 hidden lg:block"
      aria-hidden="true"
    >
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 rounded-full border-2 border-[#FF3B1D] transition-[width,height,margin,opacity] duration-150 ${
          overNavText
            ? "-ml-4 -mt-4 h-8 w-8 opacity-0"
            : active
              ? "-ml-6 -mt-6 h-12 w-12 opacity-60"
              : "-ml-4 -mt-4 h-8 w-8 opacity-90"
        }`}
      />
      <div
        ref={dotRef}
        className={`fixed -ml-1 -mt-1 left-0 top-0 h-2 w-2 rounded-full bg-[#FF3B1D] transition-opacity duration-150 ${
          active || overNavText ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
