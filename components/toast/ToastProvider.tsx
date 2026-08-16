"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type TrackEvent = {
  type: "view" | "session-update";
  platform: "instagram" | "youtube";
  contentId: string;
  countToday: number;
  watchDuration?: number;
  timestamp: string;
};

/** Custom DOM event name other components can subscribe to for live counter updates. */
export const TRACK_EVENT_NAME = "scrolltrack:track";

type ToastItem = TrackEvent & { id: string };

/**
 * Owns the single SSE connection to /api/stream, re-broadcasts every event
 * on `window` (so stat cards anywhere in the tree can listen without prop
 * drilling), and renders the floating "Reel #N watched" toast stack.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [connected, setConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  useEffect(() => {
    const es = new EventSource("/api/stream");
    esRef.current = es;

    es.addEventListener("connected", () => setConnected(true));

    es.addEventListener("track", (e) => {
      const data = JSON.parse((e as MessageEvent).data) as TrackEvent;
      window.dispatchEvent(new CustomEvent(TRACK_EVENT_NAME, { detail: data }));

      if (data.type !== "view") return;
      const id = `${data.platform}-${data.contentId}-${data.timestamp}`;
      setToasts((t) => [...t, { ...data, id }].slice(-4));
      setTimeout(() => dismiss(id), 3800);
    });

    es.onerror = () => setConnected(false);

    return () => es.close();
  }, [dismiss]);

  return (
    <>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="glass pointer-events-auto flex items-center gap-2.5 rounded-full px-4 py-2.5 shadow-glow"
            >
              <span className="text-lg leading-none">
                {t.platform === "instagram" ? "🔥" : "▶️"}
              </span>
              <span className="text-sm font-medium text-mist-100">
                {t.platform === "instagram" ? "Instagram Reel" : "YouTube Short"} #{t.countToday} watched
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div
        className="fixed bottom-4 right-4 z-[90] flex items-center gap-1.5 rounded-full bg-ink-800/80 px-3 py-1.5 text-xs text-mist-400 backdrop-blur"
        title={connected ? "Live updates connected" : "Reconnecting…"}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: connected ? "#4FD1A5" : "#E8664F" }}
        />
        {connected ? "Live" : "Reconnecting"}
      </div>
    </>
  );
}
