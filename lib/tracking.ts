import { connectDB } from "@/lib/db";
import WatchSession, { Platform } from "@/models/WatchSession";
import DailyStats from "@/models/DailyStats";
import mongoose from "mongoose";

export type RecordViewInput = {
  userId: string;
  platform: Platform;
  contentId: string;
  contentUrl: string;
  startedAt: string; // ISO
  endedAt: string; // ISO
  sessionId: string;
  minViewDurationSeconds: number;
};

export type RecordViewResult =
  | { status: "recorded"; watchDuration: number; dailyStats: Awaited<ReturnType<typeof upsertDailyStats>> }
  | { status: "duplicate" }
  | { status: "below-threshold" };

/**
 * Records a single Reel/Short view, enforcing the minimum-view-duration
 * threshold and relying on the WatchSession unique index
 * (userId + sessionId + contentId) to silently drop duplicate events that
 * the extension might send twice (e.g. a MutationObserver firing more
 * than once for the same navigation).
 */
export async function recordView(
  input: RecordViewInput
): Promise<RecordViewResult> {
  await connectDB();

  const started = new Date(input.startedAt);
  const ended = new Date(input.endedAt);
  const watchDuration = Math.max(0, (ended.getTime() - started.getTime()) / 1000);

  if (watchDuration < input.minViewDurationSeconds) {
    return { status: "below-threshold" };
  }

  const date = toLocalDateKey(ended);

  try {
    await WatchSession.create({
      userId: new mongoose.Types.ObjectId(input.userId),
      platform: input.platform,
      contentId: input.contentId,
      contentUrl: input.contentUrl,
      startedAt: started,
      endedAt: ended,
      watchDuration,
      sessionId: input.sessionId,
      date,
    });
  } catch (err: unknown) {
    if (isDuplicateKeyError(err)) {
      return { status: "duplicate" };
    }
    throw err;
  }

  const dailyStats = await upsertDailyStats(input.userId, date, input.platform, watchDuration);

  return { status: "recorded", watchDuration, dailyStats };
}

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  );
}

export function toLocalDateKey(d: Date): string {
  // YYYY-MM-DD
  return d.toISOString().slice(0, 10);
}

async function upsertDailyStats(
  userId: string,
  date: string,
  platform: Platform,
  watchDuration: number
) {
  const inc: Record<string, number> = {
    totalViews: 1,
    totalWatchTime: watchDuration,
  };
  inc[platform === "instagram" ? "instagramReels" : "youtubeShorts"] = 1;

  const doc = await DailyStats.findOneAndUpdate(
    { userId: new mongoose.Types.ObjectId(userId), date },
    { $inc: inc, $set: { updatedAt: new Date() } },
    { upsert: true, new: true }
  );

  const averageWatchTime = doc.totalViews > 0 ? doc.totalWatchTime / doc.totalViews : 0;
  if (doc.averageWatchTime !== averageWatchTime) {
    doc.averageWatchTime = averageWatchTime;
    await doc.save();
  }

  return doc;
}
