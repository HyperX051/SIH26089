"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

export interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  material?: "default" | "tinted";
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    { className, size = "md", material = "default", children, onPointerMove, onPointerLeave, ...props },
    ref
  ) => {
    const localRef = useRef<HTMLButtonElement>(null);

    const sizeClasses = {
      sm: "h-9 px-4 text-xs",
      md: "h-10 px-5 text-sm",
      lg: "h-12 px-6 text-sm",
    }[size];

    const materialClasses =
      material === "tinted"
        ? [
            "bg-[#2F5D50]/78 dark:bg-[#3A7262]/75 text-[#F6F4EF] dark:text-white",
            "border-white/30 dark:border-white/20",
            "hover:bg-[#2F5D50]/88 dark:hover:bg-[#3A7262]/88",
            "shadow-[0_6px_22px_-4px_rgba(47,93,80,0.38),inset_0_1.5px_1px_rgba(255,255,255,0.5),inset_0_-1px_1px_rgba(0,0,0,0.18)]",
            "dark:shadow-[0_8px_26px_-4px_rgba(0,0,0,0.55),inset_0_1.5px_1px_rgba(255,255,255,0.28),inset_0_-1px_1px_rgba(0,0,0,0.3)]",
          ].join(" ")
        : [
            "bg-white/50 dark:bg-neutral-800/50 text-[#1E2421] dark:text-neutral-100",
            "border-white/70 dark:border-white/[0.16]",
            "hover:bg-white/70 dark:hover:bg-neutral-800/72",
            "shadow-[0_4px_18px_-2px_rgba(30,36,33,0.09),inset_0_1.5px_1px_rgba(255,255,255,0.9),inset_0_-1px_1px_rgba(255,255,255,0.25)]",
            "dark:shadow-[0_6px_20px_-2px_rgba(0,0,0,0.48),inset_0_1.5px_1px_rgba(255,255,255,0.2),inset_0_-1px_1px_rgba(255,255,255,0.05)]",
          ].join(" ");

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      const el = localRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--bx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--by", `${e.clientY - rect.top}px`);
        el.style.setProperty("--bo", "1");
      }
      onPointerMove?.(e);
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      const el = localRef.current;
      if (el) {
        el.style.setProperty("--bo", "0");
      }
      onPointerLeave?.(e);
    };

    return (
      <button
        ref={(node) => {
          (localRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn(
          "relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-full border font-medium",
          "backdrop-blur-2xl backdrop-saturate-[180%]",
          "transition-all duration-300 ease-[cubic-bezier(0.22,1.32,0.36,1)] hover:scale-[1.02] active:scale-[0.95]",
          "disabled:pointer-events-none disabled:opacity-50",
          sizeClasses,
          materialClasses,
          className
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: "var(--bo, 0)",
            background:
              "radial-gradient(110px circle at var(--bx, 50%) var(--by, 50%), rgba(255,255,255,0.38), transparent 70%)",
          }}
        />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";
