"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus } from "lucide-react";
import { DataTable, type Column, type PaginationInfo } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { RatingBadge } from "@/components/financial/rating-badge";
import { formatCurrency, formatPercentage } from "@/lib/utils";

interface OperationRow {
  id: string;
  code: string;
  projectName: string;
  category: string;
  status: string;
  rating: string;
  totalAmount: string;
  fundedAmount: string;
  annualRate: string;
  investorCount: number;
  [key: string]: unknown;
}

const STATUS_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Captando", value: "FUNDRAISING" },
  { label: "Ativa", value: "ACTIVE" },
  { label: "Atrasada", value: "LATE" },
  { label: "Default", value: "DEFAULT" },
  { label: "Liquidada", value: "SETTLED" },
];

const CATEGORY_OPTIONS = [
  { label: "Todas", value: "" },
  { label: "CRI", value: "CRI" },
  { label: "CRA", value: "CRA" },
  { label: "Debênture", value: "DEBENTURE" },
  { label: "CCB", value: "CCB" },
  { label: "FIDC", value: "FIDC" },
];

export default function CarteiraPage() {
  const router = useRouter();
  const [data, setData] = useState<OperationRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (page: number) => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (status) params.set("status", status);
    if (category) params.set("category", category);
    if (search) params.set("search", search);

    try {
      const res = await fetch(`/api/operations?${params}`);
      const json = await res.json();
      setData(json.data ?? []);
      setPagination(json.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch {
      console.error("Erro ao carregar operações");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, category, search]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const columns: Column<OperationRow>[] = [
    { key: "code", header: "Código", sortable: true },
    { key: "projectName", header: "Projeto", sortable: true },
    { key: "category", header: "Categoria", sortable: true },
    {
      key: "status",
      header: "Status",
      render: (op) => <StatusBadge status={op.status} />,
    },
    {
      key: "rating",
      header: "Rating",
      render: (op) => <RatingBadge grade={op.rating} />,
    },
    {
      key: "totalAmount",
      header: "Valor Total",
      sortable: true,
      render: (op) => formatCurrency(op.totalAmount),
    },
    {
      key: "annualRate",
      header: "Taxa",
      render: (op) => formatPercentage(op.annualRate),
    },
    {
      key: "progress",
      header: "Progresso",
      render: (op) => {
        const funded = parseFloat(op.fundedAmount);
        const total = parseFloat(op.totalAmount);
        const pct = total > 0 ? (funded / total) * 100 : 0;
        return (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>
            <span className="text-xs text-zinc-400">{pct.toFixed(0)}%</span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-zinc-100">
            Carteira de Operações
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Gerencie todas as operações financeiras.
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500">
          <Plus className="h-4 w-4" />
          Nova Operação
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar operação..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-900/60 py-2 pl-9 pr-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex h-40 items-center justify-center text-zinc-500">
          Carregando...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          pagination={pagination}
          onPageChange={(page) => fetchData(page)}
          onRowClick={(op) => router.push(`/carteira/${op.id}`)}
          onSort={(key, dir) => {
            // Client-side sort for now
            const sorted = [...data].sort((a, b) => {
              const aVal = a[key];
              const bVal = b[key];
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
