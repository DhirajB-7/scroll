"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

export function PlatformSplit({ instagramReels, youtubeShorts }: { instagramReels: number; youtubeShorts: number }) {
  const data = [
    { name: "Instagram Reels", value: instagramReels, color: "#E8664F" },
    { name: "YouTube Shorts", value: youtubeShorts, color: "#8B7CF6" },
  ];
  const total = instagramReels + youtubeShorts;

  if (total === 0) {
    return <p className="flex h-52 items-center justify-center text-sm text-mist-400">No views yet today.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" innerRadius={60} outerRadius={85} paddingAngle={3} strokeWidth={0}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ background: "#171C29", border: "1px solid #2C3348", borderRadius: 10, fontSize: 12 }} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          formatter={(v) => <span style={{ color: "#A6AEC0", fontSize: 12 }}>{v}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
