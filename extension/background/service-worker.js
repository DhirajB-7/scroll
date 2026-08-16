/**
 * Background service worker (Manifest V3).
 *
 * Responsibilities:
 *  - Receives SCROLLTRACK_VIEW messages from content scripts.
 *  - Posts each view to the dashboard's /api/track endpoint using the
 *    extension token stored in chrome.storage.local.
 *  - Queues events in chrome.storage.local when the API is unreachable
 *    (dashboard not running, network blip) and retries them on an alarm,
 *    so views detected while the dashboard is offline aren't lost.
 *  - Tracks a lightweight "Tracking: Active/Inactive" flag for the popup.
 */

const DEFAULT_API_BASE = "https://scroll-u478-ten.vercel.app/";
const QUEUE_KEY = "pendingEvents";
const RETRY_ALARM = "scrolltrack-retry-queue";

async function getConfig() {
  const { apiBase, extensionToken } = await chrome.storage.local.get(["apiBase", "extensionToken"]);
  return { apiBase: apiBase || DEFAULT_API_BASE, extensionToken: extensionToken || null };
}

async function postEvent(event) {
  const { apiBase, extensionToken } = await getConfig();
  if (!extensionToken) throw new Error("not-connected");

  const res = await fetch(`${apiBase}/api/track`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${extensionToken}`,
    },
    body: JSON.stringify(event),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

async function enqueue(event) {
  const { [QUEUE_KEY]: queue = [] } = await chrome.storage.local.get(QUEUE_KEY);
  queue.push(event);
  await chrome.storage.local.set({ [QUEUE_KEY]: queue.slice(-200) });
}

async function flushQueue() {
  const { [QUEUE_KEY]: queue = [] } = await chrome.storage.local.get(QUEUE_KEY);
  if (queue.length === 0) return;

  const remaining = [];
  for (const event of queue) {
    try {
      await postEvent(event);
    } catch {
      remaining.push(event);
    }
  }
  await chrome.storage.local.set({ [QUEUE_KEY]: remaining });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "SCROLLTRACK_VIEW") return;

  (async () => {
    try {
      await postEvent(message.event);
      sendResponse({ ok: true });
    } catch (err) {
      // Dashboard offline / not logged in yet — queue and retry later
      // instead of dropping the view.
      await enqueue(message.event);
      sendResponse({ ok: false, queued: true, error: String(err) });
    }
  })();

  return true; // keep the message channel open for the async response
});

chrome.alarms.create(RETRY_ALARM, { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === RETRY_ALARM) flushQueue();
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ apiBase: DEFAULT_API_BASE });
});
