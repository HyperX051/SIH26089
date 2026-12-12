"use client";

import React from "react";
import Link from "next/link";
import FixNowLogo from "@/components/block/fixnow-logo";

export default function FixNowFooter() {
  return (
    <footer className="relative w-full border-t border-[#E5DFD3] dark:border-white/[0.08] bg-[#F6F4EF] dark:bg-[#121211] pt-12 overflow-hidden">
      <div className="max-w-[1160px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10">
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
      </div>

      {/* Giant Edge-to-Edge Wordmark Masked with User's 4 Trade Illustrations */}
      <div className="w-full select-none overflow-hidden pt-2" aria-hidden="true">
        <svg
          viewBox="0 0 1200 260"
          className="w-full h-auto block"
          preserveAspectRatio="xMidYMax slice"
        >
          <defs>
            <clipPath id="fixnow-wordmark-clip">
              <text
                x="600"
                y="245"
                textAnchor="middle"
                fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
                fontWeight="800"
                fontSize="295"
                letterSpacing="-12"
              >
                FixNow
              </text>
            </clipPath>
          </defs>

          <g clipPath="url(#fixnow-wordmark-clip)">
            <image
              href="/images/footer/electrician.jpg"
              x="0"
              y="0"
              width="300"
              height="260"
              preserveAspectRatio="xMidYMid slice"
            />
            <image
              href="/images/footer/painter.png"
              x="300"
              y="0"
              width="300"
              height="260"
              preserveAspectRatio="xMidYMid slice"
            />
            <image
              href="/images/footer/mechanic.png"
              x="600"
              y="0"
              width="300"
              height="260"
              preserveAspectRatio="xMidYMid slice"
            />
            <image
              href="/images/footer/plumber.jpg"
              x="900"
              y="0"
              width="300"
              height="260"
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
        </svg>
      </div>
    </footer>
  );
}
