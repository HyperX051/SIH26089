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
  { id: "plumb", label: "Plumbing", tone: "sage", offset: "mt-3", Icon: Wrench },
  { id: "elec", label: "Electrician", tone: "clay", offset: "mt-0", Icon: Zap },
  { id: "ac", label: "AC Repair", tone: "sage", offset: "mt-5", Icon: ThermometerSnowflake },
  { id: "carp", label: "Carpentry", tone: "clay", offset: "mt-0", Icon: Hammer },
  { id: "paint", label: "Painting", tone: "sage", offset: "mt-3", Icon: Paintbrush },
];

function WindowPane({ x, y, w = 22, h = 24, lit = false }: { x: number; y: number; w?: number; h?: number; lit?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.5"
        className={
          lit
            ? "fill-[#F4D599] dark:fill-[#D6A35E] stroke-[#8C7F6A] dark:stroke-[#6B6356]"
            : "fill-[#DFD7C8] dark:fill-[#1A1917] stroke-[#9E937E] dark:stroke-[#544E44]"
        }
        strokeWidth="1.2"
      />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} className="stroke-[#8C7F6A]/60 dark:stroke-[#121211]/65" strokeWidth="1" />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} className="stroke-[#8C7F6A]/60 dark:stroke-[#121211]/65" strokeWidth="1" />
    </g>
  );
}

function Tree({ cx, baseY, h = 58 }: { cx: number; baseY: number; h?: number }) {
  const rx = h * 0.34;
  const ry = h * 0.48;
  const cy = baseY - ry - h * 0.22;
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        className="fill-[#E4DDD0] dark:fill-[#181715] stroke-[#9E937E] dark:stroke-[#5E574C]"
        strokeWidth="1.3"
      />
      <line x1={cx} y1={cy + ry * 0.15} x2={cx} y2={baseY} className="stroke-[#9E937E] dark:stroke-[#5E574C]" strokeWidth="1.3" />
      <line x1={cx} y1={cy + ry * 0.2} x2={cx - rx * 0.35} y2={cy - ry * 0.1} className="stroke-[#9E937E] dark:stroke-[#5E574C]" strokeWidth="1.1" />
      <line x1={cx} y1={cy + ry * 0.05} x2={cx + rx * 0.35} y2={cy - ry * 0.2} className="stroke-[#9E937E] dark:stroke-[#5E574C]" strokeWidth="1.1" />
    </g>
  );
}

