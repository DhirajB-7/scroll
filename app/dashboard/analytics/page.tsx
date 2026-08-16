import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { toLocalDateKey } from "@/lib/tracking";
import { Card } from "@/components/ui/card";
import { WeeklyChart } from "@/components/charts/WeeklyChart";
import { ScreenTimeChart } from "@/components/charts/ScreenTimeChart";
import { SessionsChart } from "@/components/charts/SessionsChart";

function formatWatchTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default async function AnalyticsPage() {
  const session = await getSession();
  let today = { instagramReels: 0, youtubeShorts: 0, totalWatchTime: 0 };

  if (session) {
    try {
      await connectDB();
      const stats = await DailyStats.findOne({
        userId: session.userId,
        date: toLocalDateKey(new Date()),
      }).lean<IDailyStats>();
      if (stats) today = stats;
    } catch {
      // shown as zeros if DB unreachable
    }
  }

  const weekday = new Date().toLocaleDateString(undefined, { weekday: "long" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-mist-100">Analytics</h1>
        <p className="mt-1 text-sm text-mist-400">Your scrolling patterns over the last 7 days.</p>
      </div>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Today · {weekday}</h3>
        <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-mist-400">Reels</p>
            <p className="font-display text-xl font-semibold text-mist-100">{today.instagramReels}</p>
          </div>
          <div>
            <p className="text-mist-400">Shorts</p>
            <p className="font-display text-xl font-semibold text-mist-100">{today.youtubeShorts}</p>
          </div>
          <div>
            <p className="text-mist-400">Time</p>
            <p className="font-display text-xl font-semibold text-mist-100">{formatWatchTime(today.totalWatchTime)}</p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-display text-base font-semibold text-mist-100">Reels & Shorts per day</h3>
          <div className="mt-4">
            <WeeklyChart />
          </div>
        </Card>
        <Card>
          <h3 className="font-display text-base font-semibold text-mist-100">Total screen time</h3>
          <div className="mt-4">
            <ScreenTimeChart />
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Scrolling sessions per day</h3>
        <p className="text-xs text-mist-400">A session is a run of consecutive Reels/Shorts watched without leaving the feed.</p>
        <div className="mt-4">
          <SessionsChart />
        </div>
      </Card>
    </div>
  );
}
