"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  change: number;
  changeType: "up" | "down";
  icon: LucideIcon;
}

export function KpiCard({ title, value, change, changeType, icon: Icon }: KpiCardProps) {
  return (
    <div className="bg-zinc-900/40 backdrop-blur rounded-2xl p-6 border border-zinc-800/30 relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm text-zinc-400 font-heading uppercase tracking-wider">
            {title}
          </p>
          <p className="text-3xl font-heading font-bold text-white">{value}</p>
          <div
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
              changeType === "up"
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            )}
          >
            {changeType === "up" ? (
              <ArrowUp className="h-3 w-3" />
            ) : (
              <ArrowDown className="h-3 w-3" />
            )}
            {Math.abs(change).toFixed(1)}%
          </div>
        </div>
        <Icon className="h-5 w-5 text-zinc-600" />
      </div>
    </div>
  );
}
