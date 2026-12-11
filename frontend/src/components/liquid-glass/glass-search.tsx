"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GlassSearchItem {
  value: string;
  label: string;
  description?: string;
  keywords?: string[];
  layer?: string;
}

export interface GlassSearchLayer {
  value: string;
  label: string;
  icon?: React.ReactNode;
  items?: GlassSearchItem[];
  search?: (query: string, signal: AbortSignal) => Promise<GlassSearchItem[]>;
}

export interface GlassSearchProps {
  label?: string;
  placeholder?: string;
  layers: GlassSearchLayer[];
  limit?: number;
  className?: string;
  onAction?: (item: GlassSearchItem) => void;
}

export function GlassSearch({
  label = "Search",
  placeholder = "Search services, features, or portals...",
  layers,
  limit = 4,
  className,
  onAction,
}: GlassSearchProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [asyncResults, setAsyncResults] = useState<Record<string, GlassSearchItem[]>>({});
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocused(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setAsyncResults({});
      return;
    }

    const controller = new AbortController();
    const asyncLayers = layers.filter((l) => typeof l.search === "function");

    asyncLayers.forEach(async (layer) => {
      if (!layer.search) return;
      try {
        const items = await layer.search(q, controller.signal);
        if (!controller.signal.aborted) {
          setAsyncResults((prev) => ({
            ...prev,
            [layer.value]: items.map((i) => ({ ...i, layer: layer.value })),
          }));
        }
      } catch {
        // aborted or failed
      }
    });

    return () => controller.abort();
  }, [query, layers]);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetLayers = activeLayer
      ? layers.filter((l) => l.value === activeLayer)
      : layers;

    const collected: { layer: GlassSearchLayer; item: GlassSearchItem }[] = [];

    for (const layer of targetLayers) {
      const staticItems = (layer.items ?? []).map((i) => ({
        ...i,
        layer: layer.value,
      }));
      const dynamicItems = asyncResults[layer.value] ?? [];
      const all = [...staticItems, ...dynamicItems];

      const matches = q
        ? all.filter((item) => {
            const haystack = [
              item.label,
              item.description ?? "",
              ...(item.keywords ?? []),
            ]
              .join(" ")
              .toLowerCase();
            return haystack.includes(q);
          })
        : all;

      for (const item of matches) {
        collected.push({ layer, item });
      }
    }

    return collected.slice(0, limit);
  }, [query, layers, activeLayer, asyncResults, limit]);

  const showPanel = focused || query.length > 0;

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-full px-4 h-12",
          "border border-black/[0.08] dark:border-white/[0.12]",
          "bg-white/75 dark:bg-neutral-900/70 backdrop-blur-xl",
          "shadow-[0_4px_20px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.75)]",
          "dark:shadow-[0_6px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.08)]",
          "transition-all duration-200",
          focused && "border-neutral-400 dark:border-neutral-500"
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
        <input
          type="text"
          aria-label={label}
          value={query}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setFocused(true);
          }}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="rounded-full p-1 text-neutral-400 hover:bg-black/5 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Layer droplets & results panel */}
      {showPanel && (
        <div
          className={cn(
            "absolute left-0 right-0 z-50 mt-2.5 rounded-[24px] p-2.5",
            "border border-black/[0.08] dark:border-white/[0.12]",
            "bg-white/88 dark:bg-neutral-900/88 backdrop-blur-2xl",
            "shadow-[0_20px_48px_-12px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.8)]",
            "dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]",
            "animate-in fade-in slide-in-from-top-1 duration-150"
          )}
        >
          {/* Layer chips */}
          <div className="mb-2 flex flex-wrap items-center gap-1.5 px-1">
            <button
              type="button"
              onClick={() => setActiveLayer(null)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                activeLayer === null
                  ? "bg-[#2F5D50] text-[#F6F4EF] dark:bg-[#3A7262] dark:text-white"
                  : "bg-black/[0.04] text-neutral-600 hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-neutral-300"
              )}
            >
              All
            </button>
            {layers.map((layer) => {
              const selected = activeLayer === layer.value;
              return (
                <button
                  key={layer.value}
                  type="button"
                  onClick={() =>
                    setActiveLayer((prev) =>
                      prev === layer.value ? null : layer.value
                    )
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "bg-[#2F5D50] text-[#F6F4EF] dark:bg-[#3A7262] dark:text-white"
                      : "bg-black/[0.04] text-neutral-600 hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-neutral-300"
                  )}
                >
                  {layer.icon}
                  {layer.label}
                </button>
              );
            })}
          </div>

          {/* Results */}
          <div className="space-y-0.5">
            {filteredResults.length > 0 ? (
              filteredResults.map(({ layer, item }) => (
                <button
                  key={`${layer.value}-${item.value}`}
                  type="button"
                  onClick={() => {
                    onAction?.(item);
                    setQuery("");
                    setFocused(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-neutral-500 dark:text-neutral-400 shrink-0">
                      {layer.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {item.label}
                      </p>
                      {item.description && (
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-black/[0.04] dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    {layer.label}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-3 py-4 text-center text-xs text-neutral-500 dark:text-neutral-400">
                No matching services or topics found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
