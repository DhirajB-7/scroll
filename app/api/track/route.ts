import { NextResponse } from "next/server";
import { getBearerToken, resolveUserByExtensionToken } from "@/lib/auth";
import { recordView } from "@/lib/tracking";
import { publish } from "@/lib/events";

/**
 * Receives a single Reel/Short view event from the Chrome extension.
 * Auth: Authorization: Bearer <extensionToken> (see /dashboard/settings).
 */
export async function POST(req: Request) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: "Missing extension token." }, { status: 401 });
  }

  const user = await resolveUserByExtensionToken(token);
  if (!user) {
    return NextResponse.json({ error: "Invalid extension token." }, { status: 401 });
  }

  let body: {
    platform?: "instagram" | "youtube";
    contentId?: string;
    contentUrl?: string;
    startedAt?: string;
    endedAt?: string;
    sessionId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { platform, contentId, contentUrl, startedAt, endedAt, sessionId } = body;
  if (!platform || !contentId || !contentUrl || !startedAt || !endedAt || !sessionId) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (platform !== "instagram" && platform !== "youtube") {
    return NextResponse.json({ error: "Unsupported platform." }, { status: 400 });
  }

  const minViewDurationSeconds = user.settings?.minViewDurationSeconds ?? 2;
  const trackingEnabled =
    platform === "instagram" ? user.settings?.instagramTracking : user.settings?.youtubeTracking;

  if (trackingEnabled === false) {
    return NextResponse.json({ status: "tracking-disabled" });
  }

  const result = await recordView({
    userId: user._id.toString(),
    platform,
    contentId,
    contentUrl,
    startedAt,
    endedAt,
    sessionId,
    minViewDurationSeconds,
  });

  if (result.status === "recorded") {
    const countToday =
      platform === "instagram"
        ? result.dailyStats.instagramReels
        : result.dailyStats.youtubeShorts;

    publish(user._id.toString(), {
      type: "view",
      platform,
      contentId,
      countToday,
      watchDuration: result.watchDuration,
      timestamp: new Date().toISOString(),
    });
  }

  return NextResponse.json({ status: result.status });
}
