"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCompactCurrency } from "@/lib/utils";

interface BorrowerExposure {
  name: string;
  type: string;
  totalExposure: string;
}

interface ConcentrationChartProps {
  data: BorrowerExposure[];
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
    <div className="bg-popover border border-border rounded-xl px-4 py-3 shadow-lg">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-heading font-bold text-foreground">
        {formatCompactCurrency(payload[0].value)}
      </p>
    </div>
  );
}

export function ConcentrationChart({ data }: ConcentrationChartProps) {
  const chartData = data.map((b) => ({
    name: b.name.length > 20 ? b.name.slice(0, 18) + "..." : b.name,
    value: parseFloat(b.totalExposure),
    type: b.type,
  }));

  return (
    <div className="bg-card backdrop-blur rounded-2xl p-6 border border-border">
      <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-6">
        Concentração por Tomador
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
          />
          <YAxis
            type="category"
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            width={140}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="value" fill="#02e55c" radius={[0, 6, 6, 0]} barSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
