"use client";

import React from "react";
import Link from "next/link";
import {
  Hammer,
  Paintbrush,
  Receipt,
  ShieldCheck,
  ThermometerSnowflake,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import FixNowLogo from "@/components/block/fixnow-logo";

const SKYLINE_PINS = [
  { id: "plumb", label: "Plumbing", tone: "sage", Icon: Wrench },
  { id: "elec", label: "Electrician", tone: "clay", Icon: Zap },
  { id: "ac", label: "AC Repair", tone: "sage", Icon: ThermometerSnowflake },
  { id: "carp", label: "Carpentry", tone: "clay", Icon: Hammer },
  { id: "paint", label: "Painting", tone: "sage", Icon: Paintbrush },
];

export default function FixNowFooter() {
  return (
    <footer className="relative w-full border-t border-[#E5DFD3] dark:border-white/[0.08] bg-[#F6F4EF] dark:bg-[#121211] pt-12 overflow-hidden">
      <div className="max-w-[1160px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
          <div className="md:col-span-5 space-y-3">
            <FixNowLogo />
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm leading-relaxed">
              Hyper-local, cooperative home services for Tier 2 &amp; Tier 3 cities—built on upfront base wages, OCR-verified material bills, and live arrival tracking.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Platform
              </p>
              <ul className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <li>
                  <a href="#how-it-works" className="hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#pricing-section" className="hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors">
                    Upfront Pricing
                  </a>
                </li>
                <li>
                  <a href="#services-section" className="hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors">
                    Services
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Portals
              </p>
              <ul className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <li>
                  <Link href="/customer/login" className="hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors">
                    Customer Portal
                  </Link>
                </li>
                <li>
                  <Link href="/worker/login" className="hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors">
                    Worker Portal
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors">
                    Admin Cooperative
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 col-span-2 sm:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Trust
              </p>
              <ul className="space-y-2 text-neutral-700 dark:text-neutral-300">
                <li>OTP Verified Closure</li>
                <li>OCR Receipt Audit</li>
                <li>24/7 SOS Dispatch</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Frosted Glass Trust Bar */}
        <div className="flex justify-center pb-8">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border border-[#D8D0C0] dark:border-white/[0.16] bg-white/75 dark:bg-neutral-900/75 backdrop-blur-xl px-5 py-2.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 shadow-sm">
            <span className="inline-flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-[#2F5D50] dark:text-[#D6C7B2]" />
              0% Hidden Markup
            </span>
            <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700">·</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2F5D50] dark:text-[#D6C7B2]" />
              OTP-Verified Closure
            </span>
            <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#B86B4B] dark:text-[#C97B59]" />
              Cooperative Owned
            </span>
          </div>
        </div>
      </div>

      {/* Cooperative City Pulse: Unclipped Aligned Pins + High-Contrast Houses */}
      <div className="relative w-full select-none pt-4">
        {/* Evenly spaced, unclipped trade pin row */}
        <div className="relative z-10 max-w-[1100px] mx-auto px-4 grid grid-cols-5 gap-2 sm:gap-4">
          {SKYLINE_PINS.map(({ id, label, tone, Icon }) => {
            const isSage = tone === "sage";
            return (
              <div key={id} className="flex flex-col items-center group">
                <div className="relative flex items-center justify-center">
                  <span
                    className={`absolute -inset-1.5 rounded-2xl animate-ping opacity-30 ${
                      isSage
                        ? "bg-[#2F5D50] dark:bg-[#D6C7B2]"
                        : "bg-[#B86B4B] dark:bg-[#C97B59]"
                    }`}
                    style={{ animationDuration: "3s" }}
                  />
                  <span
                    className={`relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border shadow-md transition-transform duration-300 group-hover:-translate-y-1 ${
                      isSage
                        ? "bg-[#2F5D50] text-[#F6F4EF] border-white/50 dark:bg-[#D6C7B2] dark:text-[#121211] dark:border-white/25"
                        : "bg-[#B86B4B] text-white border-white/50 dark:bg-[#C97B59] dark:text-white dark:border-white/25"
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                </div>
                <span className="mt-2 rounded-full bg-white/90 dark:bg-neutral-900/90 border border-[#D4CBB8] dark:border-white/[0.16] px-2 sm:px-3 py-0.5 text-[10px] sm:text-[11px] font-semibold text-neutral-800 dark:text-neutral-200 shadow-sm whitespace-nowrap">
                  {label}
                </span>
                {/* Dotted stem connecting badge to rooftop */}
                <span className="h-5 sm:h-7 w-px border-l border-dashed border-[#9E937E] dark:border-[#6B6356]" />
              </div>
            );
          })}
        </div>

        {/* Full-Width High-Contrast Architectural Neighbourhood SVG */}
        <div className="relative w-full h-24 sm:h-32 -mt-2">
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden="true"
          >
            {/* Main neighbourhood silhouettes with crisp roof/wall strokes */}
            <path
              d="M0 160V98h68V64l48-34 48 34v34h44V52h86v46h42V66l52-36 52 36v32h40V46h94v52h44V68l48-34 48 34v30h46V52h92v46h44V66l50-36 50 36v32h44V48h92v50h46V68l48-34 48 34v30h48V56h86v42h44V160H0z"
              className="fill-[#D4CBB8] stroke-[#9E937E] dark:fill-[#23221F] dark:stroke-[#6B6356]"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Warm lit windows across the neighbourhood */}
            <g className="fill-[#F7E8C8] dark:fill-[#D49E54]/80">
              <rect x="98" y="88" width="16" height="20" rx="2" />
              <rect x="122" y="88" width="16" height="20" rx="2" />
              <rect x="232" y="76" width="18" height="22" rx="2" />
              <rect x="262" y="76" width="18" height="22" rx="2" />
              <rect x="372" y="88" width="18" height="22" rx="2" />
              <rect x="402" y="88" width="18" height="22" rx="2" />
              <rect x="510" y="72" width="18" height="22" rx="2" />
              <rect x="542" y="72" width="18" height="22" rx="2" />
              <rect x="656" y="88" width="16" height="20" rx="2" />
              <rect x="684" y="88" width="16" height="20" rx="2" />
              <rect x="794" y="76" width="18" height="22" rx="2" />
              <rect x="824" y="76" width="18" height="22" rx="2" />
              <rect x="932" y="88" width="18" height="22" rx="2" />
              <rect x="962" y="88" width="18" height="22" rx="2" />
              <rect x="1074" y="74" width="18" height="22" rx="2" />
              <rect x="1104" y="74" width="18" height="22" rx="2" />
              <rect x="1216" y="88" width="16" height="20" rx="2" />
              <rect x="1244" y="88" width="16" height="20" rx="2" />
              <rect x="1352" y="80" width="18" height="22" rx="2" />
            </g>
          </svg>
        </div>
      </div>
    </footer>
  );
}
