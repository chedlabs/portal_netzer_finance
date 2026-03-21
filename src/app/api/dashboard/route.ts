import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const in60Days = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
    const in90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const [
      totalPortfolio,
      activeOperations,
      totalInvestors,
      operationsByStatus,
      recentOperations,
      profitabilityData,
      pendingPayments,
      latePayments,
      casesPreApproved,
      borrowerTypeGroups,
      guaranteeCoverage,
      avgRateAndTerm,
      monthlyFundraising,
      maturities30,
      maturities60,
      maturities90,
      allBorrowers,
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
      // Recent 5 operations with borrower
      prisma.operation.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          borrower: { select: { name: true, type: true, state: true } },
        },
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
      // Cases pre-approved (FUNDRAISING)
      prisma.operation.count({
        where: { status: "FUNDRAISING" },
      }),
      // Borrower type grouping (IGREJA vs ESCOLA)
      prisma.borrower.findMany({
        select: {
          type: true,
          operations: {
            where: { status: { not: "SETTLED" } },
            select: { totalAmount: true },
          },
        },
      }),
      // Guarantee coverage stats
      prisma.operation.aggregate({
        where: { status: { not: "SETTLED" }, guaranteeValue: { not: null } },
        _avg: { guaranteeRatio: true },
        _count: true,
      }),
      // Average annual rate and average term months for ACTIVE operations
      prisma.operation.aggregate({
        where: { status: "ACTIVE" },
        _avg: { annualRate: true, termMonths: true },
      }),
      // Monthly fundraising — sum of totalAmount for operations created this month
      prisma.operation.aggregate({
        where: { createdAt: { gte: firstDayOfMonth } },
        _sum: { totalAmount: true },
      }),
      // Maturities in 0-30 days
      prisma.operation.count({
        where: {
          status: "ACTIVE",
          endDate: { gte: now, lt: in30Days },
        },
      }),
      // Maturities in 30-60 days
      prisma.operation.count({
        where: {
          status: "ACTIVE",
          endDate: { gte: in30Days, lt: in60Days },
        },
      }),
      // Maturities in 60-90 days
      prisma.operation.count({
        where: {
          status: "ACTIVE",
          endDate: { gte: in60Days, lt: in90Days },
        },
      }),
      // All borrowers with non-settled operations for top exposure ranking
      prisma.borrower.findMany({
        select: {
          id: true,
          name: true,
          type: true,
          operations: {
            where: { status: { not: "SETTLED" } },
            select: { totalAmount: true },
          },
        },
      }),
    ]);

    // Build borrower type breakdown
    const borrowerTypeMap: Record<string, { count: number; totalAmount: number }> = {};
    for (const b of borrowerTypeGroups) {
      if (!borrowerTypeMap[b.type]) {
        borrowerTypeMap[b.type] = { count: 0, totalAmount: 0 };
      }
      borrowerTypeMap[b.type].count += b.operations.length;
      borrowerTypeMap[b.type].totalAmount += b.operations.reduce(
        (sum, op) => sum + Number(op.totalAmount),
        0
      );
    }

    const borrowerTypeBreakdown = Object.entries(borrowerTypeMap).map(
      ([type, data]) => ({
        type,
        count: data.count,
        totalAmount: data.totalAmount.toFixed(2),
      })
    );

    // Compute top 5 borrowers by exposure
    const topBorrowers = allBorrowers
      .map((b) => ({
        name: b.name,
        type: b.type,
        totalExposure: b.operations
          .reduce((sum, op) => sum + Number(op.totalAmount), 0),
      }))
      .sort((a, b) => b.totalExposure - a.totalExposure)
      .slice(0, 5)
      .map((b) => ({
        name: b.name,
        type: b.type,
        totalExposure: b.totalExposure.toFixed(2),
      }));

    // Compute extended KPIs
    const portfolioValue = Number(totalPortfolio._sum.totalAmount ?? 0);
    const avgTicketInvestor = totalInvestors > 0
      ? (portfolioValue / totalInvestors).toFixed(2)
      : "0.00";
    const avgTicketOperation = activeOperations > 0
      ? (portfolioValue / activeOperations).toFixed(2)
      : "0.00";

    return NextResponse.json({
      kpis: {
        totalPortfolio: totalPortfolio._sum.totalAmount?.toString() ?? "0",
        activeOperations,
        totalInvestors,
        pendingPayments,
        latePayments,
        defaultRate: "0.00",
        litigationCount: 0,
        casesPreApproved,
      },
      operationsByStatus: operationsByStatus.map((s) => ({
        status: s.status,
        count: s._count,
      })),
      borrowerTypeBreakdown,
      guaranteeCoverage: {
        averageRatio: guaranteeCoverage._avg.guaranteeRatio?.toString() ?? "0",
        operationsWithGuarantee: guaranteeCoverage._count,
      },
      recentOperations: recentOperations.map((op) => ({
        ...op,
        totalAmount: op.totalAmount.toString(),
        fundedAmount: op.fundedAmount.toString(),
        availableAmount: op.availableAmount.toString(),
        annualRate: op.annualRate.toString(),
        cdiPercentage: op.cdiPercentage?.toString() ?? null,
        debenturePar: op.debenturePar.toString(),
        guaranteeValue: op.guaranteeValue?.toString() ?? null,
        guaranteeRatio: op.guaranteeRatio?.toString() ?? null,
        guarantorAssets: op.guarantorAssets?.toString() ?? null,
        guarantorRatio: op.guarantorRatio?.toString() ?? null,
      })),
      profitability: profitabilityData.map((p) => ({
        month: p.referenceMonth.toISOString(),
        netzer: p.netzerReturn.toString(),
        cdi: p.cdiReturn.toString(),
        poupanca: p.poupancaReturn.toString(),
        portfolioValue: p.portfolioValue.toString(),
        defaultRate: p.defaultRate.toString(),
        delinquencyRate: p.delinquencyRate.toString(),
        litigationCount: p.litigationCount,
      })),
      extended: {
        avgTicketInvestor,
        avgTicketOperation,
        avgAnnualRate: avgRateAndTerm._avg.annualRate?.toFixed(2) ?? "0.00",
        avgTermMonths: Math.round(avgRateAndTerm._avg.termMonths ?? 0),
        monthlyFundraising:
          monthlyFundraising._sum.totalAmount?.toFixed(2) ?? "0.00",
        maturities30,
        maturities60,
        maturities90,
        topBorrowers,
      },
    });
  } catch (error) {
    console.error("[Dashboard API]", error);
    return NextResponse.json(
      { error: "Erro ao carregar dados do dashboard" },
      { status: 500 }
    );
  }
}
