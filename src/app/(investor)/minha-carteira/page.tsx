"use client";

import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  DollarSign,
  BarChart3,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
import {
  formatCurrency,
  formatPercentage,
  formatDate,
} from "@/lib/utils";

interface Investment {
  id: string;
  operationName: string;
  operationCode: string;
  category: string;
  borrower: string;
  amount: string;
  personalRate: string;
  currentBalance: string;
  status: string;
  operationStatus: string;
  rating: string;
  termMonths: number;
  startDate: string;
  endDate: string;
  investedAt: string;
  totalAmount: string;
  fundedAmount: string;
  hasContract: boolean;
}

interface PortfolioData {
  investments: Investment[];
  summary: {
    totalInvested: string;
    currentBalance: string;
    totalInvestments: number;
    activeInvestments: number;
    profitability: string;
  };
  byCategory: Array<{
    category: string;
    count: number;
    amount: string;
    balance: string;
  }>;
}

const categoryLabels: Record<string, string> = {
  CRI: "CRI",
  CRA: "CRA",
  DEBENTURE: "Debênture",
  CCB: "CCB",
  FIDC: "FIDC",
};

const categoryColors: Record<string, string> = {
  CRI: "bg-emerald-500",
  CRA: "bg-blue-500",
  DEBENTURE: "bg-purple-500",
  CCB: "bg-amber-500",
  FIDC: "bg-pink-500",
};

