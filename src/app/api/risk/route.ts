import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// GET /api/risk — risk analysis data
// ---------------------------------------------------------------------------
export async function GET(_request: NextRequest) {
  try {
    // All operations (non-settled for active risk analysis) with borrower
    const operations = await prisma.operation.findMany({
      where: { status: { not: "SETTLED" } },
      select: {
        id: true,
        code: true,
        totalAmount: true,
        rating: true,
        status: true,
        guaranteeType: true,
        guaranteeValue: true,
        guaranteeRatio: true,
        guarantorAssets: true,
        guarantorRatio: true,
        borrower: {
          select: { id: true, name: true, type: true, state: true },
        },
      },
    });

    const totalOperations = operations.length;
    const totalPortfolio = operations.reduce(
      (sum, op) => sum + Number(op.totalAmount),
      0
    );

    // Guarantee type distribution (replaces rating distribution)
    const guaranteeMap: Record<string, { count: number; totalAmount: number }> = {};
    for (const op of operations) {
      const gt = op.guaranteeType;
      if (!guaranteeMap[gt]) {
        guaranteeMap[gt] = { count: 0, totalAmount: 0 };
      }
      guaranteeMap[gt].count++;
      guaranteeMap[gt].totalAmount += Number(op.totalAmount);
    }

    const guaranteeTypeDistribution = Object.entries(guaranteeMap)
      .map(([type, data]) => ({
        type,
        count: data.count,
        totalAmount: data.totalAmount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((data.totalAmount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }));

    // Guarantee coverage stats
    const guaranteeCoverage = operations
      .filter((op) => op.guaranteeValue !== null)
      .map((op) => ({
        operationCode: op.code,
        borrowerName: op.borrower.name,
        borrowerType: op.borrower.type,
        debtAmount: Number(op.totalAmount).toFixed(2),
        guaranteeValue: op.guaranteeValue ? Number(op.guaranteeValue).toFixed(2) : "0.00",
        ratio: op.guaranteeRatio ? Number(op.guaranteeRatio) : 0,
      }));

    // Concentration by borrower (top 5)
    const borrowerMap: Record<string, number> = {};
    for (const op of operations) {
      const name = op.borrower.name;
      borrowerMap[name] = (borrowerMap[name] ?? 0) + Number(op.totalAmount);
    }

    const borrowerConcentration = Object.entries(borrowerMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, amount]) => ({
        name,
        amount: amount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((amount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }));

    // Concentration by borrower type (IGREJA vs ESCOLA)
    const borrowerTypeMap: Record<string, { count: number; totalAmount: number }> = {};
    for (const op of operations) {
      const type = op.borrower.type;
      if (!borrowerTypeMap[type]) {
        borrowerTypeMap[type] = { count: 0, totalAmount: 0 };
      }
      borrowerTypeMap[type].count++;
      borrowerTypeMap[type].totalAmount += Number(op.totalAmount);
    }

    const borrowerTypeConcentration = Object.entries(borrowerTypeMap)
      .sort(([, a], [, b]) => b.totalAmount - a.totalAmount)
      .map(([type, data]) => ({
        type,
        count: data.count,
        totalAmount: data.totalAmount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((data.totalAmount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }));

    // Concentration by state (from borrower.state)
    const stateMap: Record<string, number> = {};
    for (const op of operations) {
      const state = op.borrower.state;
      stateMap[state] = (stateMap[state] ?? 0) + Number(op.totalAmount);
    }

    const stateConcentration = Object.entries(stateMap)
      .sort(([, a], [, b]) => b - a)
      .map(([state, amount]) => ({
        state,
        amount: amount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((amount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }));

    // Default rate — Netzer's track record: 0%
    const defaultRate = "0.00";

    // Late rate
    const lateCount = operations.filter((op) => op.status === "LATE").length;
    const lateRate = totalOperations > 0
      ? ((lateCount / totalOperations) * 100).toFixed(2)
      : "0.00";

    // Average rating — always AAA for Netzer
    const averageRating = "AAA";

    // Max concentration (single borrower)
    const maxConcentration = borrowerConcentration.length > 0
      ? borrowerConcentration[0].percentage
      : "0.00";

    // Average guarantee ratio
    const ratios = operations
      .map((op) => (op.guaranteeRatio ? Number(op.guaranteeRatio) : null))
      .filter((r): r is number => r !== null);
    const avgGuaranteeRatio = ratios.length > 0
      ? (ratios.reduce((s, r) => s + r, 0) / ratios.length).toFixed(2)
      : "0.00";

    return NextResponse.json({
      kpis: {
        defaultRate,
        lateRate,
        averageRating,
        litigationCount: 0,
        maxConcentration,
        averageGuaranteeRatio: avgGuaranteeRatio,
      },
      guaranteeTypeDistribution,
      guaranteeCoverage,
      borrowerConcentration,
      borrowerTypeDistribution: borrowerTypeConcentration,
      regionConcentration: stateConcentration.map((s) => ({
        name: s.state,
        amount: s.amount,
        percentage: s.percentage,
      })),
      totalPortfolio: totalPortfolio.toFixed(2),
      totalOperations,
    });
  } catch (error) {
    console.error("[Risk GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar dados de risco" },
      { status: 500 }
    );
  }
}
