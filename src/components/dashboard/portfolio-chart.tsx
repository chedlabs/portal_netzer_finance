"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

interface PortfolioDataPoint {
  month: string;
  value: number;
}

interface PortfolioChartProps {
  data: PortfolioDataPoint[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800/30 rounded-xl px-4 py-3 shadow-lg">
      <p className="text-xs text-zinc-400 mb-1">{label}</p>
      <p className="text-sm font-heading font-bold text-white">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

export function PortfolioChart({ data }: PortfolioChartProps) {
  return (
    <div className="bg-zinc-900/40 backdrop-blur rounded-2xl p-6 border border-zinc-800/30">
      <h3 className="text-sm text-zinc-400 font-heading uppercase tracking-wider mb-6">
        Evolu\u00e7\u00e3o do Portf\u00f3lio
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#02e55c" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#02e55c" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
            tickFormatter={(v: number) => formatCurrency(v)}
            width={100}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#02e55c"
            strokeWidth={2}
            fill="url(#portfolioGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
