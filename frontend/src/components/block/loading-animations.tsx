"use client";

import React from 'react';

/**
 * 1. Outreach Radar — concentric sonar pulse for worker dispatch & local shop quoting.
 */
export function OutreachRadarLoader({
  label = 'Contacting nearby verified pros…',
  showChannels = true,
  className = '',
}: {
  label?: string;
  showChannels?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className="relative flex items-center justify-center w-44 h-28">
        <span className="fn-radar-ring fn-radar-1 absolute w-24 h-24 rounded-full border border-[#2F5D50]/60 dark:border-[#D6C7B2]/60" />
        <span className="fn-radar-ring fn-radar-2 absolute w-24 h-24 rounded-full border border-[#2F5D50]/50 dark:border-[#D6C7B2]/50" />
        <span className="fn-radar-ring fn-radar-3 absolute w-24 h-24 rounded-full border border-[#B86B4B]/45 dark:border-[#C98263]/45" />
        <span className="relative z-10 flex items-center justify-center w-11 h-11 rounded-full bg-[#2F5D50] dark:bg-[#D6C7B2] text-white dark:text-[#121211] text-xs font-semibold shadow-sm">
          AI
        </span>
        {showChannels && (
          <>
            <span className="fn-node-bob-1 absolute top-1 left-2 px-2.5 py-0.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-white/85 dark:bg-[#1C1C1A]/85 backdrop-blur-md text-[11px] font-medium text-[#1E2421] dark:text-[#F6F4EF] shadow-xs">
              Call
            </span>
            <span className="fn-node-bob-2 absolute top-1 right-2 px-2.5 py-0.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-white/85 dark:bg-[#1C1C1A]/85 backdrop-blur-md text-[11px] font-medium text-[#1E2421] dark:text-[#F6F4EF] shadow-xs">
              SMS
            </span>
            <span className="fn-node-bob-3 absolute bottom-0 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-white/85 dark:bg-[#1C1C1A]/85 backdrop-blur-md text-[11px] font-medium text-[#1E2421] dark:text-[#F6F4EF] shadow-xs">
              Email
            </span>
          </>
        )}
      </div>
      {label && (
        <p className="mt-2.5 text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {label}
        </p>
      )}
    </div>
  );
}

/**
 * 2. Kinetic Wave — harmonic equalizer bars for OCR scanning & AI analysis.
 */
export function KineticWaveLoader({
  label = 'Running OCR & price check…',
  compact = false,
  className = '',
}: {
  label?: string;
  compact?: boolean;
  className?: string;
}) {
  const heights = compact
    ? [12, 20, 26, 18, 24, 16, 12]
    : [18, 28, 38, 46, 34, 44, 32, 24, 18];
  const delays = compact
    ? [0, 0.12, 0.24, 0.36, 0.24, 0.12, 0]
    : [0, 0.12, 0.24, 0.36, 0.48, 0.36, 0.24, 0.12, 0];

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className={`flex items-center justify-center gap-1.5 ${compact ? 'h-8' : 'h-14'}`}>
        {heights.map((h, i) => (
          <span
            key={i}
            className={`fn-wave-bar w-1.5 rounded-full ${
              i === Math.floor(heights.length / 2)
                ? 'bg-[#B86B4B] dark:bg-[#C98263]'
                : 'bg-[#2F5D50] dark:bg-[#D6C7B2]'
            }`}
            style={{ height: `${h}px`, animationDelay: `${delays[i]}s` }}
          />
        ))}
      </div>
      {label && (
        <p className="mt-2 text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {label}
        </p>
      )}
    </div>
  );
}

/**
 * 3. Orbital Arcs — precision counter-rotating dual-ring loader for inline actions & modals.
 */
export function OrbitalArcsLoader({
  size = 44,
  label,
  className = '',
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={`inline-flex flex-col items-center justify-center gap-2 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r="28"
          className="stroke-black/10 dark:stroke-white/15"
          strokeWidth="3.5"
        />
        <g className="fn-spin-cw">
          <circle
            cx="40"
            cy="40"
            r="28"
            className="fn-arc-dash stroke-[#2F5D50] dark:stroke-[#D6C7B2]"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="140"
          />
        </g>
        <g className="fn-spin-ccw">
          <circle
            cx="40"
            cy="40"
            r="18"
            className="stroke-[#B86B4B] dark:stroke-[#C98263]"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="36 80"
          />
        </g>
      </svg>
      {label && (
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * 4. Shimmer Card — content-shaped skeleton card with diagonal light sweep.
 */
export function ShimmerCardLoader({
  rows = 1,
  className = '',
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-[#E5DFD3] dark:border-white/[0.10] bg-white/60 dark:bg-[#1C1C1A]/60 p-4 space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="fn-shimmer w-10 h-10 rounded-full bg-[#E5DFD3]/80 dark:bg-white/[0.08] shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="fn-shimmer h-3 w-2/3 rounded-full bg-[#E5DFD3]/80 dark:bg-white/[0.08]" />
              <div className="fn-shimmer h-2.5 w-1/2 rounded-full bg-[#E5DFD3]/60 dark:bg-white/[0.06]" />
            </div>
          </div>
          <div className="fn-shimmer h-9 w-full rounded-xl bg-[#E5DFD3]/60 dark:bg-white/[0.06]" />
        </div>
      ))}
    </div>
  );
}

/**
 * 5. Step Relay — 3-stage progress track (Request -> Compare -> Booked).
 */
export function StepRelayLoader({
  steps = ['Request', 'Compare', 'Booked'],
  activeStep = 1,
  className = '',
}: {
  steps?: [string, string, string];
  activeStep?: 0 | 1 | 2;
  className?: string;
}) {
  const fillWidth = activeStep === 0 ? '18%' : activeStep === 1 ? '55%' : '100%';
  return (
    <div className={`w-full max-w-xs mx-auto px-2 ${className}`}>
      <div className="relative flex items-center justify-between">
        <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-1 rounded-full bg-[#E5DFD3] dark:bg-white/[0.12] overflow-hidden">
          <div
            className="fn-relay-bar h-full rounded-full bg-[#2F5D50] dark:bg-[#D6C7B2] transition-all duration-500"
            style={{ width: fillWidth }}
          />
        </div>
        {steps.map((label, idx) => {
          const isCurrent = idx === activeStep;
          const isDone = idx <= activeStep;
          return (
            <span
              key={label}
              className={`relative z-10 w-3.5 h-3.5 rounded-full ring-4 ring-[#F6F4EF] dark:ring-[#121211] transition-transform ${
                idx === 2 && isDone
                  ? 'bg-[#B86B4B] dark:bg-[#C98263]'
                  : isDone
                  ? 'bg-[#2F5D50] dark:bg-[#D6C7B2]'
                  : 'bg-[#E5DFD3] dark:bg-white/20'
              } ${isCurrent ? 'fn-relay-pulse scale-110' : ''}`}
            />
          );
        })}
      </div>
      <div className="mt-2.5 flex justify-between text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
        {steps.map((label, idx) => (
          <span
            key={label}
            className={
              idx <= activeStep ? 'text-[#1E2421] dark:text-[#F6F4EF] font-semibold' : ''
            }
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
