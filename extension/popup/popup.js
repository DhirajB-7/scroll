const DEFAULT_API_BASE = "https://scroll-u478-ten.vercel.app/";

const els = {
  status: document.getElementById("status"),
  connectView: document.getElementById("connect-view"),
  statsView: document.getElementById("stats-view"),
  tokenInput: document.getElementById("token-input"),
  apiBaseInput: document.getElementById("apibase-input"),
  connectBtn: document.getElementById("connect-btn"),
  connectError: document.getElementById("connect-error"),
  disconnectBtn: document.getElementById("disconnect-btn"),
  dashboardLink: document.getElementById("dashboard-link"),
  ig: document.getElementById("ig-count"),
  yt: document.getElementById("yt-count"),
  watchTime: document.getElementById("watch-time"),
  score: document.getElementById("score"),
};

function formatWatchTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

async function render() {
  const { extensionToken, apiBase } = await chrome.storage.local.get(["extensionToken", "apiBase"]);
  const base = apiBase || DEFAULT_API_BASE;
  els.apiBaseInput.value = base;
  els.dashboardLink.href = `${base}/dashboard`;

  if (!extensionToken) {
    els.connectView.classList.remove("hidden");
    els.statsView.classList.add("hidden");
    els.status.textContent = "● Inactive";
    els.status.classList.remove("active");
    return;
  }

  els.connectView.classList.add("hidden");
  els.statsView.classList.remove("hidden");

  try {
    const res = await fetch(`${base}/api/stats/today`, {
      headers: { Authorization: `Bearer ${extensionToken}` },
    });
    if (!res.ok) throw new Error("unauthorized");
    const data = await res.json();

    els.ig.textContent = `${data.instagramReels} Reels`;
    els.yt.textContent = `${data.youtubeShorts} Shorts`;
    els.watchTime.textContent = formatWatchTime(data.totalWatchTime);
    els.score.textContent = `${data.score}/100`;
    els.status.textContent = "● Active";
    els.status.classList.add("active");
  } catch {
    els.status.textContent = "● Can't reach dashboard";
    els.status.classList.remove("active");
  }
}

els.connectBtn.addEventListener("click", async () => {
  const token = els.tokenInput.value.trim();
  const apiBase = (els.apiBaseInput.value || DEFAULT_API_BASE).trim().replace(/\/$/, "");
  if (!token) {
    els.connectError.textContent = "Paste your extension token first.";
    return;
  }

  els.connectError.textContent = "";
  try {
    const res = await fetch(`${apiBase}/api/stats/today`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error();
  } catch {
    els.connectError.textContent = "Couldn't verify that token against " + apiBase;
    return;
  }

  await chrome.storage.local.set({ extensionToken: token, apiBase });
  render();
});

els.disconnectBtn.addEventListener("click", async () => {
  await chrome.storage.local.remove(["extensionToken"]);
  render();
});

render();
