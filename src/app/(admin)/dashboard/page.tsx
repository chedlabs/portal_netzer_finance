"use client";

import { useEffect, useState } from "react";
import { Briefcase, TrendingUp, Users, Clock } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PortfolioChart } from "@/components/dashboard/portfolio-chart";
import { BenchmarkChart } from "@/components/dashboard/benchmark-chart";
import { OperationsStatusChart } from "@/components/dashboard/operations-status-chart";
import { AlertCard } from "@/components/dashboard/alert-card";
import { RecentOperationsTable } from "@/components/dashboard/recent-operations-table";
import { formatCurrency } from "@/lib/utils";

interface DashboardData {
  kpis: {
    totalPortfolio: string;
    activeOperations: number;
    totalInvestors: number;
    pendingPayments: number;
    latePayments: number;
  };
  operationsByStatus: Array<{ status: string; count: number }>;
  recentOperations: Array<{
    code: string;
    projectName: string;
    status: string;
    rating: string;
    totalAmount: string;
    annualRate: string;
  }>;
  profitability: Array<{
    month: string;
    netzer: string;
    cdi: string;
    poupanca: string;
    portfolioValue: string;
  }>;
}

interface Alert {
  title: string;
  message: string;
  type: "warning" | "info" | "success" | "error";
  time: string;
}

function generateAlerts(data: DashboardData): Alert[] {
  const alerts: Alert[] = [];

  if (data.kpis.latePayments > 0) {
    alerts.push({
      title: "Pagamentos em Atraso",
      message: `Existem ${data.kpis.latePayments} pagamento(s) em atraso que necessitam de atenção imediata.`,
      type: "error",
      time: "Agora",
    });
  }

  if (data.kpis.pendingPayments > 0) {
    alerts.push({
      title: "Pagamentos Pendentes",
      message: `${data.kpis.pendingPayments} pagamento(s) pendente(s) aguardando processamento.`,
      type: "warning",
      time: "Hoje",
    });
  }

  const fundraising = data.operationsByStatus.find(
    (s) => s.status === "FUNDRAISING"
  );
  if (fundraising && fundraising.count > 0) {
    alerts.push({
      title: "Operações em Captação",
      message: `${fundraising.count} operação(ões) em fase de captação ativa.`,
      type: "info",
      time: "Hoje",
    });
  }

  if (data.recentOperations.length > 0) {
    alerts.push({
      title: "Nova Operação Registrada",
      message: `Operação ${data.recentOperations[0].code} - ${data.recentOperations[0].projectName} foi adicionada recentemente.`,
      type: "success",
      time: "Recente",
    });
  }

  const lateOps = data.operationsByStatus.find((s) => s.status === "LATE");
  if (lateOps && lateOps.count > 0) {
    alerts.push({
      title: "Operações Atrasadas",
      message: `${lateOps.count} operação(ões) com status atrasado no portfólio.`,
      type: "warning",
      time: "Hoje",
    });
  }

  return alerts;
}

function getCurrentMonthYear(): string {
  const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];
  const now = new Date();
  return `${months[now.getMonth()]} ${now.getFullYear()}`;
}

function formatMonthLabel(isoDate: string): string {
  const date = new Date(isoDate);
  const months = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ];
  return `${months[date.getMonth()]}/${String(date.getFullYear()).slice(2)}`;
}

/* ---------- Skeleton Components ---------- */

function SkeletonKpiCard() {
  return (
    <div className="bg-zinc-900/40 backdrop-blur rounded-2xl p-6 border border-zinc-800/30 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-3 flex-1">
          <div className="h-3 w-24 bg-zinc-800 rounded" />
          <div className="h-8 w-32 bg-zinc-800 rounded" />
          <div className="h-5 w-16 bg-zinc-800 rounded-full" />
        </div>
        <div className="h-5 w-5 bg-zinc-800 rounded" />
      </div>
    </div>
  );
}

