"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Church, GraduationCap, Shield } from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCurrency, formatPercentage, formatDate, formatCpfCnpj } from "@/lib/utils";

interface OperationDetail {
  id: string;
  code: string;
  projectName: string;
  borrower: string;
  borrowerCnpj: string;
  borrowerType: "IGREJA" | "ESCOLA";
  borrowerLeader: string | null;
  borrowerMembers: number | null;
  borrowerCity: string | null;
  borrowerState: string | null;
  totalAmount: string;
  fundedAmount: string;
  availableAmount: string;
  annualRate: string;
  cdiPercentage: string | null;
  termMonths: number;
  gracePeriodDays: number;
  interestType: string | null;
  startDate: string;
  endDate: string;
  status: string;
  guaranteeType: string | null;
  guaranteeValue: string | null;
  guaranteeRatio: number | null;
  guarantorAssets: string | null;
  region: string | null;
  createdAt: string;
  investorCount: number;
  investments: Array<{
    id: string;
    amount: string;
    personalRate: string;
    currentBalance: string;
    status: string;
    investedAt: string;
    investor: {
      id: string;
      cpfCnpj: string;
      profile: { name: string; email: string };
    };
  }>;
  contracts: Array<{
    id: string;
    title: string;
    type: string;
    status: string;
    storagePath: string;
    signedAt: string | null;
    createdAt: string;
  }>;
  financialMovements: Array<{
    id: string;
    type: string;
    amount: string;
    dueDate: string;
    paidDate: string | null;
    status: string;
  }>;
}