export default function MinhaCarteiraPage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/investor/portfolio");
        if (res.ok) {
          setData(await res.json());
        }
      } catch (err) {
        console.error("Erro ao carregar carteira:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 rounded-lg bg-zinc-800/50 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-zinc-900/40 border border-zinc-800/30 animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-zinc-900/40 border border-zinc-800/30 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-500">
        Erro ao carregar carteira. Tente novamente mais tarde.
      </div>
    );
  }

  const profitNum = parseFloat(data.summary.profitability);
  const selectedInvestment = data.investments.find(
    (i) => i.id === selectedId
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-zinc-100">
          Minha Carteira
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Acompanhe seus investimentos em tempo real.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#02e55c]/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-[#02e55c]" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">
                Total Investido
              </p>
              <p className="text-lg font-heading font-bold text-white">
                {formatCurrency(data.summary.totalInvested)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#02e55c]/10 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-[#02e55c]" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">
                Saldo Atual
              </p>
              <p className="text-lg font-heading font-bold text-white">
                {formatCurrency(data.summary.currentBalance)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">
                Rentabilidade
              </p>
              <p
                className={`text-lg font-heading font-bold ${
                  profitNum >= 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {profitNum >= 0 ? "+" : ""}
                {formatPercentage(profitNum)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">
                Ativos
              </p>
              <p className="text-lg font-heading font-bold text-white">
                {data.summary.activeInvestments}{" "}
                <span className="text-sm text-zinc-500 font-normal">
                  / {data.summary.totalInvestments}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {data.byCategory.length > 0 && (
        <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-6">
          <h3 className="text-sm text-zinc-400 font-heading uppercase tracking-wider mb-4">
            Distribuição por Categoria
          </h3>
          <div className="flex gap-2 h-3 rounded-full overflow-hidden bg-zinc-800/60 mb-4">
            {data.byCategory.map((cat) => {
              const pct =
                (parseFloat(cat.amount) /
                  parseFloat(data.summary.totalInvested)) *
                100;
              return (
                <div
                  key={cat.category}
                  className={`${
                    categoryColors[cat.category] ?? "bg-zinc-600"
                  } transition-all`}
                  style={{ width: `${pct}%` }}
                  title={`${categoryLabels[cat.category] ?? cat.category}: ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4">
            {data.byCategory.map((cat) => (
              <div key={cat.category} className="flex items-center gap-2">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${
                    categoryColors[cat.category] ?? "bg-zinc-600"
                  }`}
                />
                <span className="text-xs text-zinc-400">
                  {categoryLabels[cat.category] ?? cat.category}{" "}
                  <span className="text-zinc-500">({cat.count})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Investment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.investments.map((inv) => {
          const funded = parseFloat(inv.fundedAmount);
          const total = parseFloat(inv.totalAmount);
          const fundedPct = total > 0 ? (funded / total) * 100 : 0;
          const isExpanded = selectedId === inv.id;

          return (
            <div
              key={inv.id}
              className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-6 transition-all hover:border-zinc-700/40 cursor-pointer"
              onClick={() =>
                setSelectedId(isExpanded ? null : inv.id)
              }
            >
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-zinc-500 uppercase">
                      {categoryLabels[inv.category] ?? inv.category}
                    </span>
                    <StatusBadge status={inv.status} />
                  </div>
                  <h3 className="text-base font-heading font-semibold text-zinc-100 truncate">
                    {inv.operationName}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {inv.operationCode} &middot; {inv.borrower}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-zinc-500 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-zinc-500 shrink-0" />
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-xs text-zinc-500">Investido</p>
                  <p className="text-sm font-heading font-semibold text-white">
                    {formatCurrency(inv.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Saldo</p>
                  <p className="text-sm font-heading font-semibold text-emerald-400">
                    {formatCurrency(inv.currentBalance)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Taxa</p>
                  <p className="text-sm font-heading font-semibold text-white">
                    {formatPercentage(inv.personalRate)} a.a.
                  </p>
                </div>
              </div>

              {/* Funding progress bar */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-zinc-500">Captação</span>
                  <span className="text-xs text-zinc-400">
                    {fundedPct.toFixed(0)}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800/60 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#02e55c] transition-all"
                    style={{ width: `${Math.min(fundedPct, 100)}%` }}
                  />
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-zinc-800/30 space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-zinc-500">Rating</span>
                      <p className="font-medium text-zinc-200">{inv.rating}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Prazo</span>
                      <p className="font-medium text-zinc-200">
                        {inv.termMonths} meses
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Início</span>
                      <p className="font-medium text-zinc-200">
                        {formatDate(inv.startDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Vencimento</span>
                      <p className="font-medium text-zinc-200">
                        {formatDate(inv.endDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Status Operação</span>
                      <StatusBadge status={inv.operationStatus} />
                    </div>
                    <div>
                      <span className="text-zinc-500">Contrato</span>
                      <p className="font-medium text-zinc-200">
                        {inv.hasContract ? "Assinado" : "Pendente"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {data.investments.length === 0 && (
        <div className="flex flex-col items-center justify-center h-48 text-zinc-500">
          <Wallet className="h-10 w-10 mb-3 text-zinc-700" />
          <p>Nenhum investimento encontrado.</p>
        </div>
      )}

      {/* Detail Modal Overlay */}
      {selectedInvestment && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 lg:hidden"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="bg-zinc-950 rounded-2xl border border-zinc-800/30 p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-medium text-zinc-500 uppercase">
                  {categoryLabels[selectedInvestment.category] ??
                    selectedInvestment.category}
                </span>
                <h3 className="text-lg font-heading font-bold text-zinc-100">
                  {selectedInvestment.operationName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-zinc-500">Investido</span>
                <p className="font-heading font-semibold text-white">
                  {formatCurrency(selectedInvestment.amount)}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Saldo Atual</span>
                <p className="font-heading font-semibold text-emerald-400">
                  {formatCurrency(selectedInvestment.currentBalance)}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Taxa Pessoal</span>
                <p className="font-medium text-zinc-200">
                  {formatPercentage(selectedInvestment.personalRate)} a.a.
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Rating</span>
                <p className="font-medium text-zinc-200">
                  {selectedInvestment.rating}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Prazo</span>
                <p className="font-medium text-zinc-200">
                  {selectedInvestment.termMonths} meses
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Status</span>
                <StatusBadge status={selectedInvestment.status} />
              </div>
              <div>
                <span className="text-zinc-500">Início</span>
                <p className="font-medium text-zinc-200">
                  {formatDate(selectedInvestment.startDate)}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Vencimento</span>
                <p className="font-medium text-zinc-200">
                  {formatDate(selectedInvestment.endDate)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
