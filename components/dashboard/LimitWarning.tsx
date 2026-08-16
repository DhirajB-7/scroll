"use client";
import { useState, useCallback } from "react";
import { AlertTriangle } from "lucide-react";
import { useLiveTrack } from "@/lib/hooks/useLiveTrack";
import type { TrackEvent } from "@/components/toast/ToastProvider";

export function LimitWarning({ initialTotal, dailyLimit }: { initialTotal: number; dailyLimit: number }) {
  const [total, setTotal] = useState(initialTotal);

  const onEvent = useCallback((e: TrackEvent) => {
    if (e.type === "view") setTotal((t) => t + 1);
  }, []);
  useLiveTrack(onEvent);

  if (dailyLimit <= 0) return null;
  const pct = total / dailyLimit;
  if (pct < 0.8) return null;

  const reached = pct >= 1;

  return (
    <div
      className="flex items-start gap-3 rounded-xl2 border px-4 py-3.5"
      style={{
        borderColor: reached ? "#E23B5C55" : "#E8A23D55",
        backgroundColor: reached ? "#E23B5C14" : "#E8A23D14",
      }}
    >
      <AlertTriangle size={18} style={{ color: reached ? "#E23B5C" : "#E8A23D" }} className="mt-0.5 shrink-0" />
      <p className="text-sm text-mist-200">
        {reached ? (
          <>
            <span className="font-medium">🚨 Daily scrolling limit reached.</span> Consider taking a break.
          </>
        ) : (
          <>
            <span className="font-medium">⚠️ You&apos;ve watched {total} Reels/Shorts today.</span> You&apos;re approaching your daily limit of {dailyLimit}.
          </>
        )}
      </p>
    </div>
  );
}
