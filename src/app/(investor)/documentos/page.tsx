"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Download,
  FolderOpen,
  Filter,
  File,
  Shield,
  BarChart3,
  Building,
  Briefcase,
  Receipt,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface DocumentItem {
  id: string;
  title: string;
  category: string;
  storagePath: string;
  version: number;
  createdAt: string;
  operationName?: string;
}

const categoryLabels: Record<string, string> = {
  KYC: "KYC / Compliance",
  REPORT: "Relatórios",
  INSTITUTIONAL: "Institucional",
  PROJECT: "Projetos",
  STATEMENT: "Extratos",
};

const categoryIcons: Record<string, typeof FileText> = {
  KYC: Shield,
  REPORT: BarChart3,
  INSTITUTIONAL: Building,
  PROJECT: Briefcase,
  STATEMENT: Receipt,
};

const categoryColors: Record<string, string> = {
  KYC: "bg-blue-500/10 text-blue-400",
  REPORT: "bg-emerald-500/10 text-emerald-400",
  INSTITUTIONAL: "bg-purple-500/10 text-purple-400",
  PROJECT: "bg-amber-500/10 text-amber-400",
  STATEMENT: "bg-muted/60 text-muted-foreground",
};

const categoryOptions = [
  { value: "", label: "Todas as categorias" },
  { value: "KYC", label: "KYC / Compliance" },
  { value: "REPORT", label: "Relatórios" },
  { value: "INSTITUTIONAL", label: "Institucional" },
  { value: "PROJECT", label: "Projetos" },
  { value: "STATEMENT", label: "Extratos" },
];

export default function DocumentosPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    async function loadDocuments() {
      try {
        // Fetch investor data to get investor ID, then fetch documents
        const investorRes = await fetch("/api/investor");
        if (!investorRes.ok) return;
        const investorData = await investorRes.json();

        const params = new URLSearchParams();
        if (categoryFilter) params.set("category", categoryFilter);

        const res = await fetch(`/api/documents?${params}`);
        if (res.ok) {
          const json = await res.json();
          // Filter documents relevant to this investor
          const allDocs = json.data ?? json;
          const investorId = investorData.investor?.id;
          const filtered = Array.isArray(allDocs)
            ? allDocs.filter(
                (d: Record<string, unknown>) =>
                  d.investorId === investorId || !d.investorId
              )
            : [];
          setDocuments(filtered);
        }
      } catch (err) {
        console.error("Erro ao carregar documentos:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDocuments();
  }, [categoryFilter]);

  const filteredDocs = categoryFilter
    ? documents.filter((d) => d.category === categoryFilter)
    : documents;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg bg-muted animate-pulse" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Documentos
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Contratos, relatórios e documentos dos seus investimentos.
        </p>
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative sm:max-w-[240px]">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-card border border-border text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#02e55c]/50 backdrop-blur"
          >
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Document List */}
      {filteredDocs.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
          <FolderOpen className="h-10 w-10 mb-3 text-muted-foreground" />
          <p>Nenhum documento encontrado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDocs.map((doc) => {
            const Icon = categoryIcons[doc.category] ?? File;
            const colorClass =
              categoryColors[doc.category] ?? "bg-muted/60 text-muted-foreground";

            return (
              <div
                key={doc.id}
                className="bg-card backdrop-blur rounded-2xl border border-border p-4 flex items-center gap-4 hover:border-border/40 transition-colors"
              >
                <div
                  className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${colorClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-foreground truncate">
                    {doc.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {categoryLabels[doc.category] ?? doc.category}
                    </span>
                    <span className="text-xs text-muted-foreground">|</span>
                    <span className="text-xs text-muted-foreground">
                      v{doc.version}
                    </span>
                    <span className="text-xs text-muted-foreground">|</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(doc.createdAt)}
                    </span>
                  </div>
                  {doc.operationName && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {doc.operationName}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="h-9 w-9 shrink-0 rounded-xl bg-muted border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  title="Baixar documento"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
