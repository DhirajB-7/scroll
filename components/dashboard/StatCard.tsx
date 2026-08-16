"use client";
import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Flame, Play, Clock, Star, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useLiveTrack } from "@/lib/hooks/useLiveTrack";
import type { TrackEvent } from "@/components/toast/ToastProvider";

// Client-side icon registry. Server Components can't pass component/function
// references as props to Client Components, so the dashboard page passes an
// `iconName` string instead and this map resolves it locally.
const ICONS: Record<string, LucideIcon> = { flame: Flame, play: Play, clock: Clock, star: Star };

export function StatCard({
  label,
  iconName,
  initialValue,
  suffix,
  accent = "#8B7CF6",
  platformFilter,
  formatType,
}: {
  label: string;
  iconName: keyof typeof ICONS;
  initialValue: number;
  suffix?: string;
  accent?: string;
  /** If set, only live "view" events for this platform bump the number. */
  platformFilter?: "instagram" | "youtube";
  /** Use built-in formatting types instead of passing functions from Server components. */
  formatType?: "watch" | "number";
}) {
  const Icon = ICONS[iconName];
  const [value, setValue] = useState(initialValue);
  const [pulse, setPulse] = useState(false);

  function formatWatchTime(n: number) {
    const h = Math.floor(n / 3600);
    const m = Math.round((n % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  const onEvent = useCallback(
    (e: TrackEvent) => {
      if (e.type !== "view") return;
      if (platformFilter && e.platform !== platformFilter) return;
      setValue((v) => v + 1);
      setPulse(true);
      setTimeout(() => setPulse(false), 500);
    },
    [platformFilter]
  );
  useLiveTrack(onEvent);

  return (
    <Card className="relative overflow-hidden">
      <motion.div
        animate={pulse ? { opacity: [0, 0.15, 0] } : { opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="pointer-events-none absolute inset-0"
        style={{ backgroundColor: accent }}
      />
      <div className="flex items-center justify-between">
        <span className="text-sm text-mist-400">{label}</span>
        <Icon size={16} style={{ color: accent }} />
      </div>
      <motion.p
        key={value}
        initial={{ y: 6, opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="mt-2 font-display text-3xl font-semibold text-mist-100"
      >
        {formatType === "watch" ? formatWatchTime(value) : value}
        {suffix && <span className="ml-1 text-base font-normal text-mist-400">{suffix}</span>}
      </motion.p>
    </Card>
  );
}