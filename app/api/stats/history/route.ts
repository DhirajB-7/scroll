import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { computeWellbeingScore } from "@/lib/scoring";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? 30), 90);

  await connectDB();
  const rows = await DailyStats.find({ userId: session.userId })
    .sort({ date: -1 })
    .limit(limit)
    .lean<IDailyStats[]>();

  const history = rows.map((r) => {
    const { score, rating } = computeWellbeingScore({
      totalViews: r.totalViews,
      totalWatchTimeSeconds: r.totalWatchTime,
      longestContinuousScrollSeconds: r.longestContinuousScrollSeconds ?? 0,
    });
    return {
      date: r.date,
      instagramReels: r.instagramReels,
      youtubeShorts: r.youtubeShorts,
      totalViews: r.totalViews,
      totalWatchTime: r.totalWatchTime,
      score,
      rating,
    };
  });

  return NextResponse.json({ history });
}