const TABS = [
  { key: "overview", label: "Visão Geral" },
  { key: "investors", label: "Investidores" },
  { key: "payments", label: "Pagamentos" },
  { key: "documents", label: "Documentos" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function OperationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [operation, setOperation] = useState<OperationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/operations/${id}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setOperation(data);
      } catch {
        console.error("Erro ao carregar operação");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Carregando...
      </div>
    );
  }

  if (!operation) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Operação não encontrada.
      </div>
    );
  }

  const cardClass = "bg-card backdrop-blur rounded-2xl border border-border p-6";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/carteira")}
          className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              {operation.code}
            </h2>
            <StatusBadge status={operation.status} />
            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
              AAA
            </span>
            {operation.borrowerType === "IGREJA" ? (
              <Church className="h-4 w-4 text-amber-400" />
            ) : (
              <GraduationCap className="h-4 w-4 text-blue-400" />
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{operation.projectName} — {operation.borrower}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Borrower Details */}
          <div className={cardClass}>
            <h3 className="mb-4 font-heading text-lg font-semibold text-foreground flex items-center gap-2">
              {operation.borrowerType === "IGREJA" ? (
                <Church className="h-5 w-5 text-amber-400" />
              ) : (
                <GraduationCap className="h-5 w-5 text-blue-400" />
              )}
              Dados do Tomador
            </h3>
            <dl className="space-y-3 text-sm">
              {[
                ["Tomador", operation.borrower],
                ["CNPJ", formatCpfCnpj(operation.borrowerCnpj)],
                ["Tipo", operation.borrowerType === "IGREJA" ? "Igreja" : "Escola"],
                ["Líder/Diretor", operation.borrowerLeader ?? "—"],
                ["Membros/Alunos", operation.borrowerMembers ? String(operation.borrowerMembers) : "—"],
                ["Cidade/Estado", `${operation.borrowerCity ?? "—"}/${operation.borrowerState ?? "—"}`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Debenture Info */}
          <div className={cardClass}>
            <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
              Dados da Debênture
            </h3>
            <dl className="space-y-3 text-sm">
              {[
                ["Código", operation.code],
                ["Projeto", operation.projectName],
                ["Valor Total", formatCurrency(operation.totalAmount)],
                ["Valor Captado", formatCurrency(operation.fundedAmount)],
                ["Disponível", formatCurrency(operation.availableAmount)],
                ["Valor Unitário", "R$ 1.000,00"],
                ["Taxa Anual", `${formatPercentage(operation.annualRate)} a.a.`],
                ["% CDI", operation.cdiPercentage ? `${operation.cdiPercentage}% CDI` : "115-130% CDI"],
                ["Prazo", `${operation.termMonths} meses`],
                ["Carência", `${operation.gracePeriodDays ?? 160} dias`],
                ["Tipo de Juros", operation.interestType ?? "Mensal"],
                ["Início", formatDate(operation.startDate)],
                ["Vencimento", formatDate(operation.endDate)],
                ["Investidores", String(operation.investorCount)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Guarantee Details */}
          <div className={`${cardClass} md:col-span-2`}>
            <h3 className="mb-4 font-heading text-lg font-semibold text-foreground flex items-center gap-2">
              <Shield className="h-5 w-5 text-emerald-400" />
              Garantias
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Tipo</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {operation.guaranteeType ?? "Garantia Real Imobiliária"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Valor da Garantia</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {operation.guaranteeValue ? formatCurrency(operation.guaranteeValue) : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Ratio Garantia/Dívida</p>
                <p className="mt-1">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-bold ${
                    parseFloat(String(operation.guaranteeRatio ?? 0)) >= 5 ? "bg-emerald-500/10 text-emerald-400" :
                    parseFloat(String(operation.guaranteeRatio ?? 0)) >= 3 ? "bg-blue-500/10 text-blue-400" :
                    "bg-yellow-500/10 text-yellow-400"
                  }`}>
                    {parseFloat(String(operation.guaranteeRatio ?? 0)).toFixed(1)}x
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Bens do Fiador</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {operation.guarantorAssets ? formatCurrency(operation.guarantorAssets) : "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "investors" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Investidores ({operation.investments.length})
          </h3>
          {operation.investments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum investidor nesta operação.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Investidor</th>
                    <th className="px-3 py-2 font-medium">CPF/CNPJ</th>
                    <th className="px-3 py-2 font-medium">Valor</th>
                    <th className="px-3 py-2 font-medium">Taxa</th>
                    <th className="px-3 py-2 font-medium">Saldo</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {operation.investments.map((inv) => (
                    <tr
                      key={inv.id}
                      className="border-b border-border/20 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-3 py-2 text-foreground">
                        {inv.investor.profile.name}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {formatCpfCnpj(inv.investor.cpfCnpj)}
                      </td>
                      <td className="px-3 py-2 text-foreground">
                        {formatCurrency(inv.amount)}
                      </td>
                      <td className="px-3 py-2 text-foreground">
                        {formatPercentage(inv.personalRate)}
                      </td>
                      <td className="px-3 py-2 text-foreground">
                        {formatCurrency(inv.currentBalance)}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={inv.status} />
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {formatDate(inv.investedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Movimentações Financeiras ({operation.financialMovements.length})
          </h3>
          {operation.financialMovements.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma movimentação registrada.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Tipo</th>
                    <th className="px-3 py-2 font-medium">Valor</th>
                    <th className="px-3 py-2 font-medium">Vencimento</th>
                    <th className="px-3 py-2 font-medium">Pagamento</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {operation.financialMovements.map((fm) => (
                    <tr
                      key={fm.id}
                      className="border-b border-border/20 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-3 py-2 text-foreground">{fm.type}</td>
                      <td className="px-3 py-2 text-foreground">
                        {formatCurrency(fm.amount)}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {formatDate(fm.dueDate)}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {fm.paidDate ? formatDate(fm.paidDate) : "—"}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={fm.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "documents" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Contratos ({operation.contracts.length})
          </h3>
          {operation.contracts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum contrato registrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Título</th>
                    <th className="px-3 py-2 font-medium">Tipo</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Assinado em</th>
                    <th className="px-3 py-2 font-medium">Criado em</th>
                  </tr>
                </thead>
                <tbody>
                  {operation.contracts.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-border/20 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-3 py-2 text-foreground">{c.title}</td>
                      <td className="px-3 py-2 text-muted-foreground">{c.type}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {c.signedAt ? formatDate(c.signedAt) : "—"}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {formatDate(c.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
