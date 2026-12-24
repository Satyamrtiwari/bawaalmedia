"use client";

import { useEffect, useRef } from "react";

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  shape: "rect" | "ribbon" | "circle";
  life: number;
  maxLife: number;
}

const COLORS = [
  "#FF3B1D", // Vermilion Red
  "#FF2A85", // Pop Pink
  "#0057FF", // Electric Blue
  "#F4F1EA", // Warm Paper White
  "#0B0B0D", // Signal Ink Black
  "#FFFFFF", // Crisp White
  "#FF9F1C", // Warm Amber
] as const;

/**
 * Lightweight, dependency-free party-popper confetti burst shooting diagonally
 * upward from the bottom-left corner on mount/refresh (Candy Crush celebration feel).
 */
export function ConfettiBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const viewW = canvas.width / dpr;
    const viewH = canvas.height / dpr;
    const originX = 16;
    const originY = viewH - 12;

    const pieces: ConfettiPiece[] = [];
    const count = viewW < 640 ? 55 : 95;

    for (let i = 0; i < count; i++) {
      // Shoot upward-right between ~22deg and ~78deg from horizontal
      const angleDeg = 22 + Math.random() * 58;
      const angle = (angleDeg * Math.PI) / 180;
      const power = (viewW < 640 ? 7.5 : 10.5) + Math.random() * (viewW < 640 ? 9 : 14);
      const shapeRoll = Math.random();
      const shape: ConfettiPiece["shape"] =
        shapeRoll < 0.55 ? "rect" : shapeRoll < 0.85 ? "ribbon" : "circle";

      pieces.push({
        x: originX + Math.random() * 24,
        y: originY - Math.random() * 16,
        vx: Math.cos(angle) * power,
        vy: -Math.sin(angle) * power,
        w: shape === "ribbon" ? 16 + Math.random() * 10 : 7 + Math.random() * 7,
        h: shape === "ribbon" ? 4 + Math.random() * 3 : 5 + Math.random() * 6,
        color: COLORS[i % COLORS.length] ?? "#FF3B1D",
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.28,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.12,
        shape,
        life: 0,
        maxLife: 135 + Math.floor(Math.random() * 75),
      });
    }

    const gravity = 0.22;
    const drag = 0.985;

    const tick = () => {
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (const p of pieces) {
        if (p.life >= p.maxLife) continue;
        alive++;

        p.life += 1;
        p.vx *= drag;
        p.vy = p.vy * drag + gravity;
        p.x += p.vx + Math.sin(p.tilt) * 0.65;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tilt += p.tiltSpeed;

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.tilt) || 0.2);
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    const startTimer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(tick);
    }, 150);

    return () => {
      window.clearTimeout(startTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
}
