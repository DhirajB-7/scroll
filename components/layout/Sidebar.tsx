"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, BarChart3, History, Radio, Target, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/sessions", label: "Sessions", icon: Radio },
  { href: "/dashboard/goals", label: "Goals", icon: Target },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ score }: { score: number }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-ink-700 px-4 py-6">
      <div className="mb-8 flex items-center gap-2.5 px-2">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-signal-violet to-signal-mint flex items-center justify-center font-display font-bold text-ink-950 text-sm">
          S
        </div>
        <span className="font-display text-base font-semibold tracking-tight">ScrollTrack</span>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-white/[0.06] text-mist-100 font-medium"
                  : "text-mist-400 hover:bg-white/[0.03] hover:text-mist-200"
              )}
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-ink-700 pt-4">
        <p className="px-3 text-[11px] uppercase tracking-wide text-mist-400/70">Today&apos;s score</p>
        <p className="px-3 mt-1 font-display text-2xl font-semibold text-mist-100">{score}<span className="text-sm text-mist-400">/100</span></p>
        <button
          onClick={logout}
          className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-mist-400 hover:bg-white/[0.03] hover:text-signal-coral"
        >
          <LogOut size={17} />
          Log out
        </button>
      </div>
    </aside>
  );
}
