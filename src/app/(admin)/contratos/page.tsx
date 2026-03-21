"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Upload, FileText, FolderOpen, X } from "lucide-react";
import { DataTable, type Column, type PaginationInfo } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { FileUpload } from "@/components/documents/file-upload";
import { formatDate } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ContractRow {
  id: string;
  title: string;
  type: string;
  status: string;
  storagePath: string;
  createdAt: string;
  operation: { code: string; projectName: string } | null;
  [key: string]: unknown;
}

interface DocumentRow {
  id: string;
  title: string;
  category: string;
  storagePath: string;
  version: number;
  createdAt: string;
  operation: { code: string; projectName: string } | null;
  investor: { profile: { name: string } } | null;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Filter options
// ---------------------------------------------------------------------------
const CONTRACT_STATUS_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Rascunho", value: "DRAFT" },
  { label: "Aguardando Assinatura", value: "PENDING_SIGNATURE" },
  { label: "Assinado", value: "SIGNED" },
  { label: "Cancelado", value: "CANCELLED" },
];

const CONTRACT_TYPE_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Subscrição", value: "SUBSCRIPTION" },
  { label: "Garantia", value: "GUARANTEE" },
  { label: "Cessão", value: "ASSIGNMENT" },
  { label: "Aditivo", value: "ADDENDUM" },
];

