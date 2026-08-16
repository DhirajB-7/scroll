# ScrollTrack — Reels & YouTube Shorts Digital Wellbeing Tracker

ScrollTrack is a two-part app:

1. **Web dashboard** (Next.js 14 App Router + TypeScript + Tailwind + MongoDB) — login,
   live stats, analytics, history, streaks, goals, and settings.
2. **Chrome extension** (Manifest V3) — detects Instagram Reels and YouTube Shorts as you
   scroll and reports each view to the dashboard in real time over SSE.

A normal website can't read another site's tab, so the extension is the piece that
actually watches Instagram/YouTube; the dashboard just displays what the extension reports.

---

## 1. Run the dashboard

```bash
npm install
cp .env.local.example .env.local
```

Edit `.env.local`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/scrolltrack   # or a MongoDB Atlas URI
JWT_SECRET=<any long random string>                  # e.g. openssl rand -base64 32
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

You need a MongoDB instance reachable at that URI — either run one locally
(`mongod`, or `docker run -p 27017:27017 mongo`) or use a free MongoDB Atlas cluster.

Then:

```bash
npm run dev
```

Open http://localhost:3000, register an account, and you'll land on `/dashboard`.

**No separate build step is needed for development.** `npm run dev` is the only command
you need day-to-day.

For a production build: `npm run build && npm run start`.

---

## 2. Connect the Chrome extension

The extension is plain JS/HTML/CSS (no bundler, no build step) so it can be loaded as-is:

1. Go to `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `extension/` folder in this project.
4. In the dashboard, go to **Settings → Browser extension** and copy your extension token.
5. Click the ScrollTrack icon in Chrome's toolbar, paste the token (and confirm the API
   base URL is `http://localhost:3000`), and click **Connect**.

Now open Instagram → Reels or YouTube → Shorts and start scrolling. As you move from one
Reel/Short to the next, ScrollTrack:

- waits until you've stayed on it for at least the configured **minimum view duration**
  (default 2 seconds, changeable in Settings),
- reports the view to `/api/track`,
- pushes it to the open dashboard tab over Server-Sent Events, which shows the floating
  `🔥 Reel #N watched` / `▶️ Short #N watched` toast and bumps every counter live — no
  refresh needed.

If you rebuild/reload the extension after editing its files, click the reload icon on its
card in `chrome://extensions`.

> If you ever want a zip of the extension folder (e.g. to share it), run
> `npm run zip:extension` — this is optional and not needed for local development.

---

## How detection works (and why it's not fake)

- **Content scripts** (`extension/content/instagram.js`, `youtube.js`) run inside the
  Instagram/YouTube tab and read the Reel/Short ID straight from the URL
  (`/reels/<id>` or `/reel/<id>` on Instagram, `/shorts/<id>` on YouTube). Normal posts and
  normal long-form videos never match these patterns, so they're never counted.
- Both sites are single-page apps that often change the URL without a full reload, so
  detection doesn't rely on one signal: it patches `history.pushState`/`replaceState`,
  listens for `popstate` and YouTube's own `yt-navigate-finish` event, and polls every
  800ms as a fallback. If Instagram/YouTube change their markup, only the regexes in
  `instagram.js` / `youtube.js` need updating — the shared detection engine in
  `content/tracker.js` doesn't change.
- A view only counts once the user has stayed on that Reel/Short for the configured
  minimum duration — quick accidental scrolls past a Reel aren't counted.
- The **background service worker** (`extension/background/service-worker.js`) is the only
  part that talks to the network. It posts each view to `/api/track` using your extension
  token, and queues events locally (retrying every minute) if the dashboard is offline, so
  nothing is lost.
- The server enforces the same duplicate protection independently: `WatchSession` has a
  unique index on `(userId, sessionId, contentId)`, so even a duplicate message from the
  content script is silently ignored rather than double-counted.

---

## Project structure

```
scrolltrack/
├── app/
│   ├── login/, register/            # auth pages
│   ├── dashboard/                   # dashboard, analytics, history, sessions, goals, settings
│   └── api/                         # auth, track, stats, settings, SSE stream
├── components/
│   ├── dashboard/                   # stat cards, score ring, session card, limit warning
│   ├── charts/                      # Recharts-based weekly/screen-time/sessions charts
│   ├── toast/                       # live SSE toast provider
│   └── ui/                          # small design-system kit (button, card, input, badge)
├── lib/
│   ├── db.ts                        # Mongoose connection (cached across hot reloads)
│   ├── auth.ts                      # session cookies + extension bearer tokens
│   ├── scoring.ts                   # configurable wellbeing scoring/rating system
│   ├── tracking.ts                  # records a view, enforces threshold + de-dupes
│   └── events.ts                    # in-process pub/sub powering the SSE stream
├── models/
│   ├── User.ts, WatchSession.ts, DailyStats.ts
├── extension/
│   ├── manifest.json
│   ├── background/service-worker.js
│   ├── content/tracker.js, instagram.js, youtube.js
│   └── popup/
├── .env.local.example
└── README.md (this file)
```

---

## Data model

- **User** — name, email, password hash, a per-user `extensionToken` (used by the
  extension instead of cookies, since a MV3 content script/service worker can't reliably
  send `http://localhost:3000` its httpOnly session cookie), and settings.
- **WatchSession** — one row per counted view: `userId, platform, contentId, contentUrl,
  startedAt, endedAt, watchDuration, sessionId, date`. Unique index on
  `(userId, sessionId, contentId)` prevents double-counting.
- **DailyStats** — one row per user per day, incrementally updated as views come in:
  `instagramReels, youtubeShorts, totalViews, totalWatchTime, averageWatchTime`.

## Wellbeing scoring

`lib/scoring.ts` turns today's views, watch time, and longest continuous scroll into a
0–100 score and a rating (Excellent/Good/Moderate/High/Excessive). Every threshold lives in
one `DEFAULT_CONFIG` object — nothing is hard-coded elsewhere in the app — so you can retune
the bands or weights in one place.

## Privacy

The extension only ever sends: **platform, content ID, content URL, watch duration, and a
timestamp**. It never reads passwords, DMs, comments, contacts, or browsing history outside
of Reels/Shorts pages. This is also stated in the dashboard's Settings page.

## Known limitations (by design, for a local-dev project)

- Live updates use a simple in-memory pub/sub (`lib/events.ts`), which works great for
  `npm run dev` / a single `next start` process. For a multi-instance production deployment,
  swap it for Redis pub/sub, Ably, or Pusher — every call site is isolated to that one file.
- MongoDB, JWT signing, and the extension token model are all real and functional, but you
  do need to point `MONGODB_URI` at an actual MongoDB instance (local or Atlas) for anything
  to persist.
