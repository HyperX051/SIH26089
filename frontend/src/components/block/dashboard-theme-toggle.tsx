"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export type DashboardScope = "customer" | "worker" | "admin";

export default function DashboardThemeToggle({ scope }: { scope: DashboardScope }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(`fixnow-theme-${scope}`);
    if (saved === "dark" || saved === "light") {
      setTheme(saved);
    }
  }, [scope, setTheme]);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem(`fixnow-theme-${scope}`, next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Toggle ${scope} dark mode`}
      title={mounted && theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md text-neutral-700 dark:text-[#D6C7B2] hover:bg-white dark:hover:bg-neutral-800 transition-colors shrink-0"
    >
      {mounted ? (
        theme === "dark" ? (
          <Sun className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        )
      ) : (
        <span className="w-4 h-4" />
      )}
    </button>
  );
}
