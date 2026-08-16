import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WatchSession, { IWatchSession } from "@/models/WatchSession";
import { Card } from "@/components/ui/card";
import { CurrentSessionCard } from "@/components/dashboard/CurrentSessionCard";
import { LiveActivityFeed } from "@/components/dashboard/LiveActivityFeed";

export default async function SessionsPage() {
  const session = await getSession();
  let recent: IWatchSession[] = [];

  if (session) {
    try {
      await connectDB();
      recent = await WatchSession.find({ userId: session.userId })
        .sort({ endedAt: -1 })
        .limit(25)
        .lean<IWatchSession[]>();
    } catch {
      // empty state if DB unreachable
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-mist-100">Sessions</h1>
        <p className="mt-1 text-sm text-mist-400">Your live and recent scroll sessions.</p>
      </div>

      <CurrentSessionCard />

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Recent activity</h3>
        <LiveActivityFeed
          initial={recent.map((r) => ({
            id: r._id.toString(),
            platform: r.platform,
            contentId: r.contentId,
            watchDuration: r.watchDuration,
            endedAt: r.endedAt.toISOString(),
          }))}
        />
      </Card>
    </div>
  );
}
