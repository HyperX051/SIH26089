"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface FixNowLogoProps {
  className?: string;
  showText?: boolean;
  suffix?: string;
}

export default function FixNowLogo({
  className,
  showText = true,
  suffix,
}: FixNowLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Geometric F mark matching user reference */}
      <svg
        viewBox="0 0 36 36"
        className="w-7 h-7 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Top chamfered bar */}
        <path
          d="M12.5 5H30V11.5H6L12.5 5Z"
          className="fill-[#B86B4B] dark:fill-[#C97B59]"
        />
        {/* Vertical stem */}
        <rect
          x="6"
          y="14"
          width="6.5"
          height="17"
          rx="1"
          className="fill-[#B86B4B] dark:fill-[#C97B59]"
        />
        {/* Inner rotated diamond */}
        <rect
          x="19.5"
          y="15.5"
          width="7.2"
          height="7.2"
          rx="1"
          transform="rotate(45 19.5 15.5)"
          className="fill-[#B86B4B] dark:fill-[#C97B59]"
        />
      </svg>
      {showText && (
        <span className="font-semibold text-lg tracking-tight text-[#1E2421] dark:text-[#F6F4EF]">
          FixNow
          {suffix && (
            <span className="ml-1.5 text-sm font-medium text-[#2F5D50] dark:text-[#7FB3A3]">
              {suffix}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
