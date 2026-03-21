import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { id: user.id },
      include: { investor: true },
    });

    if (!profile?.investor) {
      return NextResponse.json(
        { error: "Investidor não encontrado" },
        { status: 404 }
      );
    }

    const investments = await prisma.investment.findMany({
      where: { investorId: profile.investor.id },
      include: {
        operation: true,
        contracts: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { investedAt: "desc" },
    });

    const totalInvested = investments.reduce(
      (sum, inv) => sum + Number(inv.amount),
      0
    );
    const currentBalance = investments.reduce(
      (sum, inv) => sum + Number(inv.currentBalance),
      0
    );

    // Category breakdown
    const byCategory: Record<string, { count: number; amount: number; balance: number }> = {};
    for (const inv of investments) {
      const cat = inv.operation.category;
      if (!byCategory[cat]) {
        byCategory[cat] = { count: 0, amount: 0, balance: 0 };
      }
      byCategory[cat].count++;
      byCategory[cat].amount += Number(inv.amount);
      byCategory[cat].balance += Number(inv.currentBalance);
    }

    return NextResponse.json({
      investments: investments.map((inv) => ({
        id: inv.id,
        operationId: inv.operationId,
        operationName: inv.operation.projectName,
        operationCode: inv.operation.code,
        category: inv.operation.category,
        borrower: inv.operation.borrower,
        amount: inv.amount.toString(),
        personalRate: inv.personalRate.toString(),
        currentBalance: inv.currentBalance.toString(),
        status: inv.status,
        operationStatus: inv.operation.status,
        rating: inv.operation.rating,
        termMonths: inv.operation.termMonths,
        startDate: inv.operation.startDate.toISOString(),
        endDate: inv.operation.endDate.toISOString(),
        investedAt: inv.investedAt.toISOString(),
        totalAmount: inv.operation.totalAmount.toString(),
        fundedAmount: inv.operation.fundedAmount.toString(),
        hasContract: inv.contracts.length > 0,
      })),
      summary: {
        totalInvested: totalInvested.toFixed(2),
        currentBalance: currentBalance.toFixed(2),
        totalInvestments: investments.length,
        activeInvestments: investments.filter((i) => i.status === "ACTIVE")
          .length,
        profitability:
          totalInvested > 0
            ? (((currentBalance - totalInvested) / totalInvested) * 100).toFixed(
                2
              )
            : "0.00",
      },
      byCategory: Object.entries(byCategory).map(([category, data]) => ({
        category,
        ...data,
        amount: data.amount.toFixed(2),
        balance: data.balance.toFixed(2),
      })),
    });
  } catch (error) {
    console.error("[Investor Portfolio API]", error);
    return NextResponse.json(
      { error: "Erro ao carregar carteira" },
      { status: 500 }
    );
  }
}