export default function FixNowFooter() {
  return (
    <footer className="relative w-full border-t border-[#E5DFD3] dark:border-white/[0.08] bg-[#F6F4EF] dark:bg-[#121211] pt-8 sm:pt-12 overflow-hidden">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pb-6 sm:pb-8">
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

      {/* Cooperative City Pulse: Staggered Badges + Detailed Architectural Line-Art Neighbourhood */}
      <div className="relative w-full select-none pt-1">
        {/* Staggered floating trade badges */}
        <div className="relative z-10 max-w-[1160px] mx-auto px-2 sm:px-4 grid grid-cols-5 gap-1 sm:gap-4 items-start">
          {SKYLINE_PINS.map(({ id, label, tone, offset, Icon }) => {
            const isSage = tone === "sage";
            return (
              <div key={id} className={`flex flex-col items-center group ${offset}`}>
                <span
                  className={`flex h-8 w-8 sm:h-12 sm:w-12 items-center justify-center rounded-xl border shadow-md transition-transform duration-300 group-hover:-translate-y-1 ${
                    isSage
                      ? "bg-[#2F5D50] text-[#F6F4EF] border-white/40 dark:bg-[#D6C7B2] dark:text-[#121211] dark:border-white/25"
                      : "bg-[#B86B4B] text-white border-white/40 dark:bg-[#C97B59] dark:text-white dark:border-white/25"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                </span>
                <span className="mt-1.5 sm:mt-2 rounded-full bg-white/85 dark:bg-neutral-900/85 border border-[#D4CBB8] dark:border-white/[0.16] px-1.5 sm:px-3.5 py-0.5 text-[9px] sm:text-[11px] font-medium text-neutral-800 dark:text-neutral-200 shadow-sm whitespace-nowrap">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Detailed Architectural Neighbourhood Line-Art SVG */}
        <div className="relative w-full h-24 sm:h-48 -mt-3 sm:-mt-4">
          <svg
            viewBox="0 0 1440 210"
            preserveAspectRatio="xMidYMax slice"
            className="w-full h-full block"
            aria-hidden="true"
          >
            {/* Background layer buildings */}
            <g className="fill-[#EAE3D5] dark:fill-[#171614] stroke-[#B4AA96] dark:stroke-[#464139]" strokeWidth="1.2">
              <rect x="285" y="55" width="90" height="150" />
              <WindowPane x={298} y={68} w={16} h={18} lit />
              <WindowPane x={324} y={68} w={16} h={18} />
              <WindowPane x={348} y={68} w={16} h={18} />
              <WindowPane x={298} y={96} w={16} h={18} />
              <WindowPane x={324} y={96} w={16} h={18} />

              <polygon points="555,112 615,68 675,112" />
              <rect x="562" y="112" width="106" height="93" />
              <WindowPane x={582} y={124} w={18} h={20} />

              <polygon points="795,108 855,66 915,108" />
              <rect x="802" y="108" width="106" height="97" />
              <WindowPane x={820} y={122} w={18} h={20} />

              <rect x="1062" y="58" width="94" height="147" />
              <WindowPane x={1076} y={72} w={16} h={18} />
              <WindowPane x={1100} y={72} w={16} h={18} />
              <WindowPane x={1126} y={72} w={16} h={18} lit />
              <WindowPane x={1076} y={100} w={16} h={18} />
              <WindowPane x={1126} y={100} w={16} h={18} />

              <polygon points="1272,110 1335,64 1398,110" />
              <rect x="1280" y="110" width="110" height="95" />
            </g>

            {/* Leftmost partial cottage */}
            <g className="fill-[#DED6C6] dark:fill-[#1D1C19] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.4" strokeLinejoin="round">
              <polygon points="-10,122 44,82 98,122" />
              <rect x="0" y="122" width="90" height="83" />
              <WindowPane x={16} y={136} w={18} h={20} />
              <WindowPane x={48} y={136} w={18} h={20} />
            </g>

            {/* House 1: Cottage + Garage (under Plumbing) */}
            <g className="fill-[#DFD7C7] dark:fill-[#1E1D1A] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.5" strokeLinejoin="round">
              {/* Garage wing */}
              <rect x="76" y="142" width="76" height="63" />
              <polygon points="72,142 152,142 152,130 82,130" />
              <rect x="92" y="156" width="44" height="49" />
              <line x1="92" y1="168" x2="136" y2="168" />
              <line x1="92" y1="180" x2="136" y2="180" />
              <line x1="92" y1="192" x2="136" y2="192" />
              {/* Main house */}
              <rect x="172" y="88" width="14" height="24" />
              <rect x="150" y="116" width="128" height="89" />
              <polygon points="142,118 214,68 286,118" />
              <WindowPane x={172} y={132} w={20} h={22} lit />
              <WindowPane x={222} y={132} w={26} h={22} lit />
              <WindowPane x={222} y={166} w={26} h={22} lit />
              <rect x="174" y="168" width="22" height="37" />
            </g>

            {/* House 2: Tall Townhouse (under Electrician) */}
            <g className="fill-[#DFD7C7] dark:fill-[#1E1D1A] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.5" strokeLinejoin="round">
              <rect x="404" y="82" width="122" height="123" />
              <polygon points="396,82 534,82 522,64 408,64" />
              {/* Dormers */}
              <polygon points="418,64 432,50 446,64" />
              <polygon points="484,64 498,50 512,64" />
              <WindowPane x={418} y={96} w={18} h={22} />
              <WindowPane x={456} y={96} w={18} h={22} lit />
              <WindowPane x={494} y={96} w={18} h={22} />
              <WindowPane x={418} y={132} w={18} h={22} />
              <WindowPane x={456} y={132} w={18} h={22} lit />
              <WindowPane x={494} y={132} w={18} h={22} />
              <WindowPane x={418} y={168} w={18} h={22} lit />
              <WindowPane x={494} y={168} w={18} h={22} lit />
              <rect x="454" y="166" width="22" height="39" />
            </g>

            {/* House 3: Center Porch Home (under AC Repair) */}
            <g className="fill-[#DFD7C7] dark:fill-[#1E1D1A] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.5" strokeLinejoin="round">
              <rect x="642" y="120" width="156" height="85" />
              <polygon points="632,120 720,76 808,120" />
              {/* Porch overhang */}
              <polygon points="638,162 746,162 746,154 646,154" />
              <WindowPane x={662} y={128} w={30} h={20} lit />
              <WindowPane x={712} y={128} w={30} h={20} lit />
              <WindowPane x={658} y={170} w={18} h={20} lit />
              <rect x="692" y="170" width="20" height="35" />
              <rect x="748" y="162" width="42" height="43" />
              <line x1="748" y1="175" x2="790" y2="175" />
              <line x1="748" y1="188" x2="790" y2="188" />
            </g>

            {/* House 4: Double-Gable Home (under Carpentry) */}
            <g className="fill-[#DFD7C7] dark:fill-[#1E1D1A] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.5" strokeLinejoin="round">
              <rect x="880" y="96" width="136" height="109" />
              <polygon points="874,96 914,66 954,96" />
              <polygon points="942,96 982,66 1022,96" />
              <WindowPane x={896} y={110} w={20} h={22} />
              <WindowPane x={938} y={110} w={20} h={22} lit />
              <WindowPane x={980} y={110} w={20} h={22} />
              <WindowPane x={896} y={154} w={24} h={24} lit />
              <WindowPane x={976} y={154} w={24} h={24} lit />
              <rect x="938" y="164" width="20" height="41" />
            </g>

            {/* House 5: Family Home + Garage (under Painting) */}
            <g className="fill-[#DFD7C7] dark:fill-[#1E1D1A] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.5" strokeLinejoin="round">
              <rect x="1144" y="106" width="130" height="99" />
              <polygon points="1136,106 1209,62 1282,106" />
              <WindowPane x={1164} y={120} w={24} h={24} lit />
              <WindowPane x={1228} y={120} w={24} h={24} lit />
              <WindowPane x={1164} y={160} w={24} h={24} lit />
              <WindowPane x={1228} y={160} w={24} h={24} lit />
              <rect x="1200" y="166" width="18" height="39" />
              {/* Side Garage */}
              <rect x="1274" y="144" width="70" height="61" />
              <rect x="1288" y="158" width="42" height="47" />
              <line x1="1288" y1="170" x2="1330" y2="170" />
              <line x1="1288" y1="182" x2="1330" y2="182" />
            </g>

            {/* Rightmost partial cottage */}
            <g className="fill-[#DED6C6] dark:fill-[#1D1C19] stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="1.4" strokeLinejoin="round">
              <polygon points="1348,120 1404,80 1456,120" />
              <rect x="1354" y="120" width="96" height="85" />
              <WindowPane x={1376} y={136} w={18} h={20} lit />
              <WindowPane x={1408} y={136} w={18} h={20} />
            </g>

            {/* Rounded Trees between Houses */}
            <Tree cx={370} baseY={205} h={64} />
            <Tree cx={564} baseY={205} h={58} />
            <Tree cx={838} baseY={205} h={62} />
            <Tree cx={1108} baseY={205} h={66} />

            {/* Ground baseline */}
            <line x1="0" y1="205" x2="1440" y2="205" className="stroke-[#9E937E] dark:stroke-[#6B6356]" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </footer>
  );
}
