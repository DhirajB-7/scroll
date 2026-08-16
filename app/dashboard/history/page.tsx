import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { computeWellbeingScore, ratingColor } from "@/lib/scoring";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function formatWatchTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default async function HistoryPage() {
  const session = await getSession();
  let rows: Array<{
    date: string;
    instagramReels: number;
    youtubeShorts: number;
    totalViews: number;
    totalWatchTime: number;
  }> = [];

  if (session) {
    try {
      await connectDB();
      rows = await DailyStats.find({ userId: session.userId }).sort({ date: -1 }).limit(30).lean<IDailyStats[]>();
    } catch {
      // shown as empty state if DB unreachable
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-mist-100">History</h1>
        <p className="mt-1 text-sm text-mist-400">Your last 30 days of Reels & Shorts activity.</p>
      </div>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-mist-400 py-10">
          No history yet — once you start scrolling with the extension connected, days will appear here.
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => {
            const { score, rating } = computeWellbeingScore({
              totalViews: r.totalViews,
              totalWatchTimeSeconds: r.totalWatchTime,
              longestContinuousScrollSeconds: 0,
            });
            const dateLabel = new Date(r.date).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
            });
            return (
              <Card key={r.date} className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-[120px]">
                  <p className="font-display text-base font-semibold text-mist-100">{dateLabel}</p>
                  <p className="text-xs text-mist-400">Score {score}/100</p>
                </div>
                <div className="flex flex-1 flex-wrap gap-6 text-sm">
                  <Stat label="Instagram Reels" value={r.instagramReels} />
                  <Stat label="YouTube Shorts" value={r.youtubeShorts} />
                  <Stat label="Total" value={r.totalViews} />
                  <Stat label="Watch Time" value={formatWatchTime(r.totalWatchTime)} />
                </div>
                <Badge color={ratingColor(rating)}>{rating}</Badge>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-mist-400">{label}</p>
      <p className="font-medium text-mist-100">{value}</p>
    </div>
  );
}
