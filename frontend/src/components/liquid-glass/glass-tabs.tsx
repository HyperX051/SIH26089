"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface GlassTabOption<T extends string = string> {
  value: T;
  label: string;
}

export interface GlassTabsProps<T extends string = string> {
  value: T;
  onValueChange: (value: T) => void;
  options: GlassTabOption<T>[];
  size?: "sm" | "lg";
  className?: string;
  "aria-label"?: string;
}

export function GlassTabs<T extends string = string>({
  value,
  onValueChange,
  options,
  size = "lg",
  className,
  "aria-label": ariaLabel,
}: GlassTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const activeIndex = options.findIndex((o) => o.value === value);
    const activeEl = tabRefs.current[activeIndex];
    const containerEl = containerRef.current;
    if (activeEl && containerEl) {
      const containerRect = containerEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setIndicator({
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
      });
    }
  }, [value, options, size]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex items-center rounded-full p-1",
        "border border-black/[0.08] dark:border-white/[0.12]",
        "bg-white/55 dark:bg-neutral-900/55 backdrop-blur-xl",
        "shadow-[0_2px_16px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.65)]",
        "dark:shadow-[0_4px_20px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)]",
        className
      )}
    >
      {/* Sliding glass lens */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 rounded-full",
          "bg-white/95 dark:bg-neutral-800/95",
          "border border-black/[0.06] dark:border-white/[0.12]",
          "shadow-[0_2px_10px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]",
          "dark:shadow-[0_2px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]",
          "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        )}
        style={{
          left: `${indicator.left}px`,
          width: `${indicator.width}px`,
          opacity: indicator.width > 0 ? 1 : 0,
        }}
      />
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              "relative z-10 rounded-full font-medium transition-colors duration-200 whitespace-nowrap",
              size === "sm" ? "px-3.5 py-1.5 text-xs" : "px-5 py-2 text-sm",
              active
                ? "text-[#2F5D50] dark:text-[#9AC7B9] font-semibold"
                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
