"use client";
import { useEffect, useState } from "react";
import { Flame, TrendingUp, Gauge } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Streak = {
  currentStreak: number;
  healthyMaxViews: number;
  highestScrollingDay: { date: string; views: number };
  averageDailyScrolling: number;
  daysTracked: number;
};

export default function GoalsPage() {
  const [streak, setStreak] = useState<Streak | null>(null);
  const [dailyLimit, setDailyLimit] = useState<number>(150);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/stats/streak").then((r) => r.json()).then(setStreak).catch(() => {});
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setDailyLimit(d.user?.settings?.dailyLimit ?? 150))
      .catch(() => {});
  }, []);

  async function saveLimit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyLimit }),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-mist-100">Goals</h1>
        <p className="mt-1 text-sm text-mist-400">Set limits and track your healthy-scrolling streak.</p>
      </div>

      <Card className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-signal-amber/15">
          <Flame className="text-signal-amber" size={24} />
        </div>
        <div>
          <p className="text-sm text-mist-400">Healthy Scroll Streak</p>
          <p className="font-display text-2xl font-semibold text-mist-100">
            🔥 {streak?.currentStreak ?? "…"} days
          </p>
          <p className="text-xs text-mist-400">
            Days with {streak ? `${streak.healthyMaxViews} or fewer` : "few"} views in a row.
          </p>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center gap-2 text-mist-400 text-sm">
            <TrendingUp size={16} /> Highest scrolling day
          </div>
          <p className="mt-2 font-display text-xl font-semibold text-mist-100">
            {streak?.highestScrollingDay.views ?? "—"} views
          </p>
          <p className="text-xs text-mist-400">
            {streak?.highestScrollingDay.date
              ? new Date(streak.highestScrollingDay.date).toLocaleDateString(undefined, { month: "long", day: "numeric" })
              : "No data yet"}
          </p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 text-mist-400 text-sm">
            <Gauge size={16} /> Average daily scrolling
          </div>
          <p className="mt-2 font-display text-xl font-semibold text-mist-100">
            {streak?.averageDailyScrolling ?? "—"} views
          </p>
          <p className="text-xs text-mist-400">Across {streak?.daysTracked ?? 0} tracked days.</p>
        </Card>
      </div>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Daily Reel/Short limit</h3>
        <p className="mt-1 text-sm text-mist-400">
          You&apos;ll see a warning at 80% of this limit, and an alert once you reach it.
        </p>
        <form onSubmit={saveLimit} className="mt-4 flex items-end gap-3">
          <div className="w-40">
            <label className="mb-1.5 block text-xs font-medium text-mist-300">Daily limit</label>
            <Input
              type="number"
              min={1}
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
          {saved && <span className="text-sm text-signal-mint">Saved</span>}
        </form>
      </Card>
    </div>
  );
}