function SkeletonChart({ height = "h-[370px]" }: { height?: string }) {
  return (
    <div
      className={`bg-zinc-900/40 backdrop-blur rounded-2xl p-6 border border-zinc-800/30 animate-pulse ${height}`}
    >
      <div className="h-3 w-40 bg-zinc-800 rounded mb-6" />
      <div className="flex items-end gap-2 h-[calc(100%-3rem)]">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-zinc-800/50 rounded-t"
            style={{ height: `${30 + Math.random() * 60}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function SkeletonAlerts() {
  return (
    <div className="space-y-3">
      <div className="h-3 w-20 bg-zinc-800 rounded mb-4 animate-pulse" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 border-l-4 border-l-zinc-700 p-4 animate-pulse"
        >
          <div className="flex items-start gap-3">
            <div className="h-5 w-5 bg-zinc-800 rounded mt-0.5" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-zinc-800 rounded" />
              <div className="h-3 w-full bg-zinc-800/60 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SkeletonTable() {
  return (
    <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 overflow-hidden animate-pulse">
      <div className="p-6 pb-0">
        <div className="h-3 w-36 bg-zinc-800 rounded" />
      </div>
      <div className="mt-4 px-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex gap-6 py-4 border-b border-zinc-800/20 last:border-0"
          >
            <div className="h-4 w-16 bg-zinc-800 rounded" />
            <div className="h-4 w-32 bg-zinc-800 rounded" />
            <div className="h-4 w-16 bg-zinc-800 rounded-full" />
            <div className="h-4 w-10 bg-zinc-800 rounded-full" />
            <div className="h-4 w-24 bg-zinc-800 rounded ml-auto" />
            <div className="h-4 w-20 bg-zinc-800 rounded" />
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
        if (!res.ok) {
          throw new Error("Erro ao carregar dados do dashboard");
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro desconhecido"
        );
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
            <h2 className="font-heading text-2xl font-bold text-zinc-100">
              Dashboard Executivo
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Visão geral do portal administrativo.
            </p>
          </div>
          <span className="text-sm text-zinc-500">{getCurrentMonthYear()}</span>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
          <p className="text-red-400 font-heading font-medium text-lg">
            Falha ao carregar o dashboard
          </p>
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
            <h2 className="font-heading text-2xl font-bold text-zinc-100">
              Dashboard Executivo
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Visão geral do portal administrativo.
            </p>
          </div>
          <span className="text-sm text-zinc-500">{getCurrentMonthYear()}</span>
        </div>

        {/* KPI Skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonKpiCard key={i} />
          ))}
        </div>

        {/* Charts Skeletons */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <SkeletonChart />
          </div>
          <SkeletonChart height="h-[370px]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <SkeletonChart />
          </div>
          <SkeletonAlerts />
        </div>

        {/* Table Skeleton */}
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

  // Calculate a simple portfolio change percentage (last two entries)
  const portfolioChange =
    portfolioData.length >= 2
      ? ((portfolioData[portfolioData.length - 1].value -
          portfolioData[portfolioData.length - 2].value) /
          portfolioData[portfolioData.length - 2].value) *
        100
      : 0;

  /* ---------- Render ---------- */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-zinc-100">
            Dashboard Executivo
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Visão geral do portal administrativo.
          </p>
        </div>
        <span className="text-sm text-zinc-500 bg-zinc-900/40 border border-zinc-800/30 rounded-lg px-3 py-1.5">
          {getCurrentMonthYear()}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Carteira Total"
          value={formatCurrency(data.kpis.totalPortfolio)}
          change={Math.abs(portfolioChange)}
          changeType={portfolioChange >= 0 ? "up" : "down"}
          icon={Briefcase}
        />
        <KpiCard
          title="Operações Ativas"
          value={String(data.kpis.activeOperations)}
          change={data.kpis.activeOperations > 0 ? 12.5 : 0}
          changeType="up"
          icon={TrendingUp}
        />
        <KpiCard
          title="Investidores"
          value={String(data.kpis.totalInvestors)}
          change={data.kpis.totalInvestors > 0 ? 8.3 : 0}
          changeType="up"
          icon={Users}
        />
        <KpiCard
          title="Pagamentos Pendentes"
          value={String(data.kpis.pendingPayments)}
          change={data.kpis.latePayments}
          changeType={data.kpis.latePayments > 0 ? "down" : "up"}
          icon={Clock}
        />
      </div>

      {/* Charts Row 1: Portfolio (2/3) + Operations Status (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <PortfolioChart data={portfolioData} />
        </div>
        <div>
          <OperationsStatusChart data={data.operationsByStatus} />
        </div>
      </div>

      {/* Charts Row 2: Benchmarks (2/3) + Alerts (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <BenchmarkChart data={benchmarkData} />
        </div>
        <div className="space-y-3">
          <h3 className="text-sm text-zinc-400 font-heading uppercase tracking-wider">
            Alertas
          </h3>
          {alerts.length > 0 ? (
            alerts.map((alert, index) => (
              <AlertCard
                key={index}
                title={alert.title}
                message={alert.message}
                type={alert.type}
                time={alert.time}
              />
            ))
          ) : (
            <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-6 text-center">
              <p className="text-sm text-zinc-500">Nenhum alerta no momento.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Operations Table */}
      <RecentOperationsTable operations={data.recentOperations} />
    </div>
  );
}
