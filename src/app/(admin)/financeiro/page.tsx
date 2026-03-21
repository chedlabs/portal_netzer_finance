"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DollarSign,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface FinancialKpis {
  totalReceivables: string;
  totalOverdue: string;
  paidThisMonth: string;
  projection30Days: string;
}

interface PaymentRow {
  id: string;
  operationCode: string;
  operationName: string;
  type: string;
  amount: string;
  dueDate: string;
  status: string;
  [key: string]: unknown;
}

interface CashFlowItem {
  month: string;
  receivables: string;
  payments: string;
}

interface FinancialData {
  kpis: FinancialKpis;
  upcomingPayments: PaymentRow[];
  overduePayments: PaymentRow[];
  cashFlow: CashFlowItem[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const MOVEMENT_TYPE_LABELS: Record<string, string> = {
  DEPOSIT: "Depósito",
  INTEREST: "Juros",
  AMORTIZATION: "Amortização",
  SETTLEMENT: "Liquidação",
  FEE: "Taxa",
};

const MONTH_LABELS: Record<string, string> = {
  "01": "Jan",
  "02": "Fev",
  "03": "Mar",
  "04": "Abr",
  "05": "Mai",
  "06": "Jun",
  "07": "Jul",
  "08": "Ago",
  "09": "Set",
  "10": "Out",
  "11": "Nov",
  "12": "Dez",
};

function formatMonthLabel(month: string) {
  const [year, mon] = month.split("-");
  return `${MONTH_LABELS[mon] ?? mon}/${year.slice(2)}`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function FinanceiroPage() {
  const [data, setData] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [markingPaid, setMarkingPaid] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/financial");
      const json = await res.json();
      setData(json);
    } catch {
      console.error("Erro ao carregar dados financeiros");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleMarkPaid(id: string) {
    setMarkingPaid(id);
    try {
      const res = await fetch(`/api/financial/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "PAID",
          paidDate: new Date().toISOString(),
        }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch {
      console.error("Erro ao marcar como pago");
    } finally {
      setMarkingPaid(null);
    }
  }

  const paymentColumns: Column<PaymentRow>[] = [
    {
      key: "dueDate",
      header: "Data",
      sortable: true,
      render: (row) => formatDate(row.dueDate),
    },
    { key: "operationCode", header: "Operação", sortable: true },
    {
      key: "type",
      header: "Tipo",
      render: (row) => MOVEMENT_TYPE_LABELS[row.type] ?? row.type,
    },
    {
      key: "amount",
      header: "Valor",
      sortable: true,
      render: (row) => (
        <span className="font-medium text-white">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleMarkPaid(row.id);
          }}
          disabled={markingPaid === row.id}
          className="rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-600/30 disabled:opacity-50"
        >
          {markingPaid === row.id ? "Salvando..." : "Marcar como Pago"}
        </button>
      ),
    },
  ];

  const overdueColumns: Column<PaymentRow>[] = [
    {
      key: "dueDate",
      header: "Vencimento",
      sortable: true,
      render: (row) => (
        <span className="text-red-400">{formatDate(row.dueDate)}</span>
      ),
    },
    { key: "operationCode", header: "Operação", sortable: true },
    {
      key: "type",
      header: "Tipo",
      render: (row) => MOVEMENT_TYPE_LABELS[row.type] ?? row.type,
    },
    {
      key: "amount",
      header: "Valor",
      sortable: true,
      render: (row) => (
        <span className="font-medium text-red-400">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleMarkPaid(row.id);
          }}
          disabled={markingPaid === row.id}
          className="rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-600/30 disabled:opacity-50"
        >
          {markingPaid === row.id ? "Salvando..." : "Marcar como Pago"}
        </button>
      ),
    },
  ];

  // Chart data
  const chartData = (data?.cashFlow ?? []).map((cf) => ({
    month: formatMonthLabel(cf.month),
    Recebíveis: parseFloat(cf.receivables),
    Pagamentos: parseFloat(cf.payments),
  }));

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-500">
        Carregando dados financeiros...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-zinc-100">
          Fluxo Financeiro
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Gerencie pagamentos, recebimentos e projeções de caixa.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total a Receber"
          value={formatCurrency(data?.kpis.totalReceivables ?? "0")}
          change={0}
          changeType="up"
          icon={DollarSign}
        />
        <KpiCard
          title="Total em Atraso"
          value={formatCurrency(data?.kpis.totalOverdue ?? "0")}
          change={0}
          changeType="down"
          icon={AlertTriangle}
        />
        <KpiCard
          title="Recebido no Mês"
          value={formatCurrency(data?.kpis.paidThisMonth ?? "0")}
          change={0}
          changeType="up"
          icon={CheckCircle}
        />
        <KpiCard
          title="Projeção 30 dias"
          value={formatCurrency(data?.kpis.projection30Days ?? "0")}
          change={0}
          changeType="up"
          icon={TrendingUp}
        />
      </div>

      {/* Cash Flow Chart */}
      {chartData.length > 0 && (
        <div className="rounded-2xl border border-zinc-800/30 bg-zinc-900/40 p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Projeção de Fluxo de Caixa
          </h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis
                dataKey="month"
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={{ stroke: "#3f3f46" }}
              />
              <YAxis
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={{ stroke: "#3f3f46" }}
                tickFormatter={(v: number) =>
                  `R$ ${(v / 1000).toFixed(0)}k`
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  border: "1px solid #3f3f46",
                  borderRadius: "12px",
                  color: "#e4e4e7",
                }}
                formatter={(value) => [
                  `R$ ${Number(value).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
                ]}
              />
              <Legend
                wrapperStyle={{ color: "#a1a1aa", fontSize: 12 }}
              />
              <Bar
                dataKey="Recebíveis"
                fill="#02e55c"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="Pagamentos"
                fill="#ba1a1a"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Upcoming Payments */}
      <div className="space-y-3">
        <h3 className="font-heading text-lg font-semibold text-zinc-100">
          Agenda de Pagamentos
        </h3>
        <DataTable
          columns={paymentColumns}
          data={data?.upcomingPayments ?? []}
          emptyMessage="Nenhum pagamento pendente nos próximos 30 dias."
        />
      </div>

      {/* Overdue Payments */}
      {(data?.overduePayments?.length ?? 0) > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <h3 className="font-heading text-lg font-semibold text-red-400">
              Em Atraso
            </h3>
          </div>
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-1">
            <DataTable
              columns={overdueColumns}
              data={data?.overduePayments ?? []}
              emptyMessage="Nenhum pagamento em atraso."
            />
          </div>
        </div>
      )}
    </div>
  );
}
