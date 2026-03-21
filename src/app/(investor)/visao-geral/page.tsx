"use client";

import { useEffect, useState } from "react";
import {
  DollarSign,
  Wallet,
  TrendingUp,
  ShieldCheck,
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCurrency, formatCompactCurrency, formatDate } from "@/lib/utils";

interface InvestorData {
  profile: {
    name: string;
    email: string;
    phone: string | null;
    avatarUrl: string | null;
  };
  kpis: {
    totalInvested: string;
    currentBalance: string;
    profitability: string;
    activeInvestments: number;
  };
  recentMovements: Array<{
    id: string;
    type: string;
    amount: string;
    dueDate: string;
    paidDate: string | null;
    status: string;
    operationName: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: string;
    createdAt: string;
  }>;
}

interface ChartPoint {
  month: string;
  netzer: number;
  cdi: number;
}

const movementTypeLabels: Record<string, string> = {
  DEPOSIT: "Aporte",
  INTEREST: "Juros",
  AMORTIZATION: "Amortização",
  SETTLEMENT: "Liquidação",
  FEE: "Taxa",
};

const movementTypeIcons: Record<string, typeof ArrowUpRight> = {
  DEPOSIT: ArrowDownLeft,
  INTEREST: ArrowUpRight,
  AMORTIZATION: ArrowUpRight,
  SETTLEMENT: ArrowUpRight,
  FEE: ArrowDownLeft,
};

export default function VisaoGeralPage() {
  const [data, setData] = useState<InvestorData | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [investorRes, dashboardRes] = await Promise.all([
          fetch("/api/investor"),
          fetch("/api/dashboard"),
        ]);

        if (investorRes.ok) {
          const investorData = await investorRes.json();
          setData(investorData);
        }

        if (dashboardRes.ok) {
          const dashData = await dashboardRes.json();
          if (dashData.profitability) {
            setChartData(
              dashData.profitability.map(
                (p: { month: string; netzer: string; cdi: string }) => ({
                  month: new Date(p.month).toLocaleDateString("pt-BR", {
                    month: "short",
                  }),
                  netzer: parseFloat(p.netzer),
                  cdi: parseFloat(p.cdi),
                })
              )
            );
          }
        }
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg bg-muted animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-card border border-border animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Erro ao carregar dados. Tente novamente mais tarde.
      </div>
    );
  }

  const today = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const firstName = data.profile.name.split(" ")[0];
  const profitNum = parseFloat(data.kpis.profitability);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Olá, {firstName}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          {today}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Suas Debêntures"
          value={String(data.kpis.activeInvestments)}
          change={0}
          changeType="up"
          icon={DollarSign}
        />
        <KpiCard
          title="Valor Investido"
          value={formatCompactCurrency(data.kpis.totalInvested)}
          change={0}
          changeType="up"
          icon={Wallet}
        />
        <KpiCard
          title="Saldo Atual"
          value={formatCompactCurrency(data.kpis.currentBalance)}
          change={profitNum}
          changeType={profitNum >= 0 ? "up" : "down"}
          icon={TrendingUp}
        />
        <KpiCard
          title="Rentabilidade"
          value={`${profitNum.toFixed(2)}%`}
          change={profitNum}
          changeType={profitNum >= 0 ? "up" : "down"}
          icon={ShieldCheck}
        />
      </div>

      {/* AAA Rating & 0% Default Highlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-heading font-semibold text-emerald-400">Todos os investimentos AAA</p>
            <p className="text-xs text-muted-foreground mt-0.5">Debêntures lastreadas por CCBs com garantia real imobiliária superior a 2x o valor da dívida</p>
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-heading font-semibold text-emerald-400">0% de inadimplência</p>
            <p className="text-xs text-muted-foreground mt-0.5">Histórico de zero default e zero litígios em todas as operações emitidas</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mini Portfolio Chart */}
        <div className="lg:col-span-2 bg-card backdrop-blur rounded-2xl border border-border p-6">
          <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-4">
            Evolução da Carteira
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={chartData}
                margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="netzerGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#02e55c" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#02e55c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  width={40}
                  tickFormatter={(v: number) => `${v.toFixed(1)}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "0.75rem",
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "var(--muted-foreground)" }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)}%`,
                    "Netzer",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="netzer"
                  stroke="#02e55c"
                  strokeWidth={2}
                  fill="url(#netzerGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="cdi"
                  stroke="var(--border)"
                  strokeWidth={1.5}
                  fill="none"
                  strokeDasharray="4 4"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">
              Dados insuficientes para exibir gráfico.
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider">
              Notificações
            </h3>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </div>
          {data.notifications.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma notificação nova.</p>
          ) : (
            <div className="space-y-3">
              {data.notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="flex gap-3 p-3 rounded-xl bg-muted/30 border border-border/20"
                >
                  <div className="h-8 w-8 shrink-0 rounded-lg bg-[#02e55c]/10 flex items-center justify-center">
                    <Bell className="h-3.5 w-3.5 text-[#02e55c]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {notif.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {notif.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Movements */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
        <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-4">
          Movimentações Recentes
        </h3>
        {data.recentMovements.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhuma movimentação encontrada.
          </p>
        ) : (
          <div className="space-y-2">
            {data.recentMovements.map((mov) => {
              const Icon =
                movementTypeIcons[mov.type] ?? ArrowUpRight;
              const isIncome =
                mov.type === "INTEREST" ||
                mov.type === "AMORTIZATION" ||
                mov.type === "SETTLEMENT";

              return (
                <div
                  key={mov.id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors"
                >
                  <div
                    className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${
                      isIncome
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {movementTypeLabels[mov.type] ?? mov.type}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {mov.operationName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-heading font-semibold ${
                        isIncome ? "text-emerald-400" : "text-foreground"
                      }`}
                    >
                      {isIncome ? "+" : "-"}{" "}
                      {formatCurrency(mov.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(mov.dueDate)}
                    </p>
                  </div>
                  <StatusBadge status={mov.status} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
