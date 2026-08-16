"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/analytics", label: "Analytics" },
  { href: "/dashboard/history", label: "History" },
  { href: "/dashboard/sessions", label: "Sessions" },
  { href: "/dashboard/goals", label: "Goals" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <div className="md:hidden sticky top-0 z-40 glass flex items-center gap-1 overflow-x-auto px-3 py-3 scrollbar-thin">
      {NAV.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium",
            pathname === href ? "bg-signal-violet text-white" : "text-mist-400 bg-white/5"
          )}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
