import { cn, formatCurrency, formatPercentage } from "@/lib/utils";

interface OperationRow {
  code: string;
  projectName: string;
  status: string;
  rating: string;
  totalAmount: string;
  annualRate: string;
}

interface RecentOperationsTableProps {
  operations: OperationRow[];
}

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400",
  FUNDRAISING: "bg-blue-500/10 text-blue-400",
  LATE: "bg-yellow-500/10 text-yellow-400",
  DEFAULT: "bg-red-500/10 text-red-400",
  SETTLED: "bg-zinc-500/10 text-zinc-400",
};

const statusLabels: Record<string, string> = {
  ACTIVE: "Ativa",
  FUNDRAISING: "Capta\u00e7\u00e3o",
  LATE: "Atrasada",
  DEFAULT: "Inadimplente",
  SETTLED: "Liquidada",
};

const ratingStyles: Record<string, string> = {
  AAA: "bg-emerald-500/10 text-emerald-400",
  AA: "bg-emerald-500/10 text-emerald-300",
  A: "bg-green-500/10 text-green-400",
  BBB: "bg-yellow-500/10 text-yellow-400",
  BB: "bg-orange-500/10 text-orange-400",
  B: "bg-red-500/10 text-red-400",
};

export function RecentOperationsTable({ operations }: RecentOperationsTableProps) {
  return (
    <div className="bg-zinc-900/40 backdrop-blur rounded-2xl border border-zinc-800/30 overflow-hidden">
      <div className="p-6 pb-0">
        <h3 className="text-sm text-zinc-400 font-heading uppercase tracking-wider">
          Opera\u00e7\u00f5es Recentes
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full mt-4">
          <thead>
            <tr className="border-b border-zinc-800/30">
              <th className="text-left text-xs font-medium text-zinc-500 px-6 pb-3">
                C\u00f3digo
              </th>
              <th className="text-left text-xs font-medium text-zinc-500 px-6 pb-3">
                Projeto
              </th>
              <th className="text-left text-xs font-medium text-zinc-500 px-6 pb-3">
                Status
              </th>
              <th className="text-left text-xs font-medium text-zinc-500 px-6 pb-3">
                Rating
              </th>
              <th className="text-right text-xs font-medium text-zinc-500 px-6 pb-3">
                Valor
              </th>
              <th className="text-right text-xs font-medium text-zinc-500 px-6 pb-3">
                Taxa
              </th>
            </tr>
          </thead>
          <tbody>
            {operations.map((op) => (
              <tr
                key={op.code}
                className="border-b border-zinc-800/20 last:border-0 hover:bg-zinc-800/20 transition-colors"
              >
                <td className="px-6 py-4 text-sm font-heading font-medium text-white">
                  {op.code}
                </td>
                <td className="px-6 py-4 text-sm text-zinc-300">{op.projectName}</td>
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                      statusStyles[op.status] ?? "bg-zinc-500/10 text-zinc-400"
                    )}
                  >
                    {statusLabels[op.status] ?? op.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                      ratingStyles[op.rating] ?? "bg-zinc-500/10 text-zinc-400"
                    )}
                  >
                    {op.rating}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-right text-zinc-300 font-heading">
                  {formatCurrency(op.totalAmount)}
                </td>
                <td className="px-6 py-4 text-sm text-right text-zinc-300 font-heading">
                  {formatPercentage(op.annualRate)}% a.a.
                </td>
              </tr>
            ))}
            {operations.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-zinc-500">
                  Nenhuma opera\u00e7\u00e3o encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
