import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WatchSession from "@/models/WatchSession";
import mongoose from "mongoose";
import { toLocalDateKey } from "@/lib/tracking";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const days: string[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(toLocalDateKey(d));
  }

  const rows = await WatchSession.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(session.userId), date: { $in: days } } },
    { $group: { _id: { date: "$date", sessionId: "$sessionId" } } },
    { $group: { _id: "$_id.date", sessions: { $sum: 1 } } },
  ]);

  const byDate = new Map(rows.map((r) => [r._id as string, r.sessions as number]));
  const data = days.map((date) => ({
    date,
    label: new Date(date).toLocaleDateString(undefined, { weekday: "short" }),
    sessions: byDate.get(date) ?? 0,
  }));

  return NextResponse.json({ days: data });
}
