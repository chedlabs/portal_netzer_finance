import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// GET /api/financial — financial overview
// ---------------------------------------------------------------------------
export async function GET(_request: NextRequest) {
  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now);
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Upcoming payments (next 30 days, PENDING)
    const upcomingPayments = await prisma.financialMovement.findMany({
      where: {
        status: "PENDING",
        dueDate: { gte: now, lte: thirtyDaysFromNow },
      },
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

    // Overdue payments (LATE)
    const overduePayments = await prisma.financialMovement.findMany({
      where: {
        status: "LATE",
      },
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

    // Paid this month
    const paidThisMonth = await prisma.financialMovement.findMany({
      where: {
        status: "PAID",
        paidDate: { gte: startOfMonth, lte: endOfMonth },
      },
    });

    // All movements for aggregations
    const allPending = await prisma.financialMovement.aggregate({
      where: { status: "PENDING" },
      _sum: { amount: true },
    });

    const allLate = await prisma.financialMovement.aggregate({
      where: { status: "LATE" },
      _sum: { amount: true },
    });

    const paidThisMonthTotal = await prisma.financialMovement.aggregate({
      where: {
        status: "PAID",
        paidDate: { gte: startOfMonth, lte: endOfMonth },
      },
      _sum: { amount: true },
    });

    // Cash flow projection (next 6 months, grouped by month)
    const sixMonthsFromNow = new Date(now);
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);

    const futureMovements = await prisma.financialMovement.findMany({
      where: {
        dueDate: { gte: now, lte: sixMonthsFromNow },
        status: { in: ["PENDING", "LATE"] },
      },
      select: {
        type: true,
        amount: true,
        dueDate: true,
      },
    });

    // Group by month
    const cashFlowMap: Record<string, { receivables: number; payments: number }> = {};
    for (const mv of futureMovements) {
      const monthKey = `${mv.dueDate.getFullYear()}-${String(mv.dueDate.getMonth() + 1).padStart(2, "0")}`;
      if (!cashFlowMap[monthKey]) {
        cashFlowMap[monthKey] = { receivables: 0, payments: 0 };
      }
      const amount = Number(mv.amount);
      // DEPOSIT, INTEREST, AMORTIZATION, SETTLEMENT are receivables; FEE is payment
      if (mv.type === "FEE") {
        cashFlowMap[monthKey].payments += amount;
      } else {
        cashFlowMap[monthKey].receivables += amount;
      }
    }

    const cashFlow = Object.entries(cashFlowMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, values]) => ({
        month,
        receivables: values.receivables.toFixed(2),
        payments: values.payments.toFixed(2),
      }));

    // Projection next 30 days
    const next30Total = await prisma.financialMovement.aggregate({
      where: {
        dueDate: { gte: now, lte: thirtyDaysFromNow },
        status: { in: ["PENDING", "LATE"] },
      },
      _sum: { amount: true },
    });

    return NextResponse.json({
      kpis: {
        totalReceivables: (allPending._sum.amount ?? 0).toString(),
        totalOverdue: (allLate._sum.amount ?? 0).toString(),
        paidThisMonth: (paidThisMonthTotal._sum.amount ?? 0).toString(),
        projection30Days: (next30Total._sum.amount ?? 0).toString(),
      },
      upcomingPayments: upcomingPayments.map((p) => ({
        id: p.id,
        operationCode: p.operation.code,
        operationName: p.operation.projectName,
        borrowerName: p.operation.borrower.name,
        borrowerType: p.operation.borrower.type,
        type: p.type,
        amount: p.amount.toString(),
        dueDate: p.dueDate.toISOString(),
        status: p.status,
      })),
      overduePayments: overduePayments.map((p) => ({
        id: p.id,
        operationCode: p.operation.code,
        operationName: p.operation.projectName,
        borrowerName: p.operation.borrower.name,
        borrowerType: p.operation.borrower.type,
        type: p.type,
        amount: p.amount.toString(),
        dueDate: p.dueDate.toISOString(),
        status: p.status,
      })),
      cashFlow,
    });
  } catch (error) {
    console.error("[Financial GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar dados financeiros" },
      { status: 500 }
    );
  }
}
