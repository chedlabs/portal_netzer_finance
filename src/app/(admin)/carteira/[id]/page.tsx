"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
import { RatingBadge } from "@/components/financial/rating-badge";
import { formatCurrency, formatPercentage, formatDate, formatCpfCnpj } from "@/lib/utils";

interface OperationDetail {
  id: string;
  code: string;
  projectName: string;
  category: string;
  borrower: string;
  borrowerCnpj: string;
  totalAmount: string;
  fundedAmount: string;
  availableAmount: string;
  annualRate: string;
  termMonths: number;
  startDate: string;
  endDate: string;
  status: string;
  rating: string;
  sector: string | null;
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
  ratingHistory: Array<{
    id: string;
    previousGrade: string | null;
    newGrade: string;
    reason: string;
    createdAt: string;
    reviewedBy: { name: string };
  }>;
}

const TABS = [
  { key: "overview", label: "Visão Geral" },
  { key: "investors", label: "Investidores" },
  { key: "payments", label: "Pagamentos" },
  { key: "documents", label: "Documentos" },
  { key: "rating", label: "Rating" },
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
      <div className="flex h-64 items-center justify-center text-zinc-500">
        Carregando...
      </div>
    );
  }

  if (!operation) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-500">
        Operação não encontrada.
      </div>
    );
  }

  const cardClass = "bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-6";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/carteira")}
          className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl font-bold text-zinc-100">
              {operation.code}
            </h2>
            <StatusBadge status={operation.status} />
            <RatingBadge grade={operation.rating} />
          </div>
          <p className="mt-1 text-sm text-zinc-500">{operation.projectName}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-zinc-800/50">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className={cardClass}>
            <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
              Dados da Operação
            </h3>
            <dl className="space-y-3 text-sm">
              {[
                ["Código", operation.code],
                ["Projeto", operation.projectName],
                ["Categoria", operation.category],
                ["Tomador", operation.borrower],
                ["CNPJ Tomador", formatCpfCnpj(operation.borrowerCnpj)],
                ["Setor", operation.sector ?? "—"],
                ["Região", operation.region ?? "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-zinc-500">{label}</dt>
                  <dd className="text-zinc-200">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={cardClass}>
            <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
              Dados Financeiros
            </h3>
            <dl className="space-y-3 text-sm">
              {[
                ["Valor Total", formatCurrency(operation.totalAmount)],
                ["Valor Captado", formatCurrency(operation.fundedAmount)],
                ["Disponível", formatCurrency(operation.availableAmount)],
                ["Taxa Anual", formatPercentage(operation.annualRate)],
                ["Prazo", `${operation.termMonths} meses`],
                ["Início", formatDate(operation.startDate)],
                ["Vencimento", formatDate(operation.endDate)],
                ["Investidores", String(operation.investorCount)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-zinc-500">{label}</dt>
                  <dd className="text-zinc-200">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {activeTab === "investors" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Investidores ({operation.investments.length})
          </h3>
          {operation.investments.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhum investidor nesta operação.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/50 text-left text-zinc-400">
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
                      className="border-b border-zinc-800/20 transition-colors hover:bg-zinc-800/30"
                    >
                      <td className="px-3 py-2 text-zinc-200">
                        {inv.investor.profile.name}
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
                        {formatCpfCnpj(inv.investor.cpfCnpj)}
                      </td>
                      <td className="px-3 py-2 text-zinc-200">
                        {formatCurrency(inv.amount)}
                      </td>
                      <td className="px-3 py-2 text-zinc-200">
                        {formatPercentage(inv.personalRate)}
                      </td>
                      <td className="px-3 py-2 text-zinc-200">
                        {formatCurrency(inv.currentBalance)}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={inv.status} />
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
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
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Movimentações Financeiras ({operation.financialMovements.length})
          </h3>
          {operation.financialMovements.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhuma movimentação registrada.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/50 text-left text-zinc-400">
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
                      className="border-b border-zinc-800/20 transition-colors hover:bg-zinc-800/30"
                    >
                      <td className="px-3 py-2 text-zinc-200">{fm.type}</td>
                      <td className="px-3 py-2 text-zinc-200">
                        {formatCurrency(fm.amount)}
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
                        {formatDate(fm.dueDate)}
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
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
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Contratos ({operation.contracts.length})
          </h3>
          {operation.contracts.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhum contrato registrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/50 text-left text-zinc-400">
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
                      className="border-b border-zinc-800/20 transition-colors hover:bg-zinc-800/30"
                    >
                      <td className="px-3 py-2 text-zinc-200">{c.title}</td>
                      <td className="px-3 py-2 text-zinc-400">{c.type}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
                        {c.signedAt ? formatDate(c.signedAt) : "—"}
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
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

      {activeTab === "rating" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Histórico de Rating
          </h3>
          {operation.ratingHistory.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhuma alteração de rating registrada.</p>
          ) : (
            <div className="space-y-4">
              {operation.ratingHistory.map((rh) => (
                <div
                  key={rh.id}
                  className="flex items-start gap-4 rounded-xl border border-zinc-800/20 bg-zinc-800/20 p-4"
                >
                  <div className="flex flex-col items-center gap-1">
                    {rh.previousGrade && (
                      <>
                        <RatingBadge grade={rh.previousGrade} />
                        <span className="text-xs text-zinc-600">→</span>
                      </>
                    )}
                    <RatingBadge grade={rh.newGrade} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-zinc-200">{rh.reason}</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      por {rh.reviewedBy.name} em {formatDate(rh.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
