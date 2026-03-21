"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Building2,
  ShieldCheck,
  DollarSign,
  Download,
  Eye,
  Loader2,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ReportType {
  id: string;
  name: string;
  description: string;
  requiredParams: string[];
}

interface InvestorOption {
  id: string;
  name: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function RelatoriosPage() {
  const [reportTypes, setReportTypes] = useState<ReportType[]>([]);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [reportData, setReportData] = useState<Record<string, unknown> | null>(
    null
  );

  // Form state
  const [investorId, setInvestorId] = useState("");
  const [investors, setInvestors] = useState<InvestorOption[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("2026-03");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-03-31");

  // Fetch report types
  const fetchReportTypes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reports");
      const json = await res.json();
      setReportTypes(json.reportTypes ?? []);
    } catch {
      console.error("Erro ao carregar tipos de relatório");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch investors for selector
  const fetchInvestors = useCallback(async () => {
    try {
      const res = await fetch("/api/investors?limit=100");
      const json = await res.json();
      setInvestors(
        (json.data ?? []).map((inv: Record<string, unknown>) => ({
          id: inv.id as string,
          name: (inv.profileName as string) ?? (inv.name as string) ?? "Investidor",
        }))
      );
    } catch {
      console.error("Erro ao carregar investidores");
    }
  }, []);

  useEffect(() => {
    fetchReportTypes();
    fetchInvestors();
  }, [fetchReportTypes, fetchInvestors]);

  // Generate report
  async function handleGenerate() {
    if (!selectedType) return;
    setGenerating(true);
    setReportData(null);

    try {
      const params = new URLSearchParams();
      params.set("type", selectedType);

      if (selectedType === "investor_statement" || selectedType === "debenture_statement") {
        if (!investorId) {
          alert("Selecione um investidor.");
          setGenerating(false);
          return;
        }
        params.set("investorId", investorId);
        params.set("startDate", startDate);
        params.set("endDate", endDate);
      } else if (selectedType === "institutional") {
        params.set("month", selectedMonth);
      } else if (
        selectedType === "risk_report" ||
        selectedType === "financial_report"
      ) {
        params.set("startDate", startDate);
        params.set("endDate", endDate);
      }

      const res = await fetch(`/api/reports?${params}`);
      const json = await res.json();
      setReportData(json);
    } catch {
      console.error("Erro ao gerar relatório");
    } finally {
      setGenerating(false);
    }
  }

  // Placeholder exports
  function handleExportPDF() {
    alert("Exportação para PDF será implementada em breve.");
  }

  function handleExportExcel() {
    alert("Exportação para Excel será implementada em breve.");
  }

  // Report type icons
  const typeIcons: Record<string, typeof FileText> = {
    investor_statement: FileText,
    debenture_statement: FileText,
    institutional: Building2,
    risk_report: ShieldCheck,
    financial_report: DollarSign,
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Carregando relatórios...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Relatórios
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gere e visualize relatórios de debêntures, extratos, lâmina institucional e análise de risco.
        </p>
      </div>

      {/* Report Type Selector */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reportTypes.map((rt) => {
          const Icon = typeIcons[rt.id] ?? FileText;
          const isSelected = selectedType === rt.id;

          return (
            <button
              key={rt.id}
              onClick={() => {
                setSelectedType(rt.id);
                setReportData(null);
              }}
              className={`rounded-2xl border p-6 text-left transition-all ${
                isSelected
                  ? "border-emerald-500/50 bg-emerald-500/10"
                  : "border-border bg-card hover:border-border hover:bg-card"
              } backdrop-blur`}
            >
              <div className="mb-3 flex items-center gap-3">
                <div
                  className={`rounded-lg p-2 ${
                    isSelected
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <h4 className="font-heading text-sm font-semibold text-foreground">
                {rt.name}
              </h4>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {rt.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Parameters Form */}
      {selectedType && (
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
            Parâmetros do Relatório
          </h3>

          <div className="flex flex-wrap items-end gap-4">
            {/* Investor Statement / Debenture Statement params */}
            {(selectedType === "investor_statement" || selectedType === "debenture_statement") && (
              <>
                <div className="flex-1 min-w-[200px]">
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Investidor
                  </label>
                  <select
                    value={investorId}
                    onChange={(e) => setInvestorId(e.target.value)}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  >
                    <option value="">Selecione...</option>
                    {investors.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Data Início
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Data Fim
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </>
            )}

            {/* Institutional params */}
            {selectedType === "institutional" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Mês de Referência
                </label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>
            )}

            {/* Risk / Financial params */}
            {(selectedType === "risk_report" ||
              selectedType === "financial_report") && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Data Início
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Data Fim
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              Gerar Relatório
            </button>
          </div>
        </div>
      )}

      {/* Report Preview */}
      {reportData && (
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Prévia do Relatório
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Download className="h-3.5 w-3.5" />
                PDF
              </button>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Download className="h-3.5 w-3.5" />
                Excel
              </button>
            </div>
          </div>

          {/* Formatted JSON Preview */}
          <div className="max-h-[600px] overflow-auto rounded-xl bg-card p-4">
            <pre className="text-xs leading-relaxed text-foreground">
              {JSON.stringify(reportData, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
