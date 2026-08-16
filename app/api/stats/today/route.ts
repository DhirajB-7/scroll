import { NextResponse } from "next/server";
import { resolveUserId } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { computeWellbeingScore } from "@/lib/scoring";
import { toLocalDateKey } from "@/lib/tracking";

// Supports both the dashboard (session cookie) and the extension popup
// (Authorization: Bearer <extensionToken>).
export async function GET(req: Request) {
  const userId = await resolveUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const date = toLocalDateKey(new Date());
  const stats = await DailyStats.findOne({ userId, date }).lean<IDailyStats>();

  const totals = stats ?? {
    instagramReels: 0,
    youtubeShorts: 0,
    totalViews: 0,
    totalWatchTime: 0,
    averageWatchTime: 0,
    longestContinuousScrollSeconds: 0,
  };

  const { score, rating } = computeWellbeingScore({
    totalViews: totals.totalViews,
    totalWatchTimeSeconds: totals.totalWatchTime,
    longestContinuousScrollSeconds: totals.longestContinuousScrollSeconds,
  });

  return NextResponse.json({ date, ...totals, score, rating });
}
