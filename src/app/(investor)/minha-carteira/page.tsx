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
  Church,
  GraduationCap,
  Shield,
} from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
import {
  formatCurrency,
  formatCompactCurrency,
  formatPercentage,
  formatDate,
} from "@/lib/utils";

interface Investment {
  id: string;
  operationName: string;
  operationCode: string;
  borrower: string;
  borrowerType: "IGREJA" | "ESCOLA";
  amount: string;
  personalRate: string;
  currentBalance: string;
  status: string;
  operationStatus: string;
  guaranteeRatio: number;
  termMonths: number;
  startDate: string;
  endDate: string;
  investedAt: string;
  totalAmount: string;
  fundedAmount: string;
  interestType: string;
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
}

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
        <div className="h-8 w-56 rounded-lg bg-muted animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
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
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Minha Carteira
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe seus investimentos em tempo real.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#02e55c]/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-[#02e55c]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Total Investido
              </p>
              <p className="text-lg font-heading font-bold text-foreground">
                {formatCompactCurrency(data.summary.totalInvested)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#02e55c]/10 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-[#02e55c]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Saldo Atual
              </p>
              <p className="text-lg font-heading font-bold text-foreground">
                {formatCompactCurrency(data.summary.currentBalance)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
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
        <div className="bg-card backdrop-blur rounded-2xl border border-border p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Ativos
              </p>
              <p className="text-lg font-heading font-bold text-foreground">
                {data.summary.activeInvestments}{" "}
                <span className="text-sm text-muted-foreground font-normal">
                  / {data.summary.totalInvestments}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>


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
              className="bg-card backdrop-blur rounded-2xl border border-border p-6 transition-all hover:border-border/40 cursor-pointer"
              onClick={() =>
                setSelectedId(isExpanded ? null : inv.id)
              }
            >
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {inv.borrowerType === "IGREJA" ? (
                      <Church className="h-4 w-4 text-amber-400 shrink-0" />
                    ) : (
                      <GraduationCap className="h-4 w-4 text-blue-400 shrink-0" />
                    )}
                    <span className="text-xs font-medium text-muted-foreground uppercase">
                      Debênture
                    </span>
                    <StatusBadge status={inv.status} />
                  </div>
                  <h3 className="text-base font-heading font-semibold text-foreground truncate">
                    {inv.operationName}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {inv.operationCode} &middot; {inv.borrower}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Investido</p>
                  <p className="text-sm font-heading font-semibold text-foreground">
                    {formatCurrency(inv.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Debêntures</p>
                  <p className="text-sm font-heading font-semibold text-foreground">
                    {Math.floor(parseFloat(inv.amount) / 1000)} un.
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Taxa</p>
                  <p className="text-sm font-heading font-semibold text-foreground">
                    {formatPercentage(inv.personalRate)} a.a.
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Garantia</p>
                  <p className="text-sm font-heading font-semibold">
                    <span className={`inline-flex items-center gap-1 ${
                      parseFloat(String(inv.guaranteeRatio ?? 0)) >= 5 ? "text-emerald-400" :
                      parseFloat(String(inv.guaranteeRatio ?? 0)) >= 3 ? "text-blue-400" :
                      "text-yellow-400"
                    }`}>
                      <Shield className="h-3 w-3" />
                      {parseFloat(String(inv.guaranteeRatio ?? 0)).toFixed(1)}x
                    </span>
                  </p>
                </div>
              </div>

              {/* Funding progress bar */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">Captação</span>
                  <span className="text-xs text-muted-foreground">
                    {fundedPct.toFixed(0)}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#02e55c] transition-all"
                    style={{ width: `${Math.min(fundedPct, 100)}%` }}
                  />
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-border space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Rating</span>
                      <p className="font-medium text-emerald-400">AAA</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Prazo</span>
                      <p className="font-medium text-foreground">
                        {inv.termMonths} meses
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Saldo Atual</span>
                      <p className="font-medium text-emerald-400">
                        {formatCurrency(inv.currentBalance)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Pagamento Juros</span>
                      <p className="font-medium text-foreground">
                        {inv.interestType ?? "Mensal"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Início</span>
                      <p className="font-medium text-foreground">
                        {formatDate(inv.startDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vencimento</span>
                      <p className="font-medium text-foreground">
                        {formatDate(inv.endDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Status Operação</span>
                      <StatusBadge status={inv.operationStatus} />
                    </div>
                    <div>
                      <span className="text-muted-foreground">Contrato</span>
                      <p className="font-medium text-foreground">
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
        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
          <Wallet className="h-10 w-10 mb-3 text-muted-foreground" />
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
            className="bg-card rounded-2xl border border-border p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  {selectedInvestment.borrowerType === "IGREJA" ? (
                    <Church className="h-4 w-4 text-amber-400" />
                  ) : (
                    <GraduationCap className="h-4 w-4 text-blue-400" />
                  )}
                  <span className="text-xs font-medium text-muted-foreground uppercase">
                    Debênture
                  </span>
                </div>
                <h3 className="text-lg font-heading font-bold text-foreground">
                  {selectedInvestment.operationName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Investido</span>
                <p className="font-heading font-semibold text-foreground">
                  {formatCurrency(selectedInvestment.amount)}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Saldo Atual</span>
                <p className="font-heading font-semibold text-emerald-400">
                  {formatCurrency(selectedInvestment.currentBalance)}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Taxa Pessoal</span>
                <p className="font-medium text-foreground">
                  {formatPercentage(selectedInvestment.personalRate)} a.a.
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Garantia</span>
                <p className="font-medium text-emerald-400">
                  {parseFloat(String(selectedInvestment.guaranteeRatio ?? 0)).toFixed(1)}x
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Prazo</span>
                <p className="font-medium text-foreground">
                  {selectedInvestment.termMonths} meses
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={selectedInvestment.status} />
              </div>
              <div>
                <span className="text-muted-foreground">Início</span>
                <p className="font-medium text-foreground">
                  {formatDate(selectedInvestment.startDate)}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Vencimento</span>
                <p className="font-medium text-foreground">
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
