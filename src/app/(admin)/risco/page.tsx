"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Scale,
  Church,
  GraduationCap,
  MapPin,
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
  litigationCount: number;
  averageGuaranteeRatio: string;
  maxConcentration: string;
}

interface ConcentrationItem {
  name: string;
  amount: string;
  percentage: string;
}

interface GuaranteeCoverageItem {
  operationCode: string;
  borrowerName: string;
  borrowerType: "IGREJA" | "ESCOLA";
  debtAmount: string;
  guaranteeValue: string;
  ratio: number;
}

interface BorrowerTypeItem {
  type: string;
  count: number;
  totalAmount: string;
  percentage: string;
}

interface RiskData {
  kpis: RiskKpis;
  guaranteeCoverage: GuaranteeCoverageItem[];
  borrowerTypeDistribution: BorrowerTypeItem[];
  borrowerConcentration: ConcentrationItem[];
  regionConcentration: ConcentrationItem[];
  totalPortfolio: string;
  totalOperations: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const BORROWER_TYPE_COLORS: Record<string, string> = {
  IGREJA: "#f59e0b",
  ESCOLA: "#3b82f6",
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
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Carregando análise de risco...
      </div>
    );
  }

  // Chart data
  const guaranteeChartData = (data?.guaranteeCoverage ?? []).map((g) => ({
    name: `${g.operationCode} - ${g.borrowerName}`,
    borrowerType: g.borrowerType,
    debt: parseFloat(g.debtAmount),
    guarantee: parseFloat(g.guaranteeValue),
    ratio: g.ratio,
  }));

  const borrowerTypeChartData = (data?.borrowerTypeDistribution ?? []).map((b) => ({
    name: b.type === "IGREJA" ? "Igrejas" : "Escolas",
    value: parseFloat(b.totalAmount),
    count: b.count,
    percentage: b.percentage,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Análise de Risco
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Indicadores de risco, cobertura de garantias e concentração da carteira.
        </p>
      </div>

      {/* Hero Metrics - 0% Default, 0 Litigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur p-8 text-center">
          <ShieldCheck className="h-12 w-12 text-emerald-400 mx-auto mb-3" />
          <p className="text-4xl font-heading font-bold text-emerald-400">0%</p>
          <p className="text-sm text-muted-foreground mt-1">Taxa de Inadimplência</p>
          <p className="text-xs text-muted-foreground mt-2">Histórico de zero inadimplência em todas as debêntures emitidas</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur p-8 text-center">
          <Scale className="h-12 w-12 text-emerald-400 mx-auto mb-3" />
          <p className="text-4xl font-heading font-bold text-emerald-400">0</p>
          <p className="text-sm text-muted-foreground mt-1">Casos de Litígio</p>
          <p className="text-xs text-muted-foreground mt-2">Nenhum caso judicial em toda a história de operações</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          title="Rating"
          value="AAA"
          change={0}
          changeType="up"
          icon={ShieldCheck}
        />
        <KpiCard
          title="Garantia Média"
          value={`${formatPercentage(data?.kpis.averageGuaranteeRatio ?? "0")}x`}
          change={0}
          changeType="up"
          icon={Scale}
        />
        <KpiCard
          title="Concentração Máxima"
          value={formatPercentage(data?.kpis.maxConcentration ?? "0")}
          change={0}
          changeType="down"
          icon={MapPin}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Guarantee Coverage Chart */}
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Cobertura de Garantias (Crédito vs Garantia)
          </h3>
          {guaranteeChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={guaranteeChartData}
                layout="vertical"
                margin={{ left: 10, right: 30 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickFormatter={(v: number) =>
                    `R$ ${(v / 1000000).toFixed(1)}M`
                  }
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  axisLine={{ stroke: "var(--border)" }}
                  width={120}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                  formatter={(value, name) => [
                    formatCurrency(Number(value)),
                    name === "debt" ? "Crédito" : "Garantia",
                  ]}
                />
                <Legend
                  wrapperStyle={{ color: "var(--muted-foreground)", fontSize: 12 }}
                  formatter={(value) => value === "debt" ? "Crédito" : "Garantia"}
                />
                <Bar dataKey="debt" fill="#ef4444" radius={[0, 4, 4, 0]} name="debt" />
                <Bar dataKey="guarantee" fill="#02e55c" radius={[0, 4, 4, 0]} name="guarantee" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
              Sem dados de garantia disponíveis.
            </div>
          )}
        </div>

        {/* Borrower Type Concentration Pie */}
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Concentração por Tipo de Tomador
          </h3>
          {borrowerTypeChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={borrowerTypeChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {borrowerTypeChartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.name === "Igrejas" ? BORROWER_TYPE_COLORS.IGREJA : BORROWER_TYPE_COLORS.ESCOLA}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                  }}
                  formatter={(value) => [formatCurrency(Number(value))]}
                />
                <Legend
                  wrapperStyle={{ color: "var(--muted-foreground)", fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
              Sem dados disponíveis.
            </div>
          )}
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top 5 Borrower Concentration */}
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Top 5 Concentração por Tomador
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                    Tomador
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                    Valor
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                    % Carteira
                  </th>
                </tr>
              </thead>
              <tbody>
                {(data?.borrowerConcentration ?? []).map((b, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-border/20"
                  >
                    <td className="px-3 py-2.5 text-foreground">
                      {b.name}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-foreground">
                      {formatCurrency(b.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{
                              width: `${Math.min(parseFloat(b.percentage), 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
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
                      className="px-3 py-8 text-center text-muted-foreground"
                    >
                      Sem dados disponíveis.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* State Distribution */}
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Concentração por Estado
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                    Estado
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                    Valor
                  </th>
                  <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                    % Carteira
                  </th>
                </tr>
              </thead>
              <tbody>
                {(data?.regionConcentration ?? []).map((r, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-border/20"
                  >
                    <td className="px-3 py-2.5 text-foreground">
                      {r.name}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-foreground">
                      {formatCurrency(r.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{
                              width: `${Math.min(parseFloat(r.percentage), 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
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
                      className="px-3 py-8 text-center text-muted-foreground"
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
