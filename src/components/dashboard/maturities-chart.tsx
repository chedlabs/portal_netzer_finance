"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface MaturitiesChartProps {
  maturities30: number;
  maturities60: number;
  maturities90: number;
}

const COLORS = ["#eab308", "#3b82f6", "#02e55c"];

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
        {payload[0].value} debênture(s)
      </p>
    </div>
  );
}

export function MaturitiesChart({ maturities30, maturities60, maturities90 }: MaturitiesChartProps) {
  const data = [
    { period: "0-30 dias", count: maturities30 },
    { period: "30-60 dias", count: maturities60 },
    { period: "60-90 dias", count: maturities90 },
  ];

  return (
    <div className="bg-card backdrop-blur rounded-2xl p-6 border border-border">
      <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-6">
        Vencimentos Próximos
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="period"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={48}>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-4">
        {data.map((entry, index) => (
          <div key={entry.period} className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index] }} />
            {entry.period}: {entry.count}
          </div>
        ))}
      </div>
    </div>
  );
}
