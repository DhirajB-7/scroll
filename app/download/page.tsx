import Link from "next/link";
import { Download, FolderOpen, ToggleRight, FolderInput, KeyRound, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    icon: Download,
    title: "Download the extension",
    body: "Click the button above to download scrolltrack-extension.zip to your computer's Downloads folder.",
  },
  {
    icon: FolderOpen,
    title: "Unzip it",
    body: "Find the downloaded .zip file and extract it. On Windows, right-click it → \"Extract All\". On Mac, just double-click it. You'll get a folder named extension.",
  },
  {
    icon: ToggleRight,
    title: "Open chrome://extensions and enable Developer mode",
    body: "Type chrome://extensions into your address bar and press Enter. Turn on the \"Developer mode\" toggle in the top-right corner of that page.",
  },
  {
    icon: FolderInput,
    title: "Click \"Load unpacked\"",
    body: "A new \"Load unpacked\" button will appear. Click it, then select the extension folder you unzipped in step 2 (the one that directly contains manifest.json).",
  },
  {
    icon: KeyRound,
    title: "Connect it to your account",
    body: "Click the ScrollTrack icon in Chrome's toolbar (puzzle-piece icon → pin it for easy access). Paste in the extension token from your Settings page, and click Connect.",
  },
];

export default function DownloadPage() {
  return (
    <div className="min-h-screen px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-signal-violet to-signal-mint flex items-center justify-center font-display font-bold text-ink-950">
            S
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">ScrollTrack</span>
        </div>

        <h1 className="font-display text-3xl font-semibold text-mist-100">
          Get the browser extension
        </h1>
        <p className="mt-2 max-w-xl text-mist-400">
          The extension is what actually watches Instagram Reels and YouTube Shorts and reports
          views to your dashboard. It takes about a minute to set up — no coding required.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="/downloads/scrolltrack-extension.zip" download>
            <Button className="gap-2">
              <Download size={16} />
              Download Extension (.zip)
            </Button>
          </a>
          <Link href="/dashboard/settings" className="text-sm text-signal-violet hover:underline inline-flex items-center gap-1">
            Get your extension token from Settings <ArrowRight size={14} />
          </Link>
        </div>

        <Card className="mt-6 text-sm text-mist-300">
          <strong className="text-mist-100">Heads up:</strong> Chrome only lets extensions be
          installed this way (as an unpacked folder) when Developer mode is on, or by publishing
          to the Chrome Web Store. This is the standard, safe way to try an extension before it's
          published there — you're just pointing Chrome at files already on your own computer.
        </Card>

        <h2 className="mt-10 font-display text-xl font-semibold text-mist-100">
          Step-by-step setup
        </h2>

        <ol className="mt-4 space-y-4">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Card className="flex gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal-violet/15 font-display text-sm font-semibold text-signal-violet">
                  {i + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <step.icon size={16} className="text-mist-400" />
                    <h3 className="font-medium text-mist-100">{step.title}</h3>
                  </div>
                  <p className="mt-1.5 text-sm text-mist-400">{step.body}</p>
                </div>
              </Card>
            </li>
          ))}
        </ol>

        <Card className="mt-8 text-sm text-mist-300">
          <p>
            <strong className="text-mist-100">Once connected</strong>, open Instagram → Reels or
            YouTube → Shorts and start scrolling. ScrollTrack counts a view once you move on to
            the next Reel/Short after watching it for a couple of seconds — you'll see the live
            counter update on your{" "}
            <Link href="/dashboard" className="text-signal-violet hover:underline">
              dashboard
            </Link>{" "}
            in real time.
          </p>
        </Card>

        <p className="mt-8 text-xs text-mist-400">
          Don&apos;t see the extension working as expected? Double-check you selected the{" "}
          <code className="font-mono text-mist-300">extension</code> folder itself (the one with{" "}
          <code className="font-mono text-mist-300">manifest.json</code> directly inside it), not
          the outer project folder.
        </p>
      </div>
    </div>
  );
}