"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus } from "lucide-react";
import { DataTable, type Column, type PaginationInfo } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCpfCnpj, formatCurrency } from "@/lib/utils";

interface InvestorRow {
  id: string;
  cpfCnpj: string;
  investorProfile: string;
  kycStatus: string;
  investmentCount: number;
  profile: {
    name: string;
    email: string;
  };
  investments?: Array<{
    currentBalance: string;
  }>;
  [key: string]: unknown;
}

const KYC_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Pendente", value: "PENDING" },
  { label: "Aprovado", value: "APPROVED" },
  { label: "Rejeitado", value: "REJECTED" },
  { label: "Expirado", value: "EXPIRED" },
];

const PROFILE_LABELS: Record<string, string> = {
  CONSERVATIVE: "Conservador",
  MODERATE: "Moderado",
  AGGRESSIVE: "Agressivo",
};

export default function InvestidoresPage() {
  const router = useRouter();
  const [data, setData] = useState<InvestorRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [kycStatus, setKycStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (page: number) => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (kycStatus) params.set("kycStatus", kycStatus);
    if (search) params.set("search", search);

    try {
      const res = await fetch(`/api/investors?${params}`);
      const json = await res.json();
      setData(json.data ?? []);
      setPagination(json.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch {
      console.error("Erro ao carregar investidores");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kycStatus, search]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const columns: Column<InvestorRow>[] = [
    {
      key: "name",
      header: "Nome",
      sortable: true,
      render: (inv) => (
        <div>
          <p className="text-foreground">{inv.profile.name}</p>
          <p className="text-xs text-muted-foreground">{inv.profile.email}</p>
        </div>
      ),
    },
    {
      key: "cpfCnpj",
      header: "CPF/CNPJ",
      render: (inv) => (
        <span className="font-mono text-xs">{formatCpfCnpj(inv.cpfCnpj)}</span>
      ),
    },
    {
      key: "investorProfile",
      header: "Perfil",
      render: (inv) => PROFILE_LABELS[inv.investorProfile] ?? inv.investorProfile,
    },
    {
      key: "kycStatus",
      header: "KYC",
      render: (inv) => <StatusBadge status={inv.kycStatus} />,
    },
    {
      key: "investmentCount",
      header: "Investimentos",
      sortable: true,
      render: (inv) => String(inv.investmentCount),
    },
    {
      key: "totalInvested",
      header: "Total Investido",
      render: () => formatCurrency("0"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Investidores
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie investidores e seus perfis.
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500">
          <Plus className="h-4 w-4" />
          Novo Investidor
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar investidor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-border bg-card py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>
        <select
          value={kycStatus}
          onChange={(e) => setKycStatus(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {KYC_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          pagination={pagination}
          onPageChange={(page) => fetchData(page)}
          onRowClick={(inv) => router.push(`/investidores/${inv.id}`)}
          onSort={(key, dir) => {
            const sorted = [...data].sort((a, b) => {
              const aVal = key === "name" ? a.profile.name : (a[key] as string);
              const bVal = key === "name" ? b.profile.name : (b[key] as string);
              if (typeof aVal === "string" && typeof bVal === "string") {
                return dir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
              }
              return 0;
            });
            setData(sorted);
          }}
        />
      )}
    </div>
  );
}
