"use client";

import React, { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/liquid-glass";

interface RepairMatch {
  id: string;
  issue: string;
  role: string;
  eta: string;
  basePrice: string;
  badge: string;
}

const REPAIR_MATCHES: RepairMatch[] = [
  {
    id: "plumber",
    issue: "Kitchen pipe leaking",
    role: "Plumber",
    eta: "15 mins",
    basePrice: "₹199",
    badge: "🔧",
  },
  {
    id: "ac",
    issue: "AC blowing warm air",
    role: "AC Technician",
    eta: "22 mins",
    basePrice: "₹399",
    badge: "❄",
  },
  {
    id: "electrician",
    issue: "Main breaker tripping",
    role: "Electrician",
    eta: "12 mins",
    basePrice: "₹199",
    badge: "⚡",
  },
  {
    id: "carpenter",
    issue: "Wooden door hinge loose",
    role: "Carpenter",
    eta: "20 mins",
    basePrice: "₹199",
    badge: "🔨",
  },
  {
    id: "purifier",
    issue: "RO purifier low flow",
    role: "Appliance Pro",
    eta: "18 mins",
    basePrice: "₹199",
    badge: "💧",
  },
  {
    id: "geyser",
    issue: "Geyser not heating",
    role: "Geyser Tech",
    eta: "16 mins",
    basePrice: "₹199",
    badge: "🔥",
  },
];

function TechnicianPortrait({ match }: { match: RepairMatch }) {
  return (
    <div
      key={match.id}
      className="relative flex items-center justify-center w-14 h-14 rounded-2xl border border-white/60 dark:border-white/[0.14] bg-white/60 dark:bg-neutral-800/70 backdrop-blur-xl shadow-[0_4px_14px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.85)] animate-calm-in shrink-0"
    >
      <svg
        viewBox="0 0 64 64"
        className="w-10 h-10 text-neutral-800 dark:text-neutral-100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 24c0-7.5 5.4-13 12-13s12 5.5 12 13" className="fill-neutral-900/10 dark:fill-white/10" />
        <path d="M17 24h30" />
        <circle cx="32" cy="29" r="8" className="fill-white/80 dark:fill-neutral-900" />
        <path d="M16 54c1.5-9.5 7.5-14 16-14s14.5 4.5 16 14" className="fill-neutral-900/10 dark:fill-white/10" />
      </svg>
      <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#B86B4B]/85 backdrop-blur-md text-white dark:bg-[#C97B59]/90 flex items-center justify-center text-[10px] shadow-sm border border-white/70 dark:border-neutral-900">
        {match.badge}
      </span>
    </div>
  );
}

const ITEM_WIDTH = 228;

export default function RepairFlowRibbon() {
  const trackLeftRef = useRef<HTMLDivElement>(null);
  const trackRightRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let offset = 0;
    const totalCycle = REPAIR_MATCHES.length * ITEM_WIDTH;
    const speed = 0.65;

    const tick = () => {
      offset = (offset + speed) % totalCycle;
      const translateX = offset - totalCycle;

      if (trackLeftRef.current) {
        trackLeftRef.current.style.transform = `translate3d(${translateX}px, 0, 0)`;
      }
      if (trackRightRef.current) {
        trackRightRef.current.style.transform = `translate3d(${translateX}px, 0, 0)`;
      }

      const idx = Math.floor((offset / totalCycle) * REPAIR_MATCHES.length) % REPAIR_MATCHES.length;
      setActiveIndex((prev) => (prev !== idx ? idx : prev));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const current = REPAIR_MATCHES[activeIndex];
  const duplicated = [...REPAIR_MATCHES, ...REPAIR_MATCHES, ...REPAIR_MATCHES];

  return (
    <section
      aria-label="Continuous live repair matching stream"
      className="relative isolate w-full py-6 md:py-8"
    >
      <div
        className="relative mx-auto max-w-[1160px] overflow-hidden py-3"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-4">
          {/* Incoming Repair Issues (Liquid Glass pills — visible on BOTH mobile & desktop) */}
          <div className="overflow-hidden">
            <div ref={trackLeftRef} className="flex items-center will-change-transform">
              {duplicated.map((item, i) => (
                <div
                  key={`in-${item.id}-${i}`}
                  style={{ width: `${ITEM_WIDTH}px` }}
                  className="shrink-0 pr-3"
                >
                  <div className="rounded-full border border-white/60 dark:border-white/[0.12] bg-white/50 dark:bg-neutral-900/55 backdrop-blur-xl px-4 py-2.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 truncate shadow-[0_4px_14px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]">
                    “{item.issue}”
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Center Liquid Glass Hub */}
          <div className="relative z-10 flex justify-center px-2">
            <GlassCard className="px-5 py-4 flex items-center gap-4 w-full max-w-[310px] bg-white/65 dark:bg-neutral-900/70">
              <TechnicianPortrait match={current} />
              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F5D50] dark:bg-[#9AC7B9] animate-pulse" />
                    Matched
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#B86B4B] dark:text-[#C97B59]">
                    {current.basePrice}
                  </span>
                </div>
                <p
                  key={current.role}
                  className="mt-1.5 text-base font-semibold text-neutral-900 dark:text-neutral-50 truncate animate-calm-in"
                >
                  {current.role}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                  {current.issue} · {current.eta}
                </p>
              </div>
            </GlassCard>
          </div>

          {/* Outgoing Matched Trades (Liquid Glass tinted pills — visible on BOTH mobile & desktop) */}
          <div className="overflow-hidden">
            <div ref={trackRightRef} className="flex items-center will-change-transform">
              {duplicated.map((item, i) => (
                <div
                  key={`out-${item.id}-${i}`}
                  style={{ width: `${ITEM_WIDTH}px` }}
                  className="shrink-0 pl-3"
                >
                  <div className="rounded-full border border-[#2F5D50]/35 dark:border-[#7FB3A3]/30 bg-[#2F5D50]/75 dark:bg-[#3A7262]/75 backdrop-blur-xl text-[#F6F4EF] dark:text-white px-4 py-2.5 text-xs font-medium truncate shadow-[0_6px_18px_-4px_rgba(47,93,80,0.3),inset_0_1px_1px_rgba(255,255,255,0.4)] flex items-center justify-between gap-2">
                    <span className="truncate">{item.role}</span>
                    <span className="font-mono opacity-85 shrink-0">{item.eta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
