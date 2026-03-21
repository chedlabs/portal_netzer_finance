import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// GET /api/risk — risk analysis data
// ---------------------------------------------------------------------------
export async function GET(_request: NextRequest) {
  try {
    // All operations (non-settled for active risk analysis)
    const operations = await prisma.operation.findMany({
      where: { status: { not: "SETTLED" } },
      select: {
        id: true,
        borrower: true,
        totalAmount: true,
        rating: true,
        status: true,
        sector: true,
        region: true,
      },
    });

    const totalOperations = operations.length;
    const totalPortfolio = operations.reduce(
      (sum, op) => sum + Number(op.totalAmount),
      0
    );

    // Operations grouped by rating grade
    const ratingMap: Record<string, { count: number; totalAmount: number }> = {};
    for (const op of operations) {
      if (!ratingMap[op.rating]) {
        ratingMap[op.rating] = { count: 0, totalAmount: 0 };
      }
      ratingMap[op.rating].count++;
      ratingMap[op.rating].totalAmount += Number(op.totalAmount);
    }

    const ratingDistribution = Object.entries(ratingMap)
      .map(([grade, data]) => ({
        grade,
        count: data.count,
        totalAmount: data.totalAmount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((data.totalAmount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }))
      .sort((a, b) => {
        const order = ["AAA", "AA", "A", "BBB", "BB", "B"];
        return order.indexOf(a.grade) - order.indexOf(b.grade);
      });

    // Concentration by borrower (top 5)
    const borrowerMap: Record<string, number> = {};
    for (const op of operations) {
      borrowerMap[op.borrower] = (borrowerMap[op.borrower] ?? 0) + Number(op.totalAmount);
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

    // Concentration by sector
    const sectorMap: Record<string, number> = {};
    for (const op of operations) {
      const sector = op.sector ?? "Não informado";
      sectorMap[sector] = (sectorMap[sector] ?? 0) + Number(op.totalAmount);
    }

    const sectorConcentration = Object.entries(sectorMap)
      .sort(([, a], [, b]) => b - a)
      .map(([name, amount]) => ({
        name,
        amount: amount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((amount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }));

    // Concentration by region
    const regionMap: Record<string, number> = {};
    for (const op of operations) {
      const region = op.region ?? "Não informado";
      regionMap[region] = (regionMap[region] ?? 0) + Number(op.totalAmount);
    }

    const regionConcentration = Object.entries(regionMap)
      .sort(([, a], [, b]) => b - a)
      .map(([name, amount]) => ({
        name,
        amount: amount.toFixed(2),
        percentage: totalPortfolio > 0
          ? ((amount / totalPortfolio) * 100).toFixed(2)
          : "0.00",
      }));

    // Default rate
    const defaultCount = operations.filter((op) => op.status === "DEFAULT").length;
    const defaultRate = totalOperations > 0
      ? ((defaultCount / totalOperations) * 100).toFixed(2)
      : "0.00";

    // Late rate
    const lateCount = operations.filter((op) => op.status === "LATE").length;
    const lateRate = totalOperations > 0
      ? ((lateCount / totalOperations) * 100).toFixed(2)
      : "0.00";

    // Average rating (weighted)
    const ratingValues: Record<string, number> = {
      AAA: 6, AA: 5, A: 4, BBB: 3, BB: 2, B: 1,
    };
    const ratingLabels: Record<number, string> = {
      6: "AAA", 5: "AA", 4: "A", 3: "BBB", 2: "BB", 1: "B",
    };

    let weightedRatingSum = 0;
    for (const op of operations) {
      weightedRatingSum += (ratingValues[op.rating] ?? 0) * Number(op.totalAmount);
    }
    const avgRatingNum = totalPortfolio > 0
      ? Math.round(weightedRatingSum / totalPortfolio)
      : 0;
    const averageRating = ratingLabels[avgRatingNum] ?? "N/A";

    // Max concentration (single borrower)
    const maxConcentration = borrowerConcentration.length > 0
      ? borrowerConcentration[0].percentage
      : "0.00";

    return NextResponse.json({
      kpis: {
        defaultRate,
        lateRate,
        averageRating,
        maxConcentration,
      },
      ratingDistribution,
      borrowerConcentration,
      sectorConcentration,
      regionConcentration,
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
