"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldAlert,
  Clock,
  Star,
  Target,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface RiskKpis {
  defaultRate: string;
  lateRate: string;
  averageRating: string;
  maxConcentration: string;
}

interface ConcentrationItem {
  name: string;
  amount: string;
  percentage: string;
}

interface RatingItem {
  grade: string;
  count: number;
  totalAmount: string;
  percentage: string;
}

interface RiskData {
  kpis: RiskKpis;
  ratingDistribution: RatingItem[];
  borrowerConcentration: ConcentrationItem[];
  sectorConcentration: ConcentrationItem[];
  regionConcentration: ConcentrationItem[];
  totalPortfolio: string;
  totalOperations: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const SECTOR_COLORS = [
  "#02e55c",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#14b8a6",
];

const RATING_COLORS: Record<string, string> = {
  AAA: "#02e55c",
  AA: "#10b981",
  A: "#22c55e",
  BBB: "#f59e0b",
  BB: "#f97316",
  B: "#ef4444",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function RiscoPage() {
  const [data, setData] = useState<RiskData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/risk");
      const json = await res.json();
      setData(json);
    } catch {
      console.error("Erro ao carregar dados de risco");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-500">
        Carregando análise de risco...
      </div>
    );
  }

  // Chart data
  const ratingChartData = (data?.ratingDistribution ?? []).map((r) => ({
    grade: r.grade,
    amount: parseFloat(r.totalAmount),
    count: r.count,
  }));

  const sectorChartData = (data?.sectorConcentration ?? []).map((s) => ({
    name: s.name,
    value: parseFloat(s.amount),
    percentage: s.percentage,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-zinc-100">
          Análise de Risco
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Indicadores de risco, concentração e qualidade da carteira.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Taxa de Inadimplência"
          value={formatPercentage(data?.kpis.defaultRate ?? "0")}
          change={0}
          changeType="down"
          icon={ShieldAlert}
        />
        <KpiCard
          title="Taxa de Atraso"
          value={formatPercentage(data?.kpis.lateRate ?? "0")}
          change={0}
          changeType="down"
          icon={Clock}
        />
        <KpiCard
          title="Rating Médio"
          value={data?.kpis.averageRating ?? "N/A"}
          change={0}
          changeType="up"
          icon={Star}
        />
        <KpiCard
          title="Concentração Máxima"
          value={formatPercentage(data?.kpis.maxConcentration ?? "0")}
          change={0}
          changeType="down"
          icon={Target}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Rating Distribution */}
        <div className="rounded-2xl border border-zinc-800/30 bg-zinc-900/40 p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Distribuição por Rating
          </h3>
          {ratingChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={ratingChartData}
                layout="vertical"
                margin={{ left: 10, right: 30 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27272a"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: "#a1a1aa", fontSize: 12 }}
                  axisLine={{ stroke: "#3f3f46" }}
                  tickFormatter={(v: number) =>
                    `R$ ${(v / 1000000).toFixed(1)}M`
                  }
                />
                <YAxis
                  type="category"
                  dataKey="grade"
                  tick={{ fill: "#a1a1aa", fontSize: 12 }}
                  axisLine={{ stroke: "#3f3f46" }}
                  width={50}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "12px",
                    color: "#e4e4e7",
                  }}
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Volume",
                  ]}
                />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                  {ratingChartData.map((entry) => (
                    <Cell
                      key={entry.grade}
                      fill={RATING_COLORS[entry.grade] ?? "#71717a"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[300px] items-center justify-center text-zinc-500">
              Sem dados de rating disponíveis.
            </div>
          )}
        </div>

        {/* Sector Concentration Pie */}
        <div className="rounded-2xl border border-zinc-800/30 bg-zinc-900/40 p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Concentração por Setor
          </h3>
          {sectorChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sectorChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {sectorChartData.map((_entry, idx) => (
                    <Cell
                      key={idx}
                      fill={SECTOR_COLORS[idx % SECTOR_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "12px",
                    color: "#e4e4e7",
                  }}
                  formatter={(value) => [formatCurrency(Number(value))]}
                />
                <Legend
                  wrapperStyle={{ color: "#a1a1aa", fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[300px] items-center justify-center text-zinc-500">
              Sem dados de setor disponíveis.
            </div>
          )}
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top 5 Borrower Concentration */}
        <div className="rounded-2xl border border-zinc-800/30 bg-zinc-900/40 p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Top 5 Concentração por Tomador
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800/50">
                  <th className="px-3 py-2 text-left font-medium text-zinc-400">
                    Tomador
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-zinc-400">
                    Valor
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-zinc-400">
                    % Carteira
                  </th>
                </tr>
              </thead>
              <tbody>
                {(data?.borrowerConcentration ?? []).map((b, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-zinc-800/20"
                  >
                    <td className="px-3 py-2.5 text-zinc-200">
                      {b.name}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-white">
                      {formatCurrency(b.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{
                              width: `${Math.min(parseFloat(b.percentage), 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-zinc-400">
                          {formatPercentage(b.percentage)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {(data?.borrowerConcentration ?? []).length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-3 py-8 text-center text-zinc-500"
                    >
                      Sem dados disponíveis.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Regional Distribution */}
        <div className="rounded-2xl border border-zinc-800/30 bg-zinc-900/40 p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Distribuição Regional
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800/50">
                  <th className="px-3 py-2 text-left font-medium text-zinc-400">
                    Região
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-zinc-400">
                    Valor
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-zinc-400">
                    % Carteira
                  </th>
                </tr>
              </thead>
              <tbody>
                {(data?.regionConcentration ?? []).map((r, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-zinc-800/20"
                  >
                    <td className="px-3 py-2.5 text-zinc-200">
                      {r.name}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-white">
                      {formatCurrency(r.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{
                              width: `${Math.min(parseFloat(r.percentage), 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-zinc-400">
                          {formatPercentage(r.percentage)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {(data?.regionConcentration ?? []).length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-3 py-8 text-center text-zinc-500"
                    >
                      Sem dados disponíveis.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
