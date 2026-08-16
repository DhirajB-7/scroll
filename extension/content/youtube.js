/**
 * YouTube Shorts detector.
 *
 * URL shape we count:
 *   youtube.com/shorts/<videoId>
 *
 * Regular /watch?v=... videos are deliberately NOT matched, so normal
 * long-form videos are never counted. If YouTube changes its URL scheme,
 * update ONLY the regex below.
 */
(function () {
  const SHORTS_PATH = /^\/shorts\/([A-Za-z0-9_-]{6,})/;

  function extractId(pathname) {
    const match = pathname.match(SHORTS_PATH);
    return match ? match[1] : null;
  }

  new window.ScrollTrackCore.ScrollTracker("youtube", extractId);
})();
