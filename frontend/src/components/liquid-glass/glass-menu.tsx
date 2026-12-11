"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export function GlassMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <MenuContext.Provider value={{ open, setOpen }}>
      <div ref={rootRef} className="relative inline-block">
        {children}
      </div>
    </MenuContext.Provider>
  );
}

export function GlassMenuTrigger({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;

  return (
    <button
      type="button"
      aria-expanded={ctx.open}
      onClick={() => ctx.setOpen((o) => !o)}
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-full px-3",
        "border border-black/[0.08] dark:border-white/[0.12]",
        "bg-white/70 dark:bg-neutral-900/70 backdrop-blur-xl",
        "text-neutral-800 dark:text-neutral-100",
        "shadow-[0_2px_12px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.7)]",
        "dark:shadow-[0_4px_16px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]",
        "transition-all duration-200 hover:bg-white/90 dark:hover:bg-neutral-800/85 active:scale-95",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function GlassMenuContent({
  children,
  align = "end",
  className,
}: {
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const ctx = useContext(MenuContext);
  if (!ctx || !ctx.open) return null;

  const alignClasses = {
    start: "left-0",
    center: "left-1/2 -translate-x-1/2",
    end: "right-0",
  }[align];

  return (
    <div
      role="menu"
      className={cn(
        "absolute top-full z-50 mt-2 min-w-[210px] rounded-[22px] p-1.5",
        "border border-black/[0.08] dark:border-white/[0.12]",
        "bg-white/85 dark:bg-neutral-900/85 backdrop-blur-2xl",
        "shadow-[0_16px_40px_-8px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.75)]",
        "dark:shadow-[0_18px_48px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]",
        "animate-in fade-in zoom-in-95 duration-150",
        alignClasses,
        className
      )}
    >
      {children}
    </div>
  );
}

export function GlassMenuItem({
  children,
  destructive = false,
  onClick,
  className,
}: {
  children: React.ReactNode;
  destructive?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const ctx = useContext(MenuContext);

  return (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        onClick?.();
        ctx?.setOpen(false);
      }}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-sm font-medium transition-colors",
        destructive
          ? "text-neutral-700 hover:bg-neutral-900/5 dark:text-neutral-300 dark:hover:bg-white/10"
          : "text-neutral-800 hover:bg-black/[0.05] dark:text-neutral-100 dark:hover:bg-white/[0.08]",
        className
      )}
    >
      {children}
    </button>
  );
}

export function GlassMenuSeparator() {
  return <div className="my-1.5 h-px bg-black/[0.07] dark:bg-white/[0.09]" />;
}

export function GlassMenuSub({ children }: { children: React.ReactNode }) {
  const [subOpen, setSubOpen] = useState(false);
  return (
    <div
      className="relative"
      onMouseEnter={() => setSubOpen(true)}
      onMouseLeave={() => setSubOpen(false)}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<any>, { subOpen, setSubOpen })
          : child
      )}
    </div>
  );
}

export function GlassMenuSubTrigger({
  children,
  subOpen,
  setSubOpen,
}: {
  children: React.ReactNode;
  subOpen?: boolean;
  setSubOpen?: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => setSubOpen?.(!subOpen)}
      className="flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left text-sm font-medium text-neutral-800 hover:bg-black/[0.05] dark:text-neutral-100 dark:hover:bg-white/[0.08] transition-colors"
    >
      <span className="flex items-center gap-2.5">{children}</span>
      <ChevronRight className={cn("h-3.5 w-3.5 text-neutral-400 transition-transform", subOpen && "max-sm:rotate-90")} />
    </button>
  );
}

export function GlassMenuSubContent({
  children,
  subOpen,
}: {
  children: React.ReactNode;
  subOpen?: boolean;
}) {
  if (!subOpen) return null;
  return (
    <div
      className={cn(
        "rounded-[18px] p-1.5",
        "sm:absolute sm:top-0 sm:right-full sm:mr-1.5 sm:min-w-[170px] sm:rounded-[20px]",
        "sm:border sm:border-black/[0.08] dark:sm:border-white/[0.12]",
        "sm:bg-white/90 dark:sm:bg-neutral-900/90 sm:backdrop-blur-2xl",
        "sm:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.14)]",
        "max-sm:mt-1 max-sm:ml-3 max-sm:bg-black/[0.03] dark:max-sm:bg-white/[0.05]"
      )}
    >
      {children}
    </div>
  );
}
