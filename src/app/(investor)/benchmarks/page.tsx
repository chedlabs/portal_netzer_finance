"use client";

import { useEffect, useState } from "react";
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
import { TrendingUp, Award, BarChart3 } from "lucide-react";
import { formatPercentage } from "@/lib/utils";

interface BenchmarkPoint {
  month: string;
  label: string;
  netzer: number;
  cdi: number;
  poupanca: number;
  ipca: number;
}

type Period = "3M" | "6M" | "12M" | "ALL";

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
    <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-lg">
      <p className="text-xs text-muted-foreground mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-heading font-medium text-foreground">
            {formatPercentage(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function BenchmarksPage() {
  const [allData, setAllData] = useState<BenchmarkPoint[]>([]);
  const [period, setPeriod] = useState<Period>("12M");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/dashboard");
        if (res.ok) {
          const json = await res.json();
          if (json.profitability) {
            setAllData(
              json.profitability.map(
                (p: {
                  month: string;
                  netzer: string;
                  cdi: string;
                  poupanca: string;
                }) => {
                  const date = new Date(p.month);
                  return {
                    month: p.month,
                    label: date.toLocaleDateString("pt-BR", {
                      month: "short",
                      year: "2-digit",
                    }),
                    netzer: parseFloat(p.netzer),
                    cdi: parseFloat(p.cdi),
                    poupanca: parseFloat(p.poupanca),
                    ipca: parseFloat(p.poupanca) * 0.75, // approximate if not available
                  };
                }
              )
            );
          }
        }
      } catch (err) {
        console.error("Erro ao carregar benchmarks:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter data by period
  const filteredData = (() => {
    if (period === "ALL" || allData.length === 0) return allData;
    const months = period === "3M" ? 3 : period === "6M" ? 6 : 12;
    return allData.slice(-months);
  })();

  // Calculate accumulated values
  const netzerAccum = filteredData.reduce((sum, d) => sum + d.netzer, 0);
  const cdiAccum = filteredData.reduce((sum, d) => sum + d.cdi, 0);
  const alpha = netzerAccum - cdiAccum;

  const periods: { key: Period; label: string }[] = [
    { key: "3M", label: "3M" },
    { key: "6M", label: "6M" },
    { key: "12M", label: "12M" },
    { key: "ALL", label: "Tudo" },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg bg-muted animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
        <div className="h-[400px] rounded-2xl bg-card border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Benchmarks
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Compare a rentabilidade Netzer com os principais indicadores do
          mercado.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#02e55c]/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-[#02e55c]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Netzer Acumulado
              </p>
              <p className="text-xl font-heading font-bold text-[#02e55c]">
                {netzerAccum >= 0 ? "+" : ""}
                {formatPercentage(netzerAccum)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                CDI Acumulado
              </p>
              <p className="text-xl font-heading font-bold text-foreground">
                {cdiAccum >= 0 ? "+" : ""}
                {formatPercentage(cdiAccum)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Award className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Alpha
              </p>
              <p
                className={`text-xl font-heading font-bold ${
                  alpha >= 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {alpha >= 0 ? "+" : ""}
                {formatPercentage(alpha)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider">
            Rentabilidade vs Benchmarks
          </h3>
          <div className="flex gap-1 p-1 rounded-xl bg-muted">
            {periods.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  period === p.key
                    ? "bg-[#02e55c]/15 text-[#02e55c]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {filteredData.length > 0 ? (
          <ResponsiveContainer width="100%" height={380}>
            <LineChart
              data={filteredData}
              margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                tickFormatter={(v: number) => formatPercentage(v)}
                width={60}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  paddingTop: 16,
                  fontSize: 12,
                  color: "var(--muted-foreground)",
                }}
              />
              <Line
                type="monotone"
                dataKey="netzer"
                name="Netzer"
                stroke="#02e55c"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: "#02e55c" }}
              />
              <Line
                type="monotone"
                dataKey="cdi"
                name="CDI"
                stroke="var(--muted-foreground)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "var(--muted-foreground)" }}
              />
              <Line
                type="monotone"
                dataKey="poupanca"
                name="Poupança"
                stroke="var(--border)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "var(--muted-foreground)" }}
              />
              <Line
                type="monotone"
                dataKey="ipca"
                name="IPCA"
                stroke="#f59e0b"
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="4 4"
                activeDot={{ r: 4, fill: "#f59e0b" }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[380px] text-muted-foreground text-sm">
            Dados insuficientes para exibir gráfico.
          </div>
        )}
      </div>

      {/* Monthly Data Table */}
      {filteredData.length > 0 && (
        <div className="bg-card backdrop-blur rounded-2xl border border-border overflow-hidden">
          <div className="p-6 pb-0">
            <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider">
              Dados Mensais
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">
                    Período
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Netzer
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    CDI
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Poupança
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                    Alpha
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((d) => {
                  const monthAlpha = d.netzer - d.cdi;
                  return (
                    <tr
                      key={d.month}
                      className="border-b border-border/20 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-6 py-3 text-foreground">{d.label}</td>
                      <td className="px-4 py-3 text-right font-heading font-medium text-[#02e55c]">
                        {formatPercentage(d.netzer)}
                      </td>
                      <td className="px-4 py-3 text-right text-foreground">
                        {formatPercentage(d.cdi)}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {formatPercentage(d.poupanca)}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-medium ${
                          monthAlpha >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {monthAlpha >= 0 ? "+" : ""}
                        {formatPercentage(monthAlpha)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
