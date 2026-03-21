"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
import { RatingBadge } from "@/components/financial/rating-badge";
import { formatCurrency, formatPercentage, formatDate, formatCpfCnpj } from "@/lib/utils";

interface InvestorDetail {
  id: string;
  cpfCnpj: string;
  investorProfile: string;
  kycStatus: string;
  bankName: string;
  bankAgency: string;
  bankAccount: string;
  leadOrigin: string | null;
  createdAt: string;
  profile: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatarUrl: string | null;
    status: string;
  };
  investments: Array<{
    id: string;
    amount: string;
    personalRate: string;
    currentBalance: string;
    status: string;
    investedAt: string;
    operation: {
      id: string;
      code: string;
      projectName: string;
      category: string;
      status: string;
      rating: string;
      annualRate: string;
    };
  }>;
  documents: Array<{
    id: string;
    title: string;
    category: string;
    storagePath: string;
    version: number;
    createdAt: string;
  }>;
}

const TABS = [
  { key: "portfolio", label: "Portfólio" },
  { key: "history", label: "Histórico" },
  { key: "documents", label: "Documentos" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const PROFILE_LABELS: Record<string, string> = {
  CONSERVATIVE: "Conservador",
  MODERATE: "Moderado",
  AGGRESSIVE: "Agressivo",
};

export default function InvestorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [investor, setInvestor] = useState<InvestorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("portfolio");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/investors/${id}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setInvestor(data);
      } catch {
        console.error("Erro ao carregar investidor");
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

  if (!investor) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-500">
        Investidor não encontrado.
      </div>
    );
  }

  const cardClass = "bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-6";

  const totalInvested = investor.investments.reduce(
    (sum, inv) => sum + parseFloat(inv.amount),
    0
  );
  const totalBalance = investor.investments.reduce(
    (sum, inv) => sum + parseFloat(inv.currentBalance),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/investidores")}
          className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl font-bold text-zinc-100">
              {investor.profile.name}
            </h2>
            <StatusBadge status={investor.kycStatus} />
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            {formatCpfCnpj(investor.cpfCnpj)} &middot; {investor.profile.email}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <p className="text-xs text-zinc-500">Total Investido</p>
          <p className="mt-1 font-heading text-xl font-bold text-zinc-100">
            {formatCurrency(totalInvested)}
          </p>
        </div>
        <div className={cardClass}>
          <p className="text-xs text-zinc-500">Saldo Atual</p>
          <p className="mt-1 font-heading text-xl font-bold text-zinc-100">
            {formatCurrency(totalBalance)}
          </p>
        </div>
        <div className={cardClass}>
          <p className="text-xs text-zinc-500">Perfil</p>
          <p className="mt-1 font-heading text-xl font-bold text-zinc-100">
            {PROFILE_LABELS[investor.investorProfile] ?? investor.investorProfile}
          </p>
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
      {activeTab === "portfolio" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Investimentos ({investor.investments.length})
          </h3>
          {investor.investments.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhum investimento encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/50 text-left text-zinc-400">
                    <th className="px-3 py-2 font-medium">Operação</th>
                    <th className="px-3 py-2 font-medium">Categoria</th>
                    <th className="px-3 py-2 font-medium">Rating</th>
                    <th className="px-3 py-2 font-medium">Valor</th>
                    <th className="px-3 py-2 font-medium">Taxa</th>
                    <th className="px-3 py-2 font-medium">Saldo</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {investor.investments.map((inv) => (
                    <tr
                      key={inv.id}
                      className="cursor-pointer border-b border-zinc-800/20 transition-colors hover:bg-zinc-800/30"
                      onClick={() => router.push(`/carteira/${inv.operation.id}`)}
                    >
                      <td className="px-3 py-2">
                        <p className="text-zinc-200">{inv.operation.code}</p>
                        <p className="text-xs text-zinc-500">
                          {inv.operation.projectName}
                        </p>
                      </td>
                      <td className="px-3 py-2 text-zinc-400">
                        {inv.operation.category}
                      </td>
                      <td className="px-3 py-2">
                        <RatingBadge grade={inv.operation.rating} />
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

      {activeTab === "history" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Histórico de Movimentações
          </h3>
          <p className="text-sm text-zinc-500">
            O histórico de movimentações financeiras será exibido aqui.
          </p>
        </div>
      )}

      {activeTab === "documents" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-zinc-100">
            Documentos KYC ({investor.documents.length})
          </h3>
          {investor.documents.length === 0 ? (
            <p className="text-sm text-zinc-500">Nenhum documento enviado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[400px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/50 text-left text-zinc-400">
                    <th className="px-3 py-2 font-medium">Título</th>
                    <th className="px-3 py-2 font-medium">Categoria</th>
                    <th className="px-3 py-2 font-medium">Versão</th>
                    <th className="px-3 py-2 font-medium">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {investor.documents.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-b border-zinc-800/20 transition-colors hover:bg-zinc-800/30"
                    >
                      <td className="px-3 py-2 text-zinc-200">{doc.title}</td>
                      <td className="px-3 py-2 text-zinc-400">{doc.category}</td>
                      <td className="px-3 py-2 text-zinc-400">v{doc.version}</td>
                      <td className="px-3 py-2 text-zinc-400">
                        {formatDate(doc.createdAt)}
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
