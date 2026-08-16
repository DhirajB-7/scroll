import { cn } from "@/lib/utils";

export function Badge({
  children,
  color = "#8B7CF6",
  className,
}: {
  children: React.ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        className
      )}
      style={{ backgroundColor: `${color}1F`, color }}
    >
      {children}
    </span>
  );
}
