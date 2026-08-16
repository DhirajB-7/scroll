"use client";
import { useState, useCallback } from "react";
import { useLiveTrack } from "@/lib/hooks/useLiveTrack";
import type { TrackEvent } from "@/components/toast/ToastProvider";

type Item = {
  id: string;
  platform: "instagram" | "youtube";
  contentId: string;
  watchDuration: number;
  endedAt: string;
};

export function LiveActivityFeed({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);

  const onEvent = useCallback((e: TrackEvent) => {
    if (e.type !== "view") return;
    setItems((prev) => [
      {
        id: `${e.contentId}-${e.timestamp}`,
        platform: e.platform,
        contentId: e.contentId,
        watchDuration: e.watchDuration ?? 0,
        endedAt: e.timestamp,
      },
      ...prev,
    ].slice(0, 25));
  }, []);
  useLiveTrack(onEvent);

  if (items.length === 0) {
    return <p className="mt-4 text-sm text-mist-400">No activity yet. Once the extension reports a view, it&apos;ll show up here instantly.</p>;
  }

  return (
    <div className="mt-4 divide-y divide-ink-700">
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between py-2.5 text-sm">
          <span className="flex items-center gap-2 text-mist-200">
            {item.platform === "instagram" ? "🔥" : "▶️"}
            {item.platform === "instagram" ? "Instagram Reel" : "YouTube Short"}
            <span className="font-mono text-xs text-mist-400">#{item.contentId.slice(0, 10)}</span>
          </span>
          <span className="text-mist-400">
            {item.watchDuration.toFixed(1)}s · {new Date(item.endedAt).toLocaleTimeString()}
          </span>
        </div>
      ))}
    </div>
  );
}
