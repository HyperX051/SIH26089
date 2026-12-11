"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GlassInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: "sm" | "md" | "lg";
  start?: React.ReactNode;
  clearable?: boolean;
  onValueChange?: (value: string) => void;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  (
    {
      className,
      size = "md",
      start,
      clearable = true,
      onValueChange,
      onChange,
      value,
      defaultValue,
      ...props
    },
    ref
  ) => {
    const [internalVal, setInternalVal] = useState<string>(
      String(defaultValue ?? "")
    );
    const currentValue = value !== undefined ? String(value) : internalVal;

    const sizeClasses = {
      sm: "h-9 px-3.5 text-xs",
      md: "h-10 px-4 text-sm",
      lg: "h-12 px-4 text-sm",
    }[size];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) setInternalVal(e.target.value);
      onValueChange?.(e.target.value);
      onChange?.(e);
    };

    const handleClear = () => {
      if (value === undefined) setInternalVal("");
      onValueChange?.("");
    };

    return (
      <div
        className={cn(
          "relative flex items-center gap-2.5 rounded-full border",
          "border-black/[0.08] dark:border-white/[0.12]",
          "bg-white/70 dark:bg-neutral-900/65 backdrop-blur-xl",
          "shadow-[0_2px_12px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.7)]",
          "dark:shadow-[0_4px_16px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.07)]",
          "focus-within:border-neutral-400 dark:focus-within:border-neutral-500 transition-colors",
          sizeClasses,
          className
        )}
      >
        {start && (
          <span className="shrink-0 text-neutral-500 dark:text-neutral-400">
            {start}
          </span>
        )}
        <input
          ref={ref}
          value={currentValue}
          onChange={handleChange}
          className="w-full min-w-0 bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none"
          {...props}
        />
        {clearable && currentValue.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear input"
            className="shrink-0 rounded-full p-1 text-neutral-400 hover:bg-black/5 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }
);

GlassInput.displayName = "GlassInput";

export function GlassInputError({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  if (!children) return null;
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-neutral-300 dark:border-neutral-700",
        "bg-white/85 dark:bg-neutral-900/85 backdrop-blur-md px-3 py-1 text-xs text-neutral-700 dark:text-neutral-300 shadow-sm",
        className
      )}
    >
      {children}
    </div>
  );
}
