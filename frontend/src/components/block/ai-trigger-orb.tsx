"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, X, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

export interface AiTriggerOrbProps {
  onSelectService?: (serviceId: string) => void;
}

const QUICK_PROMPTS = [
  { label: "Kitchen pipe leaking", serviceId: "PLUMBER" },
  { label: "AC blowing warm air", serviceId: "AC_REPAIR" },
  { label: "Power breaker tripping", serviceId: "ELECTRICIAN" },
  { label: "Door hinge repair", serviceId: "CARPENTER" },
];

export default function AiTriggerOrb({ onSelectService }: AiTriggerOrbProps) {
  // Show a brief "what FixNow AI does" intro when the site opens, then collapse to the AI orb
  const [showIntro, setShowIntro] = useState(true);
  const [active, setActive] = useState(false);
  const [rippling, setRippling] = useState(false);
  const [promptText, setPromptText] = useState("");
  const [aiReply, setAiReply] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  const toggleAi = () => {
    setShowIntro(false);
    setRippling(true);
    setTimeout(() => setRippling(false), 650);
    setActive((prev) => !prev);
  };

  const handleQuickPrompt = (label: string, serviceId: string) => {
    setAiReply(`Matched ${label} → Opening booking details...`);
    setTimeout(() => {
      setActive(false);
      setAiReply(null);
      onSelectService?.(serviceId);
    }, 650);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = promptText.trim().toLowerCase();
    if (!q) return;

    let matchedId = "HANDYMAN";
    let matchedName = "Handyman";
    if (q.includes("pipe") || q.includes("leak") || q.includes("plumb") || q.includes("tap")) {
      matchedId = "PLUMBER";
      matchedName = "Plumbing";
    } else if (q.includes("ac") || q.includes("cool") || q.includes("air")) {
      matchedId = "AC_REPAIR";
      matchedName = "AC Repair";
    } else if (q.includes("wire") || q.includes("power") || q.includes("light") || q.includes("mcb") || q.includes("electric")) {
      matchedId = "ELECTRICIAN";
      matchedName = "Electrician";
    } else if (q.includes("door") || q.includes("wood") || q.includes("hinge") || q.includes("carpent")) {
      matchedId = "CARPENTER";
      matchedName = "Carpentry";
    } else if (q.includes("clean") || q.includes("sofa") || q.includes("bath")) {
      matchedId = "CLEANING";
      matchedName = "Deep Cleaning";
    }

    setAiReply(`Recommended: ${matchedName} (transparent base wage + OCR receipt)`);
    setPromptText("");
    if (onSelectService) {
      setTimeout(() => {
        setActive(false);
        setAiReply(null);
        onSelectService(matchedId);
      }, 900);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Initial Auto-Intro Bubble: Explains what FixNow AI does, then collapses into the AI symbol */}
      {showIntro && !active && (
        <GlassCard className="w-[290px] sm:w-[320px] p-4 shadow-xl border border-white/75 dark:border-white/[0.16] bg-[#FFFDF9]/92 dark:bg-neutral-900/92 backdrop-blur-2xl animate-liquid-pour">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2F5D50] dark:text-[#D6C7B2]" />
              <span className="text-xs font-semibold text-[#1E2421] dark:text-[#F6F4EF]">
                FixNow AI Assistant
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowIntro(false)}
              aria-label="Dismiss AI intro"
              className="rounded-full p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="space-y-1.5 text-[11px] text-neutral-600 dark:text-neutral-300">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5D50] dark:text-[#D6C7B2] shrink-0" />
              Matches your issue to the right local trade
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5D50] dark:text-[#D6C7B2] shrink-0" />
              Scans hardware bills via OCR with ₹0 markup
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5D50] dark:text-[#D6C7B2] shrink-0" />
              Verifies before/after repair photos
            </li>
          </ul>
          <button
            type="button"
            onClick={toggleAi}
            className="mt-3 w-full rounded-full bg-[#2F5D50]/12 dark:bg-[#D6C7B2]/15 py-1.5 text-[11px] font-semibold text-[#2F5D50] dark:text-[#D6C7B2] hover:bg-[#2F5D50]/20 transition-colors"
          >
            Try FixNow AI &rarr;
          </button>
        </GlassCard>
      )}

      {/* Expanded Interactive AI Assistant Panel */}
      {active && (
        <GlassCard className="w-[310px] sm:w-[340px] p-4 shadow-2xl border border-white/70 dark:border-white/[0.16] bg-[#FFFDF9]/90 dark:bg-neutral-900/90 backdrop-blur-2xl animate-liquid-pour">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2F5D50] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2F5D50] dark:bg-[#D6C7B2]" />
              </span>
              <span className="text-xs font-semibold tracking-tight text-[#1E2421] dark:text-[#F6F4EF]">
                FixNow AI · Active
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActive(false)}
              aria-label="Close AI assistant"
              className="rounded-full p-1 text-neutral-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mb-3 flex items-center justify-center gap-1 h-7 rounded-2xl bg-[#2F5D50]/8 dark:bg-[#D6C7B2]/10 px-3">
            {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
              <span
                key={bar}
                className="w-1 rounded-full bg-[#2F5D50] dark:bg-[#D6C7B2] animate-pulse"
                style={{
                  height: `${10 + ((bar * 7) % 14)}px`,
                  animationDelay: `${bar * 110}ms`,
                  animationDuration: "900ms",
                }}
              />
            ))}
            <span className="ml-2 text-[11px] font-medium text-[#2F5D50] dark:text-[#D6C7B2]">
              {aiReply || "Describe what needs fixing"}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.serviceId}
                type="button"
                onClick={() => handleQuickPrompt(item.label, item.serviceId)}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD3] dark:border-white/[0.12] bg-white/70 dark:bg-neutral-800/70 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:text-neutral-200 hover:border-[#2F5D50] transition-colors"
              >
                {item.label}
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </button>
            ))}
          </div>

          <form onSubmit={handleAsk} className="flex items-center gap-2">
            <input
              type="text"
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="e.g. Fan making noise..."
              className="flex-1 min-w-0 rounded-full border border-[#E5DFD3] dark:border-white/[0.12] bg-white/80 dark:bg-neutral-800/80 px-3.5 py-2 text-xs text-foreground focus:outline-none focus:border-[#2F5D50]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#2F5D50] text-white px-3.5 py-2 text-xs font-medium hover:bg-[#264D42] transition-colors shrink-0"
            >
              Ask
            </button>
          </form>
        </GlassCard>
      )}

      {/* Floating AI Activation Symbol / Orb */}
      <button
        type="button"
        onClick={toggleAi}
        aria-label="Activate FixNow AI"
        aria-expanded={active}
        className={cn(
          "group relative flex h-13 w-13 items-center justify-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1.32,0.36,1)]",
          "backdrop-blur-2xl backdrop-saturate-[185%] hover:scale-105 active:scale-95",
          active
            ? "bg-[#2F5D50] dark:bg-[#B86B4B] text-[#F6F4EF] border-white/40 shadow-[0_10px_28px_rgba(47,93,80,0.45)]"
            : "bg-[#FFFDF9]/80 dark:bg-neutral-900/80 text-[#2F5D50] dark:text-[#D6C7B2] border-white/80 dark:border-white/[0.18] shadow-[0_8px_24px_rgba(30,36,33,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.9)]"
        )}
      >
        {rippling && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#2F5D50] dark:border-[#9AC7B9] animate-ping"
          />
        )}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-1 rounded-full border border-dashed transition-opacity duration-300",
            active
              ? "border-[#B86B4B]/70 opacity-100 animate-spin"
              : "border-[#2F5D50]/25 opacity-60 group-hover:opacity-100"
          )}
          style={{ animationDuration: "8s" }}
        />
        <Sparkles className={cn("w-5 h-5 transition-transform duration-300", active && "rotate-12 scale-110")} />
      </button>
    </div>
  );
}
