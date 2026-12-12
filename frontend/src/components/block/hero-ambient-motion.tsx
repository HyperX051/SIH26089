"use client";

import React, { useEffect, useRef } from "react";

export default function HeroAmbientMotion() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let width = 0;
    let height = 0;
    let isMobile = false;

    const pointer = { x: -1, y: -1, active: false };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      isMobile = width < 768;
      // Cap DPR to 1 on mobile so canvas stays silky-fast without GPU bottlenecks
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: MouseEvent) => {
      if (isMobile) return;
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        pointer.x = nx;
        pointer.y = ny;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onPointerMove, { passive: true });

    let time = 0;
    let lastFrameTime = 0;

    const sampleLuminance = (nx: number, ny: number, t: number) => {
      const b1x = 0.35 + Math.sin(t * 0.55) * 0.22;
      const b1y = 0.42 + Math.cos(t * 0.42) * 0.18;
      const d1 = Math.hypot(nx - b1x, ny - b1y);

      const b2x = 0.68 + Math.cos(t * 0.48) * 0.2;
      const b2y = 0.58 + Math.sin(t * 0.61) * 0.18;
      const d2 = Math.hypot(nx - b2x, ny - b2y);

      const dc = Math.hypot(nx - 0.5, ny - 0.48);
      const wave = 0.5 + 0.5 * Math.sin(dc * 14 - t * 1.4);

      const blob1 = Math.exp(-d1 * d1 * 11);
      const blob2 = Math.exp(-d2 * d2 * 10);

      let lum = blob1 * 0.48 + blob2 * 0.44 + wave * 0.22;

      if (pointer.active) {
        const dp = Math.hypot(nx - pointer.x, ny - pointer.y);
        lum += Math.exp(-dp * dp * 26) * 0.42;
      }

      return Math.min(1, Math.max(0, lum));
    };

    const draw = (now: number) => {
      animationId = requestAnimationFrame(draw);

      // Throttle to ~25fps on mobile, ~60fps on desktop
      const minDelta = isMobile ? 40 : 16;
      if (now - lastFrameTime < minDelta) return;
      lastFrameTime = now;

      time += isMobile ? 0.028 : 0.016;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const dotRgb = isDark ? "214, 199, 178" : "47, 93, 80";

      // Wider dot spacing on mobile = ~50% fewer draw calls
      const spacing = isMobile ? 28 : 20;
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;

      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * spacing;
        const ny = y / Math.max(1, height);

        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const nx = x / Math.max(1, width);

          const lum = sampleLuminance(nx, ny, time);
          const radius = 0.8 + lum * 2.6;
          const alpha = (isDark ? 0.06 : 0.055) + lum * (isDark ? 0.28 : 0.26);

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${dotRgb}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    animationId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onPointerMove);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{
        maskImage: "radial-gradient(ellipse 86% 82% at 50% 48%, rgba(0,0,0,0.95) 28%, transparent 86%)",
        WebkitMaskImage: "radial-gradient(ellipse 86% 82% at 50% 48%, rgba(0,0,0,0.95) 28%, transparent 86%)",
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
