"use client";

import { useEffect, useState } from "react";
import { Copy, RefreshCw, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Settings = {
  instagramTracking: boolean;
  youtubeTracking: boolean;
  liveToasts: boolean;
  minViewDurationSeconds: number;
  dailyLimit: number;
};

type Me = { name: string; email: string; extensionToken: string; settings: Settings };

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="relative h-6 w-11 rounded-full transition-colors"
      style={{ backgroundColor: checked ? "#4FD1A5" : "#2C3348" }}
    >
      <span
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform"
        style={{ transform: checked ? "translateX(22px)" : "translateX(2px)" }}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setMe(d.user))
      .catch(() => {});
  }, []);

  async function patch(update: Partial<Settings>) {
    if (!me) return;
    setMe({ ...me, settings: { ...me.settings, ...update } });
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
    setSavedAt(Date.now());
  }

  async function regenerateToken() {
    const res = await fetch("/api/auth/extension-token", { method: "POST" });
    const data = await res.json();
    if (me) setMe({ ...me, extensionToken: data.extensionToken });
  }

  function copyToken() {
    if (!me) return;
    navigator.clipboard.writeText(me.extensionToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (!me) {
    return <div className="h-64 animate-pulse rounded-xl bg-white/[0.03]" />;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-mist-100">Settings</h1>
        <p className="mt-1 text-sm text-mist-400">Account, privacy, limits, and tracking preferences.</p>
      </div>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Account</h3>
        <div className="mt-3 space-y-2 text-sm">
          <p className="text-mist-300"><span className="text-mist-400">Name:</span> {me.name}</p>
          <p className="text-mist-300"><span className="text-mist-400">Email:</span> {me.email}</p>
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Browser extension</h3>
        <p className="mt-1 text-sm text-mist-400">
          Paste this token into the ScrollTrack extension popup to connect it to this account.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <Input readOnly value={me.extensionToken} className="font-mono text-xs" />
          <Button variant="outline" type="button" onClick={copyToken}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </Button>
          <Button variant="outline" type="button" onClick={regenerateToken} title="Regenerate token">
            <RefreshCw size={16} />
          </Button>
        </div>
        <p className="mt-3 text-xs text-mist-400">
          Don&apos;t have the extension installed yet?{" "}
          <a href="/download" className="text-signal-violet hover:underline">
            Download it here
          </a>
          .
        </p>
      </Card>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Privacy</h3>
        <p className="mt-1 text-sm text-mist-400">
          ScrollTrack never collects passwords, private messages, comments, contacts, or unrelated
          browsing history. The extension only sends: platform, content ID, watch duration, and a
          timestamp for Instagram Reels and YouTube Shorts pages.
        </p>
      </Card>

      <Card>
        <h3 className="font-display text-base font-semibold text-mist-100">Tracking</h3>
        <div className="mt-3 space-y-4">
          <Row label="Instagram Tracking">
            <Toggle checked={me.settings.instagramTracking} onChange={(v) => patch({ instagramTracking: v })} />
          </Row>
          <Row label="YouTube Tracking">
            <Toggle checked={me.settings.youtubeTracking} onChange={(v) => patch({ youtubeTracking: v })} />
          </Row>
          <Row label="Live Toasts">
            <Toggle checked={me.settings.liveToasts} onChange={(v) => patch({ liveToasts: v })} />
          </Row>
          <Row label="Minimum View Duration (seconds)">
            <Input
              type="number"
              min={0}
              step={0.5}
              className="w-24"
              value={me.settings.minViewDurationSeconds}
              onChange={(e) => patch({ minViewDurationSeconds: Number(e.target.value) })}
            />
          </Row>
          <Row label="Daily Limit">
            <Input
              type="number"
              min={1}
              className="w-24"
              value={me.settings.dailyLimit}
              onChange={(e) => patch({ dailyLimit: Number(e.target.value) })}
            />
          </Row>
        </div>
        {savedAt && <p className="mt-4 text-xs text-signal-mint">Saved.</p>}
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-mist-200">{label}</span>
      {children}
    </div>
  );
}