"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  TrendingUp,
  Users,
  ShieldCheck,
  Church,
  GraduationCap,
  DollarSign,
  Percent,
  Timer,
  Landmark,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PortfolioChart } from "@/components/dashboard/portfolio-chart";
import { BenchmarkChart } from "@/components/dashboard/benchmark-chart";
import { OperationsStatusChart } from "@/components/dashboard/operations-status-chart";
import { ConcentrationChart } from "@/components/dashboard/concentration-chart";
import { MaturitiesChart } from "@/components/dashboard/maturities-chart";
import { AlertCard } from "@/components/dashboard/alert-card";
import { formatCompactCurrency, formatPercentage } from "@/lib/utils";

interface DashboardData {
  kpis: {
    totalPortfolio: string;
    activeOperations: number;
    totalInvestors: number;
    pendingPayments: number;
    latePayments: number;
    defaultRate: string;
    preApprovedCases?: number;
    casesPreApproved?: number;
  };
  operationsByStatus: Array<{ status: string; count: number }>;
  borrowerTypeBreakdown: Array<{ type: string; count: number; totalAmount: string }>;
  recentOperations: Array<{
    code: string;
    projectName: string;
    borrowerName?: string;
    borrower?: { name: string; type: string };
    borrowerType?: "IGREJA" | "ESCOLA";
    status: string;
    totalAmount: string;
    annualRate: string;
    guaranteeRatio: number | string | null;
  }>;
  profitability: Array<{
    month: string;
    netzer: string;
    cdi: string;
    poupanca: string;
    portfolioValue: string;
  }>;
  extended: {
    avgTicketInvestor: string;
    avgTicketOperation: string;
    avgAnnualRate: string;
    avgTermMonths: number;
    monthlyFundraising: string;
    maturities30: number;
    maturities60: number;
    maturities90: number;
    topBorrowers: Array<{ name: string; type: string; totalExposure: string }>;
  };
}

interface Alert {
  title: string;
  message: string;
  type: "warning" | "info" | "success" | "error";
  time: string;
}

function generateAlerts(data: DashboardData): Alert[] {
  const alerts: Alert[] = [];

  alerts.push({
    title: "Inadimplência Zero",
    message: "A carteira de debêntures mantém 0% de inadimplência e 0 casos de litígio.",
    type: "success",
    time: "Sempre",
  });

  const preApproved = data.kpis.preApprovedCases ?? data.kpis.casesPreApproved ?? 0;
  if (preApproved > 0) {
    alerts.push({
      title: "Cases Pré-aprovados",
      message: `${preApproved} case(s) pré-aprovado(s) aguardando estruturação de debênture.`,
      type: "info",
      time: "Hoje",
    });
  }

  if (data.kpis.pendingPayments > 0) {
    alerts.push({
      title: "Pagamentos Pendentes",
      message: `${data.kpis.pendingPayments} pagamento(s) de juros pendente(s) aguardando processamento.`,
      type: "warning",
      time: "Hoje",
    });
  }

  const totalMaturities =
    (data.extended?.maturities30 ?? 0) +
    (data.extended?.maturities60 ?? 0) +
    (data.extended?.maturities90 ?? 0);
  if (totalMaturities > 0) {
    alerts.push({
      title: "Vencimentos Próximos",
      message: `${totalMaturities} debênture(s) vencem nos próximos 90 dias.`,
      type: "warning",
      time: "90 dias",
    });
  }

  const fundraising = data.operationsByStatus.find((s) => s.status === "FUNDRAISING");
  if (fundraising && fundraising.count > 0) {
    alerts.push({
      title: "Debêntures em Captação",
      message: `${fundraising.count} debênture(s) em fase de captação ativa.`,
      type: "info",
      time: "Hoje",
    });
  }

  return alerts;
}

function getCurrentMonthYear(): string {
  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];
  const now = new Date();
  return `${months[now.getMonth()]} ${now.getFullYear()}`;
}

function formatMonthLabel(isoDate: string): string {
  const date = new Date(isoDate);
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  return `${months[date.getMonth()]}/${String(date.getFullYear()).slice(2)}`;
}

/* ---------- Skeleton Components ---------- */

function SkeletonKpiCard() {
  return (
    <div className="bg-card backdrop-blur rounded-2xl p-6 border border-border animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-3 flex-1">
          <div className="h-3 w-24 bg-muted rounded" />
          <div className="h-8 w-32 bg-muted rounded" />
          <div className="h-5 w-16 bg-muted rounded-full" />
        </div>
        <div className="h-5 w-5 bg-muted rounded" />
      </div>
    </div>
  );
}

