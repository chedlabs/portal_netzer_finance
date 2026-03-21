"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Church, GraduationCap } from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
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
      borrowerName: string;
      borrowerType: "IGREJA" | "ESCOLA";
      status: string;
      annualRate: string;
      guaranteeRatio: number;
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
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Carregando...
      </div>
    );
  }

  if (!investor) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Investidor não encontrado.
      </div>
    );
  }

  const cardClass = "bg-card backdrop-blur rounded-2xl border border-border p-6";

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
          className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              {investor.profile.name}
            </h2>
            <StatusBadge status={investor.kycStatus} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatCpfCnpj(investor.cpfCnpj)} &middot; {investor.profile.email}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <p className="text-xs text-muted-foreground">Total Investido</p>
          <p className="mt-1 font-heading text-xl font-bold text-foreground">
            {formatCurrency(totalInvested)}
          </p>
        </div>
        <div className={cardClass}>
          <p className="text-xs text-muted-foreground">Saldo Atual</p>
          <p className="mt-1 font-heading text-xl font-bold text-foreground">
            {formatCurrency(totalBalance)}
          </p>
        </div>
        <div className={cardClass}>
          <p className="text-xs text-muted-foreground">Perfil</p>
          <p className="mt-1 font-heading text-xl font-bold text-foreground">
            {PROFILE_LABELS[investor.investorProfile] ?? investor.investorProfile}
          </p>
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
      {activeTab === "portfolio" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Investimentos ({investor.investments.length})
          </h3>
          {investor.investments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum investimento encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Operação</th>
                    <th className="px-3 py-2 font-medium">Tomador</th>
                    <th className="px-3 py-2 font-medium">Garantia</th>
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
                      className="cursor-pointer border-b border-border/20 transition-colors hover:bg-muted/30"
                      onClick={() => router.push(`/carteira/${inv.operation.id}`)}
                    >
                      <td className="px-3 py-2">
                        <p className="text-foreground">{inv.operation.code}</p>
                        <p className="text-xs text-muted-foreground">
                          {inv.operation.projectName}
                        </p>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          {inv.operation.borrowerType === "IGREJA" ? (
                            <Church className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          ) : (
                            <GraduationCap className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                          )}
                          <span className="text-foreground text-xs">{inv.operation.borrowerName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                          parseFloat(String(inv.operation.guaranteeRatio ?? 0)) >= 5 ? "bg-emerald-500/10 text-emerald-400" :
                          parseFloat(String(inv.operation.guaranteeRatio ?? 0)) >= 3 ? "bg-blue-500/10 text-blue-400" :
                          "bg-yellow-500/10 text-yellow-400"
                        }`}>
                          {parseFloat(String(inv.operation.guaranteeRatio ?? 0)).toFixed(1)}x
                        </span>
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

      {activeTab === "history" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Histórico de Movimentações
          </h3>
          <p className="text-sm text-muted-foreground">
            O histórico de movimentações financeiras será exibido aqui.
          </p>
        </div>
      )}

      {activeTab === "documents" && (
        <div className={cardClass}>
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Documentos KYC ({investor.documents.length})
          </h3>
          {investor.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum documento enviado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[400px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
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
                      className="border-b border-border/20 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-3 py-2 text-foreground">{doc.title}</td>
                      <td className="px-3 py-2 text-muted-foreground">{doc.category}</td>
                      <td className="px-3 py-2 text-muted-foreground">v{doc.version}</td>
                      <td className="px-3 py-2 text-muted-foreground">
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
