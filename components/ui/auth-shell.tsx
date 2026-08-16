import Link from "next/link";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-signal-violet to-signal-mint flex items-center justify-center font-display font-bold text-ink-950">
            S
          </div>
          <Link href="/" className="font-display text-lg font-semibold tracking-tight">
            ScrollTrack
          </Link>
        </div>
        <div className="glass rounded-xl2 shadow-glow p-8">
          <h1 className="font-display text-2xl font-semibold text-mist-100">{title}</h1>
          <p className="mt-1.5 text-sm text-mist-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center text-sm text-mist-400">{footer}</p>
      </div>
    </div>
  );
}
