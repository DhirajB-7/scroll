/**
 * Instagram Reels detector.
 *
 * URL shapes we count:
 *   instagram.com/reels/<shortcode>/
 *   instagram.com/reel/<shortcode>/
 *
 * Everything else (feed posts, profile, explore, stories) is ignored.
 * If Instagram changes its URL scheme, update ONLY the regex below.
 */
(function () {
  const REEL_PATH = /^\/(reels?|reel)\/([A-Za-z0-9_-]+)\/?/;

  function extractId(pathname) {
    const match = pathname.match(REEL_PATH);
    return match ? match[2] : null;
  }

  new window.ScrollTrackCore.ScrollTracker("instagram", extractId);
})();
