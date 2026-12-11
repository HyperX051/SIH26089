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
  const [sliding, setSliding] = useState(false);

  useEffect(() => {
    const activeIndex = options.findIndex((o) => o.value === value);
    const activeEl = tabRefs.current[activeIndex];
    const containerEl = containerRef.current;
    if (activeEl && containerEl) {
      const containerRect = containerEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setSliding(true);
      setIndicator({
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
      });
      const id = setTimeout(() => setSliding(false), 260);
      return () => clearTimeout(id);
    }
  }, [value, options, size]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "apple-glass-surface relative inline-flex items-center rounded-full p-1",
        "border border-white/65 dark:border-white/[0.14]",
        "bg-white/45 dark:bg-neutral-900/45",
        className
      )}
    >
      {/* Apple Liquid Glass sliding lens with subtle stretch-and-settle */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 rounded-full",
          "bg-white/85 dark:bg-white/[0.14] backdrop-blur-xl",
          "border border-white/80 dark:border-white/25",
          "shadow-[0_3px_12px_rgba(0,0,0,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.2)]",
          "dark:shadow-[0_4px_16px_rgba(0,0,0,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.3)]",
          "transition-all duration-300 ease-[cubic-bezier(0.22,1.32,0.36,1)]"
        )}
        style={{
          left: `${indicator.left}px`,
          width: `${indicator.width}px`,
          opacity: indicator.width > 0 ? 1 : 0,
          transform: sliding ? "scaleX(1.06) scaleY(0.95)" : "scaleX(1) scaleY(1)",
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
              "relative z-10 rounded-full font-medium transition-transform duration-200 active:scale-95 whitespace-nowrap",
              size === "sm" ? "px-3.5 py-1.5 text-xs" : "px-5 py-2 text-sm",
              active
                ? "text-[#2F5D50] dark:text-white font-semibold"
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
