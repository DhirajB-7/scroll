/**
 * Shared Reel/Short detection core, loaded before instagram.js / youtube.js
 * in every matching content script. Exposes `window.ScrollTrackCore`.
 *
 * Detection strategy (deliberately not a single fragile CSS selector):
 *   1. Read the current content ID from the URL via a platform-supplied
 *      `extractId(pathname)` function.
 *   2. Treat an ID change as "the user moved to a new Reel/Short".
 *   3. Track how long the previous ID stayed current; only report it if it
 *      stayed current for at least `minViewDurationSeconds`.
 *   4. Watch for SPA navigation three ways at once, since Instagram/YouTube
 *      often update the URL without a full page load and neither site
 *      guarantees any particular event will fire:
 *        - monkey-patched history.pushState/replaceState
 *        - the browser's own `popstate`
 *        - a low-frequency polling fallback (catches anything the other two miss)
 *
 * If Instagram/YouTube change their URL structure, update ONLY the
 * `extractId`/`isTrackablePage` functions in instagram.js / youtube.js —
 * this file should not need to change.
 */
(function () {
  const POLL_INTERVAL_MS = 800;
  const DEFAULT_MIN_VIEW_SECONDS = 2;

  function nowIso() {
    return new Date().toISOString();
  }

  class ScrollTracker {
    /**
     * @param {"instagram"|"youtube"} platform
     * @param {(pathname: string, href: string) => string|null} extractId
     */
    constructor(platform, extractId) {
      this.platform = platform;
      this.extractId = extractId;
      this.sessionId = crypto.randomUUID();
      this.currentId = null;
      this.startedAt = null;
      this.minViewDurationSeconds = DEFAULT_MIN_VIEW_SECONDS;

      this._loadSettings();
      this._patchHistory();
      window.addEventListener("popstate", () => this._check());
      // YouTube's SPA fires this on every internal navigation.
      window.addEventListener("yt-navigate-finish", () => this._check());
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this._finalizeCurrent();
      });
      setInterval(() => this._check(), POLL_INTERVAL_MS);

      // Initial check once the page has settled.
      setTimeout(() => this._check(), 500);
    }

    async _loadSettings() {
      try {
        const { minViewDurationSeconds } = await chrome.storage.local.get("minViewDurationSeconds");
        if (typeof minViewDurationSeconds === "number") {
          this.minViewDurationSeconds = minViewDurationSeconds;
        }
      } catch {
        // extension context may not be ready yet; defaults are fine
      }
    }

    _patchHistory() {
      const fire = () => this._check();
      for (const key of ["pushState", "replaceState"]) {
        const original = history[key];
        history[key] = function (...args) {
          const result = original.apply(this, args);
          fire();
          return result;
        };
      }
    }

    _check() {
      const id = this.extractId(location.pathname, location.href);
      if (id === this.currentId) return;

      this._finalizeCurrent();

      if (id) {
        this.currentId = id;
        this.startedAt = Date.now();
      } else {
        this.currentId = null;
        this.startedAt = null;
      }
    }

    _finalizeCurrent() {
      if (!this.currentId || !this.startedAt) return;

      const endedAt = Date.now();
      const durationSeconds = (endedAt - this.startedAt) / 1000;

      if (durationSeconds >= this.minViewDurationSeconds) {
        this._report({
          platform: this.platform,
          contentId: this.currentId,
          contentUrl: location.href,
          startedAt: new Date(this.startedAt).toISOString(),
          endedAt: new Date(endedAt).toISOString(),
          sessionId: this.sessionId,
        });
      }
    }

    _report(event) {
      try {
        chrome.runtime.sendMessage({ type: "SCROLLTRACK_VIEW", event });
      } catch (err) {
        // Extension context can be invalidated (e.g. after an update reload).
        console.warn("[ScrollTrack] could not reach background worker", err);
      }
    }
  }

  window.ScrollTrackCore = { ScrollTracker, nowIso };
})();
