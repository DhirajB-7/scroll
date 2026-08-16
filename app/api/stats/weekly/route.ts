import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { toLocalDateKey } from "@/lib/tracking";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const days: string[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(toLocalDateKey(d));
  }

  const rows = await DailyStats.find({
    userId: session.userId,
    date: { $in: days },
  }).lean<IDailyStats[]>();

  const byDate = new Map(rows.map((r) => [r.date, r]));

  const data = days.map((date) => {
    const r = byDate.get(date);
    return {
      date,
      label: new Date(date).toLocaleDateString(undefined, { weekday: "short" }),
      instagramReels: r?.instagramReels ?? 0,
      youtubeShorts: r?.youtubeShorts ?? 0,
      totalViews: r?.totalViews ?? 0,
      totalWatchTime: r?.totalWatchTime ?? 0,
    };
  });

  return NextResponse.json({ days: data });
}
