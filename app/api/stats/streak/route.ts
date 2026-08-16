import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { DEFAULT_CONFIG } from "@/lib/scoring";

// A "healthy" day is one that lands in the Excellent or Good band.
const HEALTHY_MAX_VIEWS = DEFAULT_CONFIG.viewBands.find((b) => b.label === "Good")!.max;

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const rows = await DailyStats.find({ userId: session.userId }).sort({ date: -1 }).limit(90).lean<IDailyStats[]>();

  let currentStreak = 0;
  for (const r of rows) {
    if (r.totalViews <= HEALTHY_MAX_VIEWS) currentStreak++;
    else break;
  }

  const highestScrollingDay = rows.reduce(
    (max, r) => (r.totalViews > max.totalViews ? r : max),
    { date: "", totalViews: 0 }
  );

  const averageDailyScrolling = rows.length
    ? Math.round(rows.reduce((sum, r) => sum + r.totalViews, 0) / rows.length)
    : 0;

  return NextResponse.json({
    currentStreak,
    healthyMaxViews: HEALTHY_MAX_VIEWS,
    highestScrollingDay: { date: highestScrollingDay.date, views: highestScrollingDay.totalViews },
    averageDailyScrolling,
    daysTracked: rows.length,
  });
}
