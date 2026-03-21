import { cn } from "@/lib/utils";

const gradeStyles: Record<string, string> = {
  AAA: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  AA: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  A: "bg-green-500/15 text-green-400 border-green-500/20",
  BBB: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  BB: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  B: "bg-red-500/15 text-red-400 border-red-500/20",
};

const fallbackStyle = "bg-zinc-500/15 text-zinc-400 border-zinc-500/20";

interface RatingBadgeProps {
  grade: string;
  className?: string;
}

export function RatingBadge({ grade, className }: RatingBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        gradeStyles[grade] ?? fallbackStyle,
        className
      )}
    >
      {grade}
    </span>
  );
}
