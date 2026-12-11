"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface FlipTextProps {
  children: string;
  hoverText?: string;
  className?: string;
  delayStepMs?: number;
}

export default function FlipText({
  children,
  hoverText,
  className,
  delayStepMs = 18,
}: FlipTextProps) {
  const [tapped, setTapped] = useState(false);

  if (hoverText && hoverText !== children) {
    return (
      <span
        onClick={() => setTapped((prev) => !prev)}
        className={cn(
          "group relative inline-grid items-center overflow-hidden cursor-pointer select-none align-bottom [perspective:900px] py-[0.14em] -my-[0.14em]",
          className
        )}
        aria-label={`${children} — ${hoverText}`}
      >
        <span
          className={cn(
            "col-start-1 row-start-1 inline-block leading-[1.2] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover:-translate-y-full group-hover:opacity-0 group-hover:blur-[2px]",
            tapped && "-translate-y-full opacity-0 blur-[2px]"
          )}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "col-start-1 row-start-1 inline-block leading-[1.2] translate-y-full opacity-0 blur-[2px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0",
            tapped && "translate-y-0 opacity-100 blur-0"
          )}
        >
          {hoverText}
        </span>
      </span>
    );
  }

  const chars = Array.from(children);

  return (
    <span
      onClick={() => setTapped((prev) => !prev)}
      className={cn(
        "group inline-flex flex-wrap items-baseline cursor-pointer select-none",
        className
      )}
      aria-label={children}
    >
      {chars.map((char, index) => {
        const isSpace = char === " ";
        return (
          <span
            key={`${index}-${char}`}
            aria-hidden="true"
            className="relative inline-block overflow-hidden leading-[1.25] py-[0.08em] -my-[0.08em]"
          >
            <span
              className={cn(
                "inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full",
                tapped && "-translate-y-full"
              )}
              style={{ transitionDelay: `${index * delayStepMs}ms` }}
            >
              {isSpace ? "\u00A0" : char}
            </span>
            <span
              className={cn(
                "absolute inset-0 inline-block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0",
                tapped && "translate-y-0"
              )}
              style={{ transitionDelay: `${index * delayStepMs}ms` }}
            >
              {isSpace ? "\u00A0" : char}
            </span>
          </span>
        );
      })}
    </span>
  );
}
