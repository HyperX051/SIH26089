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
        ? "bg-[#2F5D50] text-[#F6F4EF] border-[#2F5D50]/30 hover:bg-[#264D42] dark:bg-[#3A7262] dark:text-white dark:hover:bg-[#448472]"
        : "bg-[#FFFDF9]/75 dark:bg-neutral-800/75 text-[#1E2421] dark:text-neutral-100 border-[#E5DFD3] dark:border-white/[0.12] hover:bg-[#FFFDF9] dark:hover:bg-neutral-800";

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full border font-medium",
          "backdrop-blur-xl transition-all duration-200 active:scale-[0.97]",
          "shadow-[0_2px_12px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.5)]",
          "dark:shadow-[0_4px_16px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]",
          "disabled:pointer-events-none disabled:opacity-50",
          sizeClasses,
          materialClasses,
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";
