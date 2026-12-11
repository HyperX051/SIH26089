"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  live?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, live = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-[24px] border border-[#E5DFD3] dark:border-white/[0.12]",
          "bg-[#FFFDF9]/75 dark:bg-neutral-900/65 backdrop-blur-xl backdrop-saturate-150",
          "shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.7)]",
          "dark:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]",
          "transition-all duration-300",
          live && "will-change-transform",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = "GlassCard";
