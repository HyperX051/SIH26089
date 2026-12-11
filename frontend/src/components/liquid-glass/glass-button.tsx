"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  material?: "default" | "tinted";
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    { className, size = "md", material = "default", children, ...props },
    ref
  ) => {
    const sizeClasses = {
      sm: "h-9 px-4 text-xs",
      md: "h-10 px-5 text-sm",
      lg: "h-12 px-6 text-sm",
    }[size];

    const materialClasses =
      material === "tinted"
        ? [
            "bg-[#2F5D50]/75 dark:bg-[#3A7262]/75 text-[#F6F4EF] dark:text-white",
            "border-[#2F5D50]/35 dark:border-[#7FB3A3]/35",
            "hover:bg-[#2F5D50]/88 dark:hover:bg-[#3A7262]/90",
            "shadow-[0_6px_20px_-4px_rgba(47,93,80,0.35),inset_0_1px_1px_rgba(255,255,255,0.45)]",
            "dark:shadow-[0_6px_22px_-4px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.25)]",
          ].join(" ")
        : [
            "bg-white/50 dark:bg-neutral-800/55 text-[#1E2421] dark:text-neutral-100",
            "border-white/60 dark:border-white/[0.15]",
            "hover:bg-white/75 dark:hover:bg-neutral-800/80",
            "shadow-[0_4px_16px_-2px_rgba(30,36,33,0.08),inset_0_1px_1px_rgba(255,255,255,0.85)]",
            "dark:shadow-[0_4px_18px_-2px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.12)]",
          ].join(" ");

    return (
      <button
        ref={ref}
        className={cn(
          "relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-full border font-medium",
          "backdrop-blur-xl backdrop-saturate-150 transition-all duration-200 active:scale-[0.97]",
          "disabled:pointer-events-none disabled:opacity-50",
          sizeClasses,
          materialClasses,
          className
        )}
        {...props}
      >
        {/* Subtle liquid glass top specular sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
        />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";
