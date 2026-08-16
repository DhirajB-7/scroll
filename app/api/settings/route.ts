import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User, { IUser } from "@/models/User";

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const allowed = [
    "instagramTracking",
    "youtubeTracking",
    "liveToasts",
    "minViewDurationSeconds",
    "dailyLimit",
    "theme",
  ] as const;

  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) update[`settings.${key}`] = body[key];
  }

  await connectDB();
  const user = await User.findByIdAndUpdate(session.userId, { $set: update }, { new: true }).lean<IUser>();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({ settings: user.settings });
}
