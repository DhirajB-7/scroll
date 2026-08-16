"use client";
import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function ScreenTimeChart() {
  const [data, setData] = useState<{ label: string; minutes: number }[] | null>(null);

  useEffect(() => {
    fetch("/api/stats/weekly")
      .then((r) => r.json())
      .then((d) =>
        setData(d.days.map((x: { label: string; totalWatchTime: number }) => ({ label: x.label, minutes: Math.round(x.totalWatchTime / 60) })))
      )
      .catch(() => setData([]));
  }, []);

  if (!data) return <div className="h-56 animate-pulse rounded-xl bg-white/[0.03]" />;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="watchTimeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4FD1A5" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#4FD1A5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="label" stroke="#8891A7" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#8891A7" fontSize={12} tickLine={false} axisLine={false} width={36} unit="m" />
        <Tooltip contentStyle={{ background: "#171C29", border: "1px solid #2C3348", borderRadius: 10, fontSize: 12 }} />
        <Area type="monotone" dataKey="minutes" stroke="#4FD1A5" strokeWidth={2} fill="url(#watchTimeFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
