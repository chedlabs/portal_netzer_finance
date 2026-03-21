"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Church, GraduationCap } from "lucide-react";
import { DataTable, type Column, type PaginationInfo } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCurrency, formatPercentage } from "@/lib/utils";

interface OperationRow {
  id: string;
  code: string;
  projectName: string;
  borrowerName: string;
  borrowerType: "IGREJA" | "ESCOLA";
  status: string;
  totalAmount: string;
  fundedAmount: string;
  annualRate: string;
  guaranteeRatio: number;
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

const BORROWER_TYPE_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Igreja", value: "IGREJA" },
  { label: "Escola", value: "ESCOLA" },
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
  const [borrowerType, setBorrowerType] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (page: number) => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (status) params.set("status", status);
    if (borrowerType) params.set("borrowerType", borrowerType);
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
  }, [status, borrowerType, search]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const columns: Column<OperationRow>[] = [
    { key: "code", header: "Código", sortable: true },
    {
      key: "borrowerName",
      header: "Tomador",
      sortable: true,
      render: (op) => (
        <div className="flex items-center gap-2">
          {op.borrowerType === "IGREJA" ? (
            <Church className="h-4 w-4 text-amber-400 shrink-0" />
          ) : (
            <GraduationCap className="h-4 w-4 text-blue-400 shrink-0" />
          )}
          <span className="text-foreground">{op.borrowerName}</span>
        </div>
      ),
    },
    { key: "projectName", header: "Projeto", sortable: true },
    {
      key: "totalAmount",
      header: "Valor",
      sortable: true,
      render: (op) => formatCurrency(op.totalAmount),
    },
    {
      key: "annualRate",
      header: "Taxa",
      render: (op) => <span>{formatPercentage(op.annualRate)} a.a.</span>,
    },
    {
      key: "guaranteeRatio",
      header: "Garantia",
      render: (op) => {
        const ratio = parseFloat(String(op.guaranteeRatio ?? 0));
        return (
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            ratio >= 5 ? "bg-emerald-500/10 text-emerald-400" :
            ratio >= 3 ? "bg-blue-500/10 text-blue-400" :
            "bg-yellow-500/10 text-yellow-400"
          }`}>
            {ratio.toFixed(1)}x
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (op) => <StatusBadge status={op.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Carteira de Debêntures
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Debêntures lastreadas por CCBs — Igrejas e Escolas.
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
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar operação..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-border bg-card py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={borrowerType}
          onChange={(e) => setBorrowerType(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {BORROWER_TYPE_OPTIONS.map((opt) => (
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
