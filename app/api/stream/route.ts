import { getSession } from "@/lib/auth";
import { subscribe } from "@/lib/events";

export const dynamic = "force-dynamic";

/**
 * Server-Sent Events stream that pushes live view events to the dashboard
 * as the extension reports them. Authenticated via the web session cookie
 * (this endpoint is only ever called from the dashboard's own origin).
 */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();
  let unsubscribe = () => {};
  let keepAlive: ReturnType<typeof setInterval> | null = null;
  let closed = false;

  const stream = new ReadableStream({
    start(controller) {
      const safeEnqueue = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          // Controller closed between our check and the write (client
          // disconnected mid-tick) — stop this stream instead of throwing.
          closed = true;
          if (keepAlive) clearInterval(keepAlive);
          unsubscribe();
        }
      };

      const send = (event: string, data: unknown) => {
        safeEnqueue(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      send("connected", { ok: true });

      unsubscribe = subscribe(session.userId, (evt) => {
        send("track", evt);
      });

      keepAlive = setInterval(() => {
        safeEnqueue(`: ping\n\n`);
      }, 20000);
    },
    cancel() {
      closed = true;
      if (keepAlive) clearInterval(keepAlive);
      unsubscribe();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}