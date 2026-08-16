"use client";
import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { useLiveTrack } from "@/lib/hooks/useLiveTrack";
import type { TrackEvent } from "@/components/toast/ToastProvider";

type SessionState = { count: number; durationSeconds: number; sessionId: string | null };
type Sessions = { instagram: SessionState; youtube: SessionState };

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

export function CurrentSessionCard() {
  const [sessions, setSessions] = useState<Sessions | null>(null);

  useEffect(() => {
    fetch("/api/stats/session")
      .then((r) => r.json())
      .then(setSessions)
      .catch(() => {});
  }, []);

  const onEvent = useCallback((e: TrackEvent) => {
    if (e.type !== "view") return;
    setSessions((prev) => {
      if (!prev) return prev;
      const key = e.platform;
      const current = prev[key];
      return {
        ...prev,
        [key]: {
          ...current,
          count: current.count + 1,
          durationSeconds: current.durationSeconds + (e.watchDuration ?? 0),
        },
      };
    });
  }, []);
  useLiveTrack(onEvent);

  return (
    <Card>
      <h3 className="font-display text-base font-semibold text-mist-100">Current Session</h3>
      <div className="mt-4 space-y-4">
        <SessionRow emoji="🔥" label="Instagram" unit="Reels" state={sessions?.instagram} />
        <SessionRow emoji="▶️" label="YouTube" unit="Shorts" state={sessions?.youtube} />
      </div>
    </Card>
  );
}

function SessionRow({ emoji, label, unit, state }: { emoji: string; label: string; unit: string; state?: SessionState }) {
  const active = !!state?.sessionId && state.count > 0;
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3.5 py-3">
      <div>
        <p className="text-sm font-medium text-mist-100">
          {emoji} {label}
        </p>
        <p className="text-xs text-mist-400">
          {state ? `${state.count} ${unit}` : "…"} {state ? `· ⏱ ${formatDuration(state.durationSeconds)}` : ""}
        </p>
      </div>
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: active ? "#4FD1A5" : "#2C3348" }}
      />
    </div>
  );
}
