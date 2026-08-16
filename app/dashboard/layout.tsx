import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DailyStats, { IDailyStats } from "@/models/DailyStats";
import { computeWellbeingScore } from "@/lib/scoring";
import { toLocalDateKey } from "@/lib/tracking";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { ToastProvider } from "@/components/toast/ToastProvider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  let score = 100;

  if (session) {
    try {
      await connectDB();
      const date = toLocalDateKey(new Date());
      const stats = await DailyStats.findOne({ userId: session.userId, date }).lean<IDailyStats>();
      if (stats) {
        score = computeWellbeingScore({
          totalViews: stats.totalViews,
          totalWatchTimeSeconds: stats.totalWatchTime,
          longestContinuousScrollSeconds: stats.longestContinuousScrollSeconds ?? 0,
        }).score;
      }
    } catch {
      // DB unavailable — dashboard still renders, individual widgets show their own errors.
    }
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <Sidebar score={score} />
        <div className="flex-1 flex flex-col min-w-0">
          <MobileNav />
          <main className="flex-1 px-4 py-6 md:px-8 md:py-8 max-w-[1400px] w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
