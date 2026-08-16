"use client";
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function SessionsChart() {
  const [data, setData] = useState<{ label: string; sessions: number }[] | null>(null);

  useEffect(() => {
    fetch("/api/stats/sessions-per-day")
      .then((r) => r.json())
      .then((d) => setData(d.days))
      .catch(() => setData([]));
  }, []);

  if (!data) return <div className="h-56 animate-pulse rounded-xl bg-white/[0.03]" />;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="label" stroke="#8891A7" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#8891A7" fontSize={12} tickLine={false} axisLine={false} width={30} allowDecimals={false} />
        <Tooltip contentStyle={{ background: "#171C29", border: "1px solid #2C3348", borderRadius: 10, fontSize: 12 }} />
        <Line type="monotone" dataKey="sessions" stroke="#E8A23D" strokeWidth={2} dot={{ r: 3, fill: "#E8A23D" }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
