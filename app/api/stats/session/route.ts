import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WatchSession, { IWatchSession } from "@/models/WatchSession";

/**
 * Returns the most recent active scroll session per platform (the latest
 * sessionId's aggregated count + duration), for the "Current Session" card.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const platforms = ["instagram", "youtube"] as const;
  const result: Record<string, { count: number; durationSeconds: number; sessionId: string | null }> = {};

  for (const platform of platforms) {
    const latest = await WatchSession.findOne({ userId: session.userId, platform })
      .sort({ endedAt: -1 })
      .lean<IWatchSession>();

    if (!latest) {
      result[platform] = { count: 0, durationSeconds: 0, sessionId: null };
      continue;
    }

    const rows = await WatchSession.find({
      userId: session.userId,
      platform,
      sessionId: latest.sessionId,
    }).lean<IWatchSession[]>();

    const durationSeconds = rows.reduce((sum, r) => sum + r.watchDuration, 0);
    result[platform] = { count: rows.length, durationSeconds, sessionId: latest.sessionId };
  }

  return NextResponse.json(result);
}
