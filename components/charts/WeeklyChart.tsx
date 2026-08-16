"use client";
import { useEffect, useState, useCallback } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useLiveTrack } from "@/lib/hooks/useLiveTrack";

type Day = {
  date: string;
  label: string;
  instagramReels: number;
  youtubeShorts: number;
  totalViews: number;
  totalWatchTime: number;
};

export function WeeklyChart() {
  const [data, setData] = useState<Day[] | null>(null);

  useEffect(() => {
    fetch("/api/stats/weekly")
      .then((r) => r.json())
      .then((d) => setData(d.days))
      .catch(() => setData([]));
  }, []);

  const onEvent = useCallback((e: { type: string; platform: "instagram" | "youtube" }) => {
    if (e.type !== "view") return;
    setData((prev) => {
      if (!prev || prev.length === 0) return prev;
      const last = { ...prev[prev.length - 1] };
      if (e.platform === "instagram") last.instagramReels += 1;
      else last.youtubeShorts += 1;
      last.totalViews += 1;
      return [...prev.slice(0, -1), last];
    });
  }, []);
  useLiveTrack(onEvent);

  if (!data) {
    return <div className="h-64 animate-pulse rounded-xl bg-white/[0.03]" />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="label" stroke="#8891A7" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#8891A7" fontSize={12} tickLine={false} axisLine={false} width={30} />
        <Tooltip
          contentStyle={{ background: "#171C29", border: "1px solid #2C3348", borderRadius: 10, fontSize: 12 }}
          labelStyle={{ color: "#C7CCDA" }}
        />
        <Bar dataKey="instagramReels" name="Instagram Reels" stackId="a" fill="#E8664F" radius={[0, 0, 4, 4]} />
        <Bar dataKey="youtubeShorts" name="YouTube Shorts" stackId="a" fill="#8B7CF6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
