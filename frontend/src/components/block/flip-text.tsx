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
          "group relative inline-grid items-center overflow-hidden cursor-pointer select-none align-top",
          className
        )}
        aria-label={`${children} — ${hoverText}`}
      >
        <span
          className={cn(
            "col-start-1 row-start-1 inline-block leading-[1.25] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover:-translate-y-[120%] group-hover:opacity-0 group-hover:invisible",
            tapped && "-translate-y-[120%] opacity-0 invisible"
          )}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "col-start-1 row-start-1 inline-block leading-[1.25] translate-y-[120%] opacity-0 invisible transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover:translate-y-0 group-hover:opacity-100 group-hover:visible",
            tapped && "translate-y-0 opacity-100 visible"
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
            className="relative inline-block overflow-hidden leading-[1.25]"
          >
            <span
              className={cn(
                "inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[110%]",
                tapped && "-translate-y-[110%]"
              )}
              style={{ transitionDelay: `${index * delayStepMs}ms` }}
            >
              {isSpace ? "\u00A0" : char}
            </span>
            <span
              className={cn(
                "absolute inset-0 inline-block translate-y-[110%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0",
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
