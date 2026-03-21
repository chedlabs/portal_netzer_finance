"use client";

import { FileBarChart, Download, Calendar, Clock } from "lucide-react";

const reports = [
  {
    id: "1",
    title: "Relatório Mensal de Rendimentos",
    description:
      "Resumo consolidado dos rendimentos mensais de todos os seus investimentos.",
    frequency: "Mensal",
    lastGenerated: "2026-02-28",
  },
  {
    id: "2",
    title: "Informe de Rendimentos (IR)",
    description:
      "Documento para declaração de Imposto de Renda com todos os rendimentos do período.",
    frequency: "Anual",
    lastGenerated: "2026-01-31",
  },
  {
    id: "3",
    title: "Extrato Consolidado",
    description:
      "Extrato detalhado de todas as movimentações financeiras por período.",
    frequency: "Mensal",
    lastGenerated: "2026-02-28",
  },
  {
    id: "4",
    title: "Relatório de Performance",
    description:
      "Análise comparativa da performance da carteira contra benchmarks do mercado.",
    frequency: "Trimestral",
    lastGenerated: "2025-12-31",
  },
  {
    id: "5",
    title: "Posição da Carteira",
    description:
      "Snapshot atual de todos os investimentos ativos com saldos e rentabilidade.",
    frequency: "Sob demanda",
    lastGenerated: "2026-03-15",
  },
];

export default function RelatoriosPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Relatórios
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acesse relatórios detalhados sobre seus investimentos.
        </p>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-card backdrop-blur rounded-2xl border border-border p-6 hover:border-border/40 transition-colors"
          >
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-[#02e55c]/10 flex items-center justify-center">
                <FileBarChart className="h-5 w-5 text-[#02e55c]" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-heading font-semibold text-foreground">
                  {report.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {report.description}
                </p>
                <div className="flex items-center gap-3 mt-3">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {report.frequency}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {new Date(report.lastGenerated).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex gap-2">
              <button
                type="button"
                className="flex-1 h-9 rounded-xl bg-muted border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                PDF
              </button>
              <button
                type="button"
                className="flex-1 h-9 rounded-xl bg-muted border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                Excel
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