const DOCUMENT_CATEGORY_OPTIONS = [
  { label: "Todas", value: "" },
  { label: "KYC", value: "KYC" },
  { label: "Relatório", value: "REPORT" },
  { label: "Institucional", value: "INSTITUTIONAL" },
  { label: "Projeto", value: "PROJECT" },
  { label: "Extrato", value: "STATEMENT" },
];

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------
export default function ContratosPage() {
  const [activeTab, setActiveTab] = useState<"contracts" | "documents">("contracts");
  const [showUpload, setShowUpload] = useState(false);

  // Contracts state
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [contractsPag, setContractsPag] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [contractStatus, setContractStatus] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractSearch, setContractSearch] = useState("");
  const [contractsLoading, setContractsLoading] = useState(true);

  // Documents state
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [documentsPag, setDocumentsPag] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [docCategory, setDocCategory] = useState("");
  const [docSearch, setDocSearch] = useState("");
  const [documentsLoading, setDocumentsLoading] = useState(true);

  // ---------------------------------------------------------------------------
  // Fetch contracts
  // ---------------------------------------------------------------------------
  const fetchContracts = useCallback(
    async (page: number) => {
      setContractsLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (contractStatus) params.set("status", contractStatus);
      if (contractType) params.set("type", contractType);
      if (contractSearch) params.set("search", contractSearch);

      try {
        const res = await fetch(`/api/contracts?${params}`);
        const json = await res.json();
        setContracts(json.data ?? []);
        setContractsPag(json.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 });
      } catch {
        console.error("Erro ao carregar contratos");
      } finally {
        setContractsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [contractStatus, contractType, contractSearch]
  );

  // ---------------------------------------------------------------------------
  // Fetch documents
  // ---------------------------------------------------------------------------
  const fetchDocuments = useCallback(
    async (page: number) => {
      setDocumentsLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (docCategory) params.set("category", docCategory);
      if (docSearch) params.set("search", docSearch);

      try {
        const res = await fetch(`/api/documents?${params}`);
        const json = await res.json();
        setDocuments(json.data ?? []);
        setDocumentsPag(json.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 });
      } catch {
        console.error("Erro ao carregar documentos");
      } finally {
        setDocumentsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [docCategory, docSearch]
  );

  // ---------------------------------------------------------------------------
  // Effects
  // ---------------------------------------------------------------------------
  useEffect(() => {
    fetchContracts(1);
  }, [fetchContracts]);

  useEffect(() => {
    fetchDocuments(1);
  }, [fetchDocuments]);

  // ---------------------------------------------------------------------------
  // Download handler
  // ---------------------------------------------------------------------------
  async function handleRowClick(storagePath: string) {
    try {
      const { getFileUrl } = await import("@/lib/storage");
      const url = await getFileUrl("documents", storagePath);
      if (url) window.open(url, "_blank");
    } catch (err) {
      console.error("Erro ao abrir arquivo:", err);
    }
  }

  // ---------------------------------------------------------------------------
  // Contract columns
  // ---------------------------------------------------------------------------
  const contractColumns: Column<ContractRow>[] = [
    { key: "title", header: "Título", sortable: true },
    {
      key: "operation",
      header: "Operação",
      render: (c) =>
        c.operation ? (
          <span className="text-muted-foreground">
            {c.operation.code} — {c.operation.projectName}
          </span>
        ) : (
          "—"
        ),
    },
    {
      key: "type",
      header: "Tipo",
      sortable: true,
      render: (c) => <StatusBadge status={c.type} />,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: "createdAt",
      header: "Data",
      sortable: true,
      render: (c) => formatDate(c.createdAt),
    },
  ];

  // ---------------------------------------------------------------------------
  // Document columns
  // ---------------------------------------------------------------------------
  const documentColumns: Column<DocumentRow>[] = [
    { key: "title", header: "Título", sortable: true },
    {
      key: "category",
      header: "Categoria",
      sortable: true,
      render: (d) => <StatusBadge status={d.category} />,
    },
    {
      key: "version",
      header: "Versão",
      render: (d) => <span className="text-muted-foreground">v{d.version}</span>,
    },
    {
      key: "link",
      header: "Vínculo",
      render: (d) => {
        if (d.operation) {
          return (
            <span className="text-muted-foreground">
              {d.operation.code} — {d.operation.projectName}
            </span>
          );
        }
        if (d.investor?.profile) {
          return <span className="text-muted-foreground">{d.investor.profile.name}</span>;
        }
        return "—";
      },
    },
    {
      key: "createdAt",
      header: "Data",
      sortable: true,
      render: (d) => formatDate(d.createdAt),
    },
  ];

  // ---------------------------------------------------------------------------
  // Tab styles
  // ---------------------------------------------------------------------------
  const tabClass = (active: boolean) =>
    `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
      active
        ? "bg-emerald-600/15 text-emerald-400 border border-emerald-500/20"
        : "text-muted-foreground hover:text-foreground hover:bg-muted"
    }`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Contratos &amp; Documentos
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie contratos e documentos das operações.
          </p>
        </div>
        <button
          onClick={() => setShowUpload((v) => !v)}
          className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
        >
          <Upload className="h-4 w-4" />
          Upload
        </button>
      </div>

      {/* Upload panel */}
      {showUpload && (
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Enviar Arquivo
            </h3>
            <button
              onClick={() => setShowUpload(false)}
              className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <FileUpload
            bucket="documents"
            pathPrefix="uploads"
            onUploadComplete={(path, fileName) => {
              console.log("Uploaded:", path, fileName);
              setShowUpload(false);
              // Refresh both lists
              fetchContracts(contractsPag.page);
              fetchDocuments(documentsPag.page);
            }}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          className={tabClass(activeTab === "contracts")}
          onClick={() => setActiveTab("contracts")}
        >
          <FileText className="h-4 w-4" />
          Contratos
        </button>
        <button
          className={tabClass(activeTab === "documents")}
          onClick={() => setActiveTab("documents")}
        >
          <FolderOpen className="h-4 w-4" />
          Documentos
        </button>
      </div>

      {/* ================================================================= */}
      {/* Contracts tab */}
      {/* ================================================================= */}
      {activeTab === "contracts" && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar contrato..."
                value={contractSearch}
                onChange={(e) => setContractSearch(e.target.value)}
                className="rounded-lg border border-border bg-card py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>
            <select
              value={contractStatus}
              onChange={(e) => setContractStatus(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            >
              {CONTRACT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <select
              value={contractType}
              onChange={(e) => setContractType(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            >
              {CONTRACT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Table */}
          {contractsLoading ? (
            <div className="flex h-40 items-center justify-center text-muted-foreground">
              Carregando...
            </div>
          ) : (
            <DataTable
              columns={contractColumns}
              data={contracts}
              pagination={contractsPag}
              onPageChange={(page) => fetchContracts(page)}
              onRowClick={(c) => handleRowClick(c.storagePath)}
              onSort={(key, dir) => {
                const sorted = [...contracts].sort((a, b) => {
                  const aVal = a[key];
                  const bVal = b[key];
                  if (typeof aVal === "string" && typeof bVal === "string") {
                    return dir === "asc"
                      ? aVal.localeCompare(bVal)
                      : bVal.localeCompare(aVal);
                  }
                  return 0;
                });
                setContracts(sorted);
              }}
              emptyMessage="Nenhum contrato encontrado."
            />
          )}
        </>
      )}

      {/* ================================================================= */}
      {/* Documents tab */}
      {/* ================================================================= */}
      {activeTab === "documents" && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar documento..."
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                className="rounded-lg border border-border bg-card py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            >
              {DOCUMENT_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Table */}
          {documentsLoading ? (
            <div className="flex h-40 items-center justify-center text-muted-foreground">
              Carregando...
            </div>
          ) : (
            <DataTable
              columns={documentColumns}
              data={documents}
              pagination={documentsPag}
              onPageChange={(page) => fetchDocuments(page)}
              onRowClick={(d) => handleRowClick(d.storagePath)}
              onSort={(key, dir) => {
                const sorted = [...documents].sort((a, b) => {
                  const aVal = a[key];
                  const bVal = b[key];
                  if (typeof aVal === "string" && typeof bVal === "string") {
                    return dir === "asc"
                      ? aVal.localeCompare(bVal)
                      : bVal.localeCompare(aVal);
                  }
                  return 0;
                });
                setDocuments(sorted);
              }}
              emptyMessage="Nenhum documento encontrado."
            />
          )}
        </>
      )}
    </div>
  );
}
