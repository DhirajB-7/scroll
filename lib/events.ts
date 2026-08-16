/**
 * Minimal in-process pub/sub used to push live tracking events to the
 * dashboard over Server-Sent Events (SSE).
 *
 * This lives in memory on the single Next.js dev server process, which is
 * enough for `npm run dev` / a single `next start` instance. If you deploy
 * with multiple server instances, replace this with a shared pub/sub
 * (Redis, Ably, Pusher, etc.) — every call site below is isolated to this
 * file so swapping the implementation doesn't touch the rest of the app.
 */

export type TrackEvent = {
  type: "view" | "session-update";
  platform: "instagram" | "youtube";
  contentId: string;
  countToday: number;
  watchDuration?: number;
  timestamp: string;
};

type Subscriber = (event: TrackEvent) => void;

declare global {
  // eslint-disable-next-line no-var
  var _scrolltrackSubscribers: Map<string, Set<Subscriber>> | undefined;
}

const subscribers: Map<string, Set<Subscriber>> =
  global._scrolltrackSubscribers ?? new Map();
global._scrolltrackSubscribers = subscribers;

export function subscribe(userId: string, fn: Subscriber): () => void {
  if (!subscribers.has(userId)) subscribers.set(userId, new Set());
  subscribers.get(userId)!.add(fn);
  return () => {
    subscribers.get(userId)?.delete(fn);
  };
}

export function publish(userId: string, event: TrackEvent) {
  subscribers.get(userId)?.forEach((fn) => fn(event));
}
