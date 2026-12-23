"use client";

import { useEffect } from "react";
import { GlassButton, GlassCard } from "@/components/liquid-glass";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Production error monitoring hook (Sentry / telemetry endpoint)
    if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_SENTRY_DSN) {
      console.error("[FixNow Error Monitor]", {
        message: error.message,
        digest: error.digest,
        dsnConfigured: true,
      });
    } else {
      console.error("[FixNow Boundary]", error);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#121211] flex items-center justify-center p-6 text-[#1E2421] dark:text-[#F6F4EF]">
      <GlassCard className="max-w-md w-full p-8 text-center space-y-4">
        <h2 className="text-xl font-semibold">Something went wrong</h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {error.message || "An unexpected interface error occurred."}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <GlassButton
            size="sm"
            material="tinted"
            className="bg-[#2F5D50] text-white"
            onClick={() => reset()}
          >
            Try Again
          </GlassButton>
          <GlassButton size="sm" onClick={() => (window.location.href = "/")}>
            Go Home
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
