import { Star } from "lucide-react";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import User, { IUser } from "@/models/User";
import { computeWellbeingScore } from "@/lib/scoring";
import { toLocalDateKey } from "@/lib/tracking";
import { StatCard } from "@/components/dashboard/StatCard";
import { ScoreRing } from "@/components/dashboard/ScoreRing";
import { CurrentSessionCard } from "@/components/dashboard/CurrentSessionCard";
import { LimitWarning } from "@/components/dashboard/LimitWarning";
import { WeeklyChart } from "@/components/charts/WeeklyChart";
import { PlatformSplit } from "@/components/charts/PlatformSplit";
import { Card } from "@/components/ui/card";


export default async function DashboardPage() {
  const session = await getSession();
  let totals = {
    instagramReels: 0,
    youtubeShorts: 0,
    totalViews: 0,
    totalWatchTime: 0,
    averageWatchTime: 0,
    longestContinuousScrollSeconds: 0,
  };
  let dailyLimit = 150;
  let dbError = false;

  if (session) {
    try {
      await connectDB();
      const date = toLocalDateKey(new Date());
      const [stats, user] = await Promise.all([
        DailyStats.findOne({ userId: session.userId, date }).lean<IDailyStats>(),
        User.findById(session.userId).lean<IUser>(),
      ]);
      if (stats) totals = { ...totals, ...stats };
      if (user) dailyLimit = user.settings?.dailyLimit ?? 150;
    } catch {
      dbError = true;
    }
  }

  const { score, rating } = computeWellbeingScore({
    totalViews: totals.totalViews,
    totalWatchTimeSeconds: totals.totalWatchTime,
    longestContinuousScrollSeconds: totals.longestContinuousScrollSeconds,
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-mist-100">{greeting} 👋</h1>
        <p className="mt-1 text-sm text-mist-400">Here&apos;s your scrolling activity today.</p>
      </div>

      {dbError && (
        <Card className="border-signal-coral/30 text-sm text-mist-300">
          Couldn&apos;t reach MongoDB, so today&apos;s numbers below start at zero. Check MONGODB_URI in
          .env.local and that your MongoDB instance is running, then refresh.
        </Card>
      )}

      <LimitWarning initialTotal={totals.totalViews} dailyLimit={dailyLimit} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Reels & Shorts" iconName="flame" initialValue={totals.totalViews} accent="#8B7CF6" />
        <StatCard label="YouTube Shorts" iconName="play" initialValue={totals.youtubeShorts} accent="#8B7CF6" platformFilter="youtube" />
        <StatCard label="Instagram Reels" iconName="flame" initialValue={totals.instagramReels} accent="#E8664F" platformFilter="instagram" />
        <StatCard
          label="Total Screen Time"
          iconName="clock"
          initialValue={totals.totalWatchTime}
          accent="#4FD1A5"
          formatType="watch"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-mist-100">Weekly Activity</h3>
            <div className="flex items-center gap-3 text-xs text-mist-400">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-signal-coral" /> Reels</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-signal-violet" /> Shorts</span>
            </div>
          </div>
          <div className="mt-4">
            <WeeklyChart />
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center text-center">
          <Star size={16} className="text-signal-amber mb-2" />
          <h3 className="font-display text-base font-semibold text-mist-100">Wellbeing Score</h3>
          <div className="mt-3">
            <ScoreRing score={score} rating={rating} />
          </div>
          <p className="mt-3 text-sm text-mist-300">Rating: <span className="font-medium">{rating}</span></p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h3 className="font-display text-base font-semibold text-mist-100">Instagram vs YouTube</h3>
          <PlatformSplit instagramReels={totals.instagramReels} youtubeShorts={totals.youtubeShorts} />
        </Card>
        <div className="lg:col-span-2">
          <CurrentSessionCard />
        </div>
      </div>
    </div>
  );
}