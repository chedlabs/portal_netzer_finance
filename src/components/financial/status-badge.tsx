import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  // Green
  ACTIVE: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  APPROVED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  PAID: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  SIGNED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  // Blue
  FUNDRAISING: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  PENDING: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  PENDING_SIGNATURE: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  DRAFT: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  // Yellow
  LATE: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  EXPIRED: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  // Red
  DEFAULT: "bg-red-500/15 text-red-400 border-red-500/20",
  REJECTED: "bg-red-500/15 text-red-400 border-red-500/20",
  CANCELLED: "bg-red-500/15 text-red-400 border-red-500/20",
  // Zinc
  SETTLED: "bg-zinc-500/15 text-zinc-400 border-zinc-500/20",
};

const fallbackStyle = "bg-zinc-500/15 text-zinc-400 border-zinc-500/20";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        statusStyles[status] ?? fallbackStyle,
        className
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
