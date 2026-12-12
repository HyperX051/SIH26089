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
  { id: "plumb", label: "Plumbing", left: "12%", bottom: "62%", tone: "sage", Icon: Wrench },
  { id: "elec", label: "Electrician", left: "30%", bottom: "74%", tone: "clay", Icon: Zap },
  { id: "ac", label: "AC Repair", left: "50%", bottom: "66%", tone: "sage", Icon: ThermometerSnowflake },
  { id: "carp", label: "Carpentry", left: "70%", bottom: "76%", tone: "clay", Icon: Hammer },
  { id: "paint", label: "Painting", left: "87%", bottom: "60%", tone: "sage", Icon: Paintbrush },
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
        <div className="flex justify-center pb-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-white/65 dark:bg-neutral-900/65 backdrop-blur-xl px-5 py-2.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 shadow-sm">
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

      {/* Cooperative City Pulse Skyline + Highly Visible Trade Pins */}
      <div className="relative w-full h-36 sm:h-44 select-none overflow-hidden">
        {/* Minimalist Neighbourhood House Skyline Silhouette */}
        <svg
          viewBox="0 0 1200 160"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-full text-[#E5DFD3] dark:text-white/[0.08]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 160V118h46V92l34-26 34 26v26h32V74h58v44h38V86l38-30 38 30v32h34V62h72v56h30V96l32-24 32 24v22h42V70h64v48h36V88l36-28 36 28v30h34V68h68v50h36V94l34-24 34 24v24h42V76h58v42h44V160H0z" />
        </svg>

        {/* Visible Glowing Trade Dispatch Pins */}
        <div className="relative max-w-[1160px] mx-auto h-full">
          {SKYLINE_PINS.map(({ id, label, left, bottom, tone, Icon }) => {
            const isSage = tone === "sage";
            return (
              <div
                key={id}
                style={{ left, bottom }}
                className="absolute -translate-x-1/2 flex flex-col items-center group"
              >
                <div className="relative flex items-center justify-center">
                  <span
                    className={`absolute -inset-1.5 rounded-full animate-ping opacity-45 ${
                      isSage
                        ? "bg-[#2F5D50] dark:bg-[#D6C7B2]"
                        : "bg-[#B86B4B] dark:bg-[#C97B59]"
                    }`}
                    style={{ animationDuration: "2.8s" }}
                  />
                  <span
                    className={`relative flex h-10 w-10 items-center justify-center rounded-2xl border shadow-md backdrop-blur-xl transition-transform duration-300 group-hover:-translate-y-1 ${
                      isSage
                        ? "bg-[#2F5D50] text-[#F6F4EF] border-white/40 dark:bg-[#D6C7B2] dark:text-[#121211]"
                        : "bg-[#B86B4B] text-white border-white/40 dark:bg-[#C97B59] dark:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <span className="mt-1.5 hidden sm:inline-block rounded-full bg-white/85 dark:bg-neutral-900/85 border border-[#E5DFD3] dark:border-white/[0.12] px-2.5 py-0.5 text-[10px] font-semibold text-neutral-700 dark:text-neutral-200 shadow-sm">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
