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
      where: { email: user.email! },
      include: { investor: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Perfil não encontrado" },
        { status: 404 }
      );
    }

    // Check if investor is missing or has no investments
    const invCount = profile.investor
      ? await prisma.investment.count({ where: { investorId: profile.investor.id } })
      : 0;

    if (!profile.investor || invCount === 0) {
      // Try to adopt an orphan investor from seed (one with investments)
      const orphan = await prisma.investor.findFirst({
        where: {
          profileId: { not: profile.id },
          investments: { some: {} },
        },
        orderBy: { createdAt: "asc" },
      });

      if (orphan) {
        if (profile.investor) {
          await prisma.investor.delete({ where: { id: profile.investor.id } });
        }
        await prisma.investor.update({
          where: { id: orphan.id },
          data: { profileId: profile.id },
        });
        profile.investor = { ...orphan, profileId: profile.id };
      } else if (!profile.investor) {
        profile.investor = await prisma.investor.create({
          data: {
            profileId: profile.id,
            cpfCnpj: "",
            investorProfile: "MODERATE",
            kycStatus: "PENDING",
          },
        });
      }
    }

    const investments = await prisma.investment.findMany({
      where: { investorId: profile.investor.id },
      include: {
        operation: {
          include: {
            borrower: { select: { name: true, type: true, state: true } },
          },
        },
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

    // Borrower type breakdown (replaces category)
    const byBorrowerType: Record<string, { count: number; amount: number; balance: number }> = {};
    for (const inv of investments) {
      const bType = inv.operation.borrower.type;
      if (!byBorrowerType[bType]) {
        byBorrowerType[bType] = { count: 0, amount: 0, balance: 0 };
      }
      byBorrowerType[bType].count++;
      byBorrowerType[bType].amount += Number(inv.amount);
      byBorrowerType[bType].balance += Number(inv.currentBalance);
    }

    return NextResponse.json({
      investments: investments.map((inv) => ({
        id: inv.id,
        operationId: inv.operationId,
        operationName: inv.operation.projectName,
        operationCode: inv.operation.code,
        borrowerName: inv.operation.borrower.name,
        borrowerType: inv.operation.borrower.type,
        borrowerState: inv.operation.borrower.state,
        amount: inv.amount.toString(),
        debentures: inv.debentures,
        personalRate: inv.personalRate.toString(),
        currentBalance: inv.currentBalance.toString(),
        interestPayment: inv.interestPayment,
        status: inv.status,
        operationStatus: inv.operation.status,
        rating: inv.operation.rating,
        guaranteeType: inv.operation.guaranteeType,
        guaranteeRatio: inv.operation.guaranteeRatio?.toString() ?? null,
        termMonths: inv.operation.termMonths,
        gracePeriodDays: inv.operation.gracePeriodDays,
        startDate: inv.operation.startDate.toISOString(),
        endDate: inv.operation.endDate.toISOString(),
        investedAt: inv.investedAt.toISOString(),
        totalAmount: inv.operation.totalAmount.toString(),
        fundedAmount: inv.operation.fundedAmount.toString(),
        cdiPercentage: inv.operation.cdiPercentage?.toString() ?? null,
        debenturePar: inv.operation.debenturePar.toString(),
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
      byBorrowerType: Object.entries(byBorrowerType).map(([type, data]) => ({
        type,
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
