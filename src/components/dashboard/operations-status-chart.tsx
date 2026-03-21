"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface StatusDataPoint {
  status: string;
  count: number;
}

interface OperationsStatusChartProps {
  data: StatusDataPoint[];
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#02e55c",
  FUNDRAISING: "#3b82f6",
  LATE: "#eab308",
  DEFAULT: "#ba1a1a",
  SETTLED: "#71717a",
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Ativa",
  FUNDRAISING: "Captação",
  LATE: "Atrasada",
  DEFAULT: "Inadimplente",
  SETTLED: "Liquidada",
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: StatusDataPoint }>;
}) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;
  return (
    <div className="bg-popover border border-border rounded-xl px-4 py-3 shadow-lg">
      <p className="text-xs text-muted-foreground">{STATUS_LABELS[item.status] ?? item.status}</p>
      <p className="text-sm font-heading font-bold text-foreground">{item.count}</p>
    </div>
  );
}

export function OperationsStatusChart({ data }: OperationsStatusChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="bg-card backdrop-blur rounded-2xl p-6 border border-border">
      <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-6">
        Operações por Status
      </h3>
      <div className="relative">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              dataKey="count"
              nameKey="status"
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={STATUS_COLORS[entry.status] ?? "#71717a"}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-3xl font-heading font-bold text-foreground">{total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {data.map((entry) => (
          <div key={entry.status} className="flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: STATUS_COLORS[entry.status] ?? "#71717a" }}
            />
            {STATUS_LABELS[entry.status] ?? entry.status}
          </div>
        ))}
      </div>
    </div>
  );
}
