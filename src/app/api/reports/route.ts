import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// GET /api/reports — report data by type
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const type = searchParams.get("type");

    if (!type) {
      // Return available report types
      return NextResponse.json({
        reportTypes: [
          {
            id: "investor_statement",
            name: "Extrato do Investidor",
            description: "Extrato detalhado com movimentações, rendimentos e saldo atual.",
            requiredParams: ["investorId", "startDate", "endDate"],
          },
          {
            id: "institutional",
            name: "Lâmina Institucional",
            description: "Relatório mensal com performance, carteira e indicadores.",
            requiredParams: ["month"],
          },
          {
            id: "risk_report",
            name: "Relatório de Risco",
            description: "Análise de risco da carteira com concentração e inadimplência.",
            requiredParams: ["startDate", "endDate"],
          },
          {
            id: "financial_report",
            name: "Relatório Financeiro",
            description: "Fluxo de caixa, pagamentos realizados e projeções.",
            requiredParams: ["startDate", "endDate"],
          },
        ],
      });
    }

    // Investor Statement
    if (type === "investor_statement") {
      const investorId = searchParams.get("investorId");
      if (!investorId) {
        return NextResponse.json(
          { error: "investorId é obrigatório" },
          { status: 400 }
        );
      }

      const investor = await prisma.investor.findUnique({
        where: { id: investorId },
        include: {
          profile: { select: { name: true, email: true } },
          investments: {
            include: {
              operation: {
                select: {
                  code: true,
                  projectName: true,
                  guaranteeType: true,
                  guaranteeRatio: true,
                  borrower: { select: { name: true, type: true, state: true } },
                },
              },
              financialMovements: {
                orderBy: { dueDate: "asc" },
              },
            },
          },
        },
      });

      if (!investor) {
        return NextResponse.json(
          { error: "Investidor não encontrado" },
          { status: 404 }
        );
      }

      const totalInvested = investor.investments.reduce(
        (sum, inv) => sum + Number(inv.amount),
        0
      );
      const currentBalance = investor.investments.reduce(
        (sum, inv) => sum + Number(inv.currentBalance),
        0
      );

      return NextResponse.json({
        reportType: "investor_statement",
        generatedAt: new Date().toISOString(),
        investor: {
          name: investor.profile.name,
          email: investor.profile.email,
          cpfCnpj: investor.cpfCnpj,
        },
        summary: {
          totalInvested: totalInvested.toFixed(2),
          currentBalance: currentBalance.toFixed(2),
          totalReturn: (currentBalance - totalInvested).toFixed(2),
          activeInvestments: investor.investments.filter((i) => i.status === "ACTIVE").length,
        },
        investments: investor.investments.map((inv) => ({
          operationCode: inv.operation.code,
          operationName: inv.operation.projectName,
          borrowerName: inv.operation.borrower.name,
          borrowerType: inv.operation.borrower.type,
          borrowerState: inv.operation.borrower.state,
          guaranteeType: inv.operation.guaranteeType,
          guaranteeRatio: inv.operation.guaranteeRatio?.toString() ?? null,
          amount: inv.amount.toString(),
          debentures: inv.debentures,
          personalRate: inv.personalRate.toString(),
          currentBalance: inv.currentBalance.toString(),
          interestPayment: inv.interestPayment,
          status: inv.status,
          investedAt: inv.investedAt.toISOString(),
          movements: inv.financialMovements.map((fm) => ({
            type: fm.type,
            amount: fm.amount.toString(),
            dueDate: fm.dueDate.toISOString(),
            paidDate: fm.paidDate?.toISOString() ?? null,
            status: fm.status,
          })),
        })),
      });
    }

    // Institutional Report
    if (type === "institutional") {
      const month = searchParams.get("month"); // format: 2026-03
      if (!month) {
        return NextResponse.json(
          { error: "month é obrigatório (formato: YYYY-MM)" },
          { status: 400 }
        );
      }

      const [year, mon] = month.split("-").map(Number);
      const startDate = new Date(year, mon - 1, 1);
      const endDate = new Date(year, mon, 0, 23, 59, 59);

      const [operations, profitability, investors, movements] = await Promise.all([
        prisma.operation.findMany({
          where: { status: { not: "SETTLED" } },
          select: {
            totalAmount: true,
            rating: true,
            status: true,
            guaranteeType: true,
            guaranteeRatio: true,
            borrower: { select: { name: true, type: true, state: true } },
          },
        }),
        prisma.profitabilitySnapshot.findFirst({
          where: { referenceMonth: { gte: startDate, lte: endDate } },
        }),
        prisma.investor.count(),
        prisma.financialMovement.findMany({
          where: {
            status: "PAID",
            paidDate: { gte: startDate, lte: endDate },
          },
        }),
      ]);

      const totalPortfolio = operations.reduce(
        (sum, op) => sum + Number(op.totalAmount),
        0
      );

      // Borrower type breakdown (replaces category)
      const borrowerTypeBreakdown: Record<string, number> = {};
      for (const op of operations) {
        const bType = op.borrower.type;
        borrowerTypeBreakdown[bType] =
          (borrowerTypeBreakdown[bType] ?? 0) + Number(op.totalAmount);
      }

      return NextResponse.json({
        reportType: "institutional",
        generatedAt: new Date().toISOString(),
        referenceMonth: month,
        portfolio: {
          totalValue: totalPortfolio.toFixed(2),
          totalOperations: operations.length,
          totalInvestors: investors,
          borrowerTypeBreakdown: Object.entries(borrowerTypeBreakdown).map(([type, amount]) => ({
            type,
            amount: amount.toFixed(2),
            percentage: totalPortfolio > 0
              ? ((amount / totalPortfolio) * 100).toFixed(2)
              : "0.00",
          })),
        },
        profitability: profitability
          ? {
              netzerReturn: profitability.netzerReturn.toString(),
              cdiReturn: profitability.cdiReturn.toString(),
              poupancaReturn: profitability.poupancaReturn.toString(),
              ipcaReturn: profitability.ipcaReturn.toString(),
              defaultRate: profitability.defaultRate.toString(),
              delinquencyRate: profitability.delinquencyRate.toString(),
              litigationCount: profitability.litigationCount,
            }
          : null,
        monthlyPayments: {
          total: movements.reduce((s, m) => s + Number(m.amount), 0).toFixed(2),
          count: movements.length,
        },
      });
    }

    // Risk Report
    if (type === "risk_report") {
      const operations = await prisma.operation.findMany({
        where: { status: { not: "SETTLED" } },
        select: {
          totalAmount: true,
          rating: true,
          status: true,
          guaranteeType: true,
          guaranteeValue: true,
          guaranteeRatio: true,
          guarantorAssets: true,
          guarantorRatio: true,
          borrower: { select: { name: true, type: true, state: true } },
        },
      });

      const total = operations.reduce((s, o) => s + Number(o.totalAmount), 0);

      return NextResponse.json({
        reportType: "risk_report",
        generatedAt: new Date().toISOString(),
        totalPortfolio: total.toFixed(2),
        totalOperations: operations.length,
        defaultRate: "0.00",
        lateRate: operations.length > 0
          ? ((operations.filter((o) => o.status === "LATE").length / operations.length) * 100).toFixed(2)
          : "0.00",
        operations: operations.map((o) => ({
          borrowerName: o.borrower.name,
          borrowerType: o.borrower.type,
          borrowerState: o.borrower.state,
          totalAmount: Number(o.totalAmount).toFixed(2),
          rating: o.rating,
          status: o.status,
          guaranteeType: o.guaranteeType,
          guaranteeValue: o.guaranteeValue ? Number(o.guaranteeValue).toFixed(2) : null,
          guaranteeRatio: o.guaranteeRatio ? Number(o.guaranteeRatio).toFixed(2) : null,
          guarantorAssets: o.guarantorAssets ? Number(o.guarantorAssets).toFixed(2) : null,
          guarantorRatio: o.guarantorRatio ? Number(o.guarantorRatio).toFixed(2) : null,
        })),
      });
    }

    // Financial Report
    if (type === "financial_report") {
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");

      const where: Record<string, unknown> = {};
      if (startDate && endDate) {
        where.dueDate = {
          gte: new Date(startDate),
          lte: new Date(endDate),
        };
      }

      const movements = await prisma.financialMovement.findMany({
        where,
        include: {
          operation: {
            select: {
              code: true,
              projectName: true,
              borrower: { select: { name: true, type: true } },
            },
          },
        },
        orderBy: { dueDate: "asc" },
      });

      const paid = movements.filter((m) => m.status === "PAID");
      const pending = movements.filter((m) => m.status === "PENDING");
      const late = movements.filter((m) => m.status === "LATE");

      return NextResponse.json({
        reportType: "financial_report",
        generatedAt: new Date().toISOString(),
        summary: {
          totalPaid: paid.reduce((s, m) => s + Number(m.amount), 0).toFixed(2),
          totalPending: pending.reduce((s, m) => s + Number(m.amount), 0).toFixed(2),
          totalLate: late.reduce((s, m) => s + Number(m.amount), 0).toFixed(2),
          countPaid: paid.length,
          countPending: pending.length,
          countLate: late.length,
        },
        movements: movements.map((m) => ({
          id: m.id,
          operationCode: m.operation.code,
          operationName: m.operation.projectName,
          borrowerName: m.operation.borrower.name,
          borrowerType: m.operation.borrower.type,
          type: m.type,
          amount: m.amount.toString(),
          dueDate: m.dueDate.toISOString(),
          paidDate: m.paidDate?.toISOString() ?? null,
          status: m.status,
        })),
      });
    }

    return NextResponse.json(
      { error: "Tipo de relatório inválido" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[Reports GET]", error);
    return NextResponse.json(
      { error: "Erro ao gerar relatório" },
      { status: 500 }
    );
  }
}
