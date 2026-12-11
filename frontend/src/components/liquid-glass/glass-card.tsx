"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  live?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, live = false, children, onPointerMove, onPointerLeave, ...props }, ref) => {
    const localRef = useRef<HTMLDivElement>(null);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = localRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--gx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--gy", `${e.clientY - rect.top}px`);
        el.style.setProperty("--go", "1");
      }
      onPointerMove?.(e);
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
      const el = localRef.current;
      if (el) {
        el.style.setProperty("--go", "0");
      }
      onPointerLeave?.(e);
    };

    return (
      <div
        ref={(node) => {
          (localRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn(
          "apple-glass-surface group/card relative overflow-hidden rounded-[24px]",
          "border border-white/65 dark:border-white/[0.14]",
          "bg-[#FFFDF9]/55 dark:bg-neutral-900/50",
          "transition-transform duration-300 ease-[cubic-bezier(0.22,1.28,0.36,1)]",
          live && "will-change-transform",
          className
        )}
        {...props}
      >
        {/* Pointer-tracking Apple Liquid Glass specular sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: "var(--go, 0)",
            background:
              "radial-gradient(240px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.32), transparent 70%)",
          }}
        />
        {children}
      </div>
    );
  }
);

GlassCard.displayName = "GlassCard";
