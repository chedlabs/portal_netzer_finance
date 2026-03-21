"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatPercentage } from "@/lib/utils";

interface BenchmarkDataPoint {
  month: string;
  netzer: number;
  cdi: number;
  poupanca: number;
}

interface BenchmarkChartProps {
  data: BenchmarkDataPoint[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; color: string; name: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800/30 rounded-xl px-4 py-3 shadow-lg">
      <p className="text-xs text-zinc-400 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-zinc-400">{entry.name}:</span>
          <span className="font-heading font-medium text-white">
            {formatPercentage(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BenchmarkChart({ data }: BenchmarkChartProps) {
  return (
    <div className="bg-zinc-900/40 backdrop-blur rounded-2xl p-6 border border-zinc-800/30">
      <h3 className="text-sm text-zinc-400 font-heading uppercase tracking-wider mb-6">
        Rentabilidade vs Benchmarks
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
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
            tickFormatter={(v: number) => formatPercentage(v)}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ paddingTop: 16, fontSize: 12, color: "#a1a1aa" }}
          />
          <Line
            type="monotone"
            dataKey="netzer"
            name="Netzer"
            stroke="#02e55c"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#02e55c" }}
          />
          <Line
            type="monotone"
            dataKey="cdi"
            name="CDI"
            stroke="#a1a1aa"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#a1a1aa" }}
          />
          <Line
            type="monotone"
            dataKey="poupanca"
            name="Poupan\u00e7a"
            stroke="#52525b"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#52525b" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
