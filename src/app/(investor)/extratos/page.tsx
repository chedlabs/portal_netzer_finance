"use client";

import { useEffect, useState, useCallback } from "react";
import { Download, Filter, Search } from "lucide-react";
import { DataTable, type Column, type PaginationInfo } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Movement {
  id: string;
  type: string;
  amount: string;
  dueDate: string;
  paidDate: string | null;
  status: string;
  operationName: string;
  operationCode: string;
}

const typeLabels: Record<string, string> = {
  DEPOSIT: "Aporte",
  INTEREST: "Juros",
  AMORTIZATION: "Amortização",
  SETTLEMENT: "Liquidação",
  FEE: "Taxa",
};

const typeOptions = [
  { value: "", label: "Todos os tipos" },
  { value: "DEPOSIT", label: "Aporte" },
  { value: "INTEREST", label: "Juros" },
  { value: "AMORTIZATION", label: "Amortização" },
  { value: "SETTLEMENT", label: "Liquidação" },
  { value: "FEE", label: "Taxa" },
];

export default function ExtratosPage() {
  const [data, setData] = useState<Movement[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const loadData = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", "15");
        if (typeFilter) params.set("type", typeFilter);
        if (startDate) params.set("startDate", startDate);
        if (endDate) params.set("endDate", endDate);

        const res = await fetch(`/api/investor/statements?${params}`);
        if (res.ok) {
          const json = await res.json();
          setData(json.data);
          setPagination(json.pagination);
        }
      } catch (err) {
        console.error("Erro ao carregar extratos:", err);
      } finally {
        setLoading(false);
      }
    },
    [typeFilter, startDate, endDate]
  );

  useEffect(() => {
    loadData(1);
  }, [loadData]);

  const columns: Column<Movement & Record<string, unknown>>[] = [
    {
      key: "dueDate",
      header: "Data",
      sortable: true,
      render: (item) => (
        <span className="text-zinc-300 whitespace-nowrap">
          {formatDate(item.dueDate as string)}
        </span>
      ),
    },
    {
      key: "type",
      header: "Tipo",
      render: (item) => (
        <span className="text-zinc-200 font-medium">
          {typeLabels[item.type as string] ?? (item.type as string)}
        </span>
      ),
    },
    {
      key: "operationName",
      header: "Operação",
      render: (item) => (
        <div className="min-w-0">
          <p className="text-zinc-200 truncate">
            {item.operationName as string}
          </p>
          <p className="text-xs text-zinc-500">
            {item.operationCode as string}
          </p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Valor",
      sortable: true,
      render: (item) => {
        const type = item.type as string;
        const isIncome =
          type === "INTEREST" ||
          type === "AMORTIZATION" ||
          type === "SETTLEMENT";
        return (
          <span
            className={`font-heading font-semibold whitespace-nowrap ${
              isIncome ? "text-emerald-400" : "text-zinc-200"
            }`}
          >
            {isIncome ? "+" : "-"} {formatCurrency(item.amount as string)}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (item) => <StatusBadge status={item.status as string} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-zinc-100">
          Extratos
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Histórico de movimentações dos seus investimentos.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Type filter */}
          <div className="relative flex-1 sm:max-w-[200px]">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-sm text-zinc-200 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#02e55c]/50"
            >
              {typeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date range */}
          <div className="flex gap-2 flex-1 sm:max-w-[320px]">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Data início"
              className="flex-1 h-10 px-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-[#02e55c]/50"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="Data fim"
              className="flex-1 h-10 px-3 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-[#02e55c]/50"
            />
          </div>

          {/* Export placeholder */}
          <button
            type="button"
            className="h-10 px-4 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors flex items-center gap-2 shrink-0"
          >
            <Download className="h-4 w-4" />
            Exportar
          </button>
        </div>
      </div>

      {/* Data Table */}
      {loading ? (
        <div className="h-96 rounded-2xl bg-zinc-900/40 border border-zinc-800/30 animate-pulse" />
      ) : (
        <DataTable
          columns={columns}
          data={data as Array<Movement & Record<string, unknown>>}
          pagination={pagination}
          onPageChange={(page) => loadData(page)}
          emptyMessage="Nenhuma movimentação encontrada para os filtros selecionados."
        />
      )}
    </div>
  );
}