const SKELETON_HEIGHTS = [45, 65, 55, 80, 40, 70, 60, 50];

function SkeletonChart({ height = "h-[370px]" }: { height?: string }) {
  return (
    <div className={`bg-card backdrop-blur rounded-2xl p-6 border border-border animate-pulse ${height}`}>
      <div className="h-3 w-40 bg-muted rounded mb-6" />
      <div className="flex items-end gap-2 h-[calc(100%-3rem)]">
        {SKELETON_HEIGHTS.map((h, i) => (
          <div key={i} className="flex-1 bg-muted/50 rounded-t" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

function SkeletonAlerts() {
  return (
    <div className="space-y-3">
      <div className="h-3 w-20 bg-muted rounded mb-4 animate-pulse" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-card backdrop-blur rounded-2xl border border-border border-l-4 border-l-muted p-4 animate-pulse">
          <div className="flex items-start gap-3">
            <div className="h-5 w-5 bg-muted rounded mt-0.5" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-muted rounded" />
              <div className="h-3 w-full bg-muted/60 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SkeletonTable() {
  return (
    <div className="bg-card backdrop-blur rounded-2xl border border-border overflow-hidden animate-pulse">
      <div className="p-6 pb-0">
        <div className="h-3 w-36 bg-muted rounded" />
      </div>
      <div className="mt-4 px-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-6 py-4 border-b border-border/20 last:border-0">
            <div className="h-4 w-16 bg-muted rounded" />
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-4 w-16 bg-muted rounded-full" />
            <div className="h-4 w-10 bg-muted rounded-full" />
            <div className="h-4 w-24 bg-muted rounded ml-auto" />
            <div className="h-4 w-20 bg-muted rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Main Dashboard Page ---------- */

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/dashboard");
        if (!res.ok) throw new Error("Erro ao carregar dados do dashboard");
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro desconhecido");
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  /* ---------- Error State ---------- */
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold text-foreground">Dashboard Executivo</h2>
            <p className="mt-1 text-sm text-muted-foreground">Visão geral do portal administrativo.</p>
          </div>
          <span className="text-sm text-muted-foreground">{getCurrentMonthYear()}</span>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
          <p className="text-red-400 font-heading font-medium text-lg">Falha ao carregar o dashboard</p>
          <p className="text-red-400/70 text-sm mt-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Loading State ---------- */
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold text-foreground">Dashboard Executivo</h2>
            <p className="mt-1 text-sm text-muted-foreground">Visão geral do portal administrativo.</p>
          </div>
          <span className="text-sm text-muted-foreground">{getCurrentMonthYear()}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (<SkeletonKpiCard key={i} />))}
        </div>
        <div className="grid grid-cols-1 gap-4"><SkeletonChart /></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><SkeletonChart /></div>
          <SkeletonAlerts />
        </div>
        <SkeletonTable />
      </div>
    );
  }

  /* ---------- Data Preparation ---------- */
  const portfolioData = data.profitability.map((p) => ({
    month: formatMonthLabel(p.month),
    value: parseFloat(p.portfolioValue),
  }));

  const benchmarkData = data.profitability.map((p) => ({
    month: formatMonthLabel(p.month),
    netzer: parseFloat(p.netzer),
    cdi: parseFloat(p.cdi),
    poupanca: parseFloat(p.poupanca),
  }));

  const alerts = generateAlerts(data);

  const portfolioChange =
    portfolioData.length >= 2
      ? ((portfolioData[portfolioData.length - 1].value - portfolioData[portfolioData.length - 2].value) /
          portfolioData[portfolioData.length - 2].value) * 100
      : 0;

  const ext = data.extended;

  /* ---------- Render ---------- */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Dashboard Executivo</h2>
          <p className="mt-1 text-sm text-muted-foreground">Visão geral do portal administrativo.</p>
        </div>
        <span className="text-sm text-muted-foreground bg-card border border-border rounded-lg px-3 py-1.5">
          {getCurrentMonthYear()}
        </span>
      </div>

      {/* KPI Cards — Row 1: Financial Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Carteira Originada"
          value={formatCompactCurrency(data.kpis.totalPortfolio)}
          change={Math.abs(portfolioChange)}
          changeType={portfolioChange >= 0 ? "up" : "down"}
          icon={Briefcase}
        />
        <KpiCard
          title="Debêntures Ativas"
          value={String(data.kpis.activeOperations)}
          icon={TrendingUp}
        />
        <KpiCard
          title="Inadimplência"
          value={formatPercentage(data.kpis.defaultRate ?? "0")}
          icon={ShieldCheck}
        />
        <KpiCard
          title="Investidores"
          value={String(data.kpis.totalInvestors)}
          icon={Users}
        />
      </div>

      {/* KPI Cards — Row 2: Operational Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Ticket Médio / Investidor"
          value={ext ? formatCompactCurrency(ext.avgTicketInvestor) : "-"}
          icon={DollarSign}
        />
        <KpiCard
          title="Taxa Média a.a."
          value={ext ? `${formatPercentage(ext.avgAnnualRate)} a.a.` : "-"}
          icon={Percent}
        />
        <KpiCard
          title="Prazo Médio"
          value={ext ? `${ext.avgTermMonths} meses` : "-"}
          icon={Timer}
        />
        <KpiCard
          title="Captação do Mês"
          value={ext ? formatCompactCurrency(ext.monthlyFundraising) : "-"}
          icon={Landmark}
        />
      </div>

      {/* Charts Row 1: Portfolio Evolution (full width) */}
      <PortfolioChart data={portfolioData} />

      {/* Charts Row 2: Benchmarks (2/3) + Alerts (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <BenchmarkChart data={benchmarkData} />
        </div>
        <div className="space-y-3">
          <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider">Alertas</h3>
          {alerts.length > 0 ? (
            alerts.map((alert, index) => (
              <AlertCard key={index} title={alert.title} message={alert.message} type={alert.type} time={alert.time} />
            ))
          ) : (
            <div className="bg-card backdrop-blur rounded-2xl border border-border p-6 text-center">
              <p className="text-sm text-muted-foreground">Nenhum alerta no momento.</p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 3: Operations Status + Concentration + Maturities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <OperationsStatusChart data={data.operationsByStatus} />
        {ext?.topBorrowers && ext.topBorrowers.length > 0 && (
          <ConcentrationChart data={ext.topBorrowers} />
        )}
        {ext && (
          <MaturitiesChart
            maturities30={ext.maturities30}
            maturities60={ext.maturities60}
            maturities90={ext.maturities90}
          />
        )}
      </div>

      {/* Recent Operations Table */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border overflow-hidden">
        <div className="p-6 pb-0">
          <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider">
            Debêntures Recentes
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full mt-4">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground px-6 pb-3">Código</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-6 pb-3">Tomador</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-6 pb-3">Projeto</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-6 pb-3">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-6 pb-3">Garantia</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-6 pb-3">Valor</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-6 pb-3">Taxa</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOperations.map((op) => {
                const borrowerName = op.borrowerName ?? op.borrower?.name ?? "";
                const borrowerType = op.borrowerType ?? op.borrower?.type ?? "";
                const ratio = parseFloat(String(op.guaranteeRatio ?? 0));
                return (
                  <tr key={op.code} className="border-b border-border/20 last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4 text-sm font-heading font-medium text-foreground">{op.code}</td>
                    <td className="px-6 py-4 text-sm text-foreground/80">
                      <div className="flex items-center gap-2">
                        {borrowerType === "IGREJA" ? (
                          <Church className="h-4 w-4 text-amber-400" />
                        ) : (
                          <GraduationCap className="h-4 w-4 text-blue-400" />
                        )}
                        <span>{borrowerName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{op.projectName}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        op.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" :
                        op.status === "FUNDRAISING" ? "bg-blue-500/10 text-blue-400" :
                        "bg-muted/50 text-muted-foreground"
                      }`}>
                        {op.status === "ACTIVE" ? "Ativa" :
                         op.status === "FUNDRAISING" ? "Captação" :
                         op.status === "SETTLED" ? "Liquidada" : op.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        ratio >= 5 ? "bg-emerald-500/10 text-emerald-400" :
                        ratio >= 3 ? "bg-blue-500/10 text-blue-400" :
                        "bg-yellow-500/10 text-yellow-400"
                      }`}>
                        {ratio.toFixed(1)}x
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-foreground/80 font-heading">
                      {formatCompactCurrency(op.totalAmount)}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-foreground/80 font-heading">
                      {formatPercentage(op.annualRate)} a.a.
                    </td>
                  </tr>
                );
              })}
              {data.recentOperations.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-sm text-muted-foreground">
                    Nenhuma debênture encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
