"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GlassSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface GlassSelectProps {
  label?: string;
  placeholder?: string;
  options: GlassSelectOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  className?: string;
}

export function GlassSelect({
  label,
  placeholder = "Select an option",
  options,
  value,
  onValueChange,
  className,
}: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div ref={rootRef} className={cn("relative inline-block text-left", className)}>
      {label && (
        <span className="mb-1.5 block px-3 text-xs font-medium text-neutral-600 dark:text-neutral-400">
          {label}
        </span>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-11 min-w-[200px] w-full items-center justify-between gap-3 rounded-full px-4 text-sm font-medium",
          "border border-black/[0.08] dark:border-white/[0.12]",
          "bg-white/75 dark:bg-neutral-900/70 backdrop-blur-xl",
          "text-neutral-900 dark:text-neutral-100",
          "shadow-[0_2px_12px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.7)]",
          "dark:shadow-[0_4px_16px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]",
          "transition-all duration-200 hover:bg-white/90 dark:hover:bg-neutral-800/80"
        )}
      >
        <span className={!selected ? "text-neutral-400 dark:text-neutral-500" : ""}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-neutral-500 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute left-0 right-0 z-50 mt-2 origin-top rounded-[22px] p-1.5",
            "border border-black/[0.08] dark:border-white/[0.12]",
            "bg-white/85 dark:bg-neutral-900/85 backdrop-blur-2xl",
            "shadow-[0_14px_40px_-8px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.75)]",
            "dark:shadow-[0_16px_44px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]",
            "animate-in fade-in zoom-in-95 duration-150"
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={opt.disabled}
                onClick={() => {
                  if (opt.disabled) return;
                  onValueChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl px-3.5 py-2 text-left text-sm transition-colors",
                  opt.disabled
                    ? "cursor-not-allowed opacity-45 text-neutral-400"
                    : "hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-neutral-800 dark:text-neutral-100",
                  isSelected && "bg-black/[0.04] dark:bg-white/[0.06] font-semibold"
                )}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-neutral-700 dark:text-neutral-200" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
