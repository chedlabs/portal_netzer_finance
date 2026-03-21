import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [
      totalPortfolio,
      activeOperations,
      totalInvestors,
      operationsByStatus,
      recentOperations,
      profitabilityData,
      pendingPayments,
      latePayments,
    ] = await Promise.all([
      // Sum of all active operation amounts
      prisma.operation.aggregate({
        where: { status: { in: ["ACTIVE", "FUNDRAISING"] } },
        _sum: { totalAmount: true },
      }),
      // Count active operations
      prisma.operation.count({ where: { status: "ACTIVE" } }),
      // Count investors
      prisma.investor.count(),
      // Group by status
      prisma.operation.groupBy({
        by: ["status"],
        _count: true,
      }),
      // Recent 5 operations
      prisma.operation.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
      // Last 12 months profitability
      prisma.profitabilitySnapshot.findMany({
        orderBy: { referenceMonth: "asc" },
        take: 12,
      }),
      // Pending payments count
      prisma.financialMovement.count({
        where: { status: "PENDING", dueDate: { lte: new Date() } },
      }),
      // Late payments
      prisma.financialMovement.count({
        where: { status: "LATE" },
      }),
    ]);

    return NextResponse.json({
      kpis: {
        totalPortfolio: totalPortfolio._sum.totalAmount?.toString() ?? "0",
        activeOperations,
        totalInvestors,
        pendingPayments,
        latePayments,
      },
      operationsByStatus: operationsByStatus.map((s) => ({
        status: s.status,
        count: s._count,
      })),
      recentOperations: recentOperations.map((op) => ({
        ...op,
        totalAmount: op.totalAmount.toString(),
        fundedAmount: op.fundedAmount.toString(),
        availableAmount: op.availableAmount.toString(),
        annualRate: op.annualRate.toString(),
      })),
      profitability: profitabilityData.map((p) => ({
        month: p.referenceMonth.toISOString(),
        netzer: p.netzerReturn.toString(),
        cdi: p.cdiReturn.toString(),
        poupanca: p.poupancaReturn.toString(),
        portfolioValue: p.portfolioValue.toString(),
      })),
    });
  } catch (error) {
    console.error("[Dashboard API]", error);
    return NextResponse.json(
      { error: "Erro ao carregar dados do dashboard" },
      { status: 500 }
    );
  }
}
