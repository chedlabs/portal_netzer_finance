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
      include: {
        investor: {
          include: {
            investments: {
              include: {
                operation: true,
                financialMovements: {
                  orderBy: { dueDate: "desc" },
                  take: 10,
                },
              },
            },
          },
        },
        notifications: {
          where: { isRead: false },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Perfil não encontrado" },
        { status: 404 }
      );
    }

    if (!profile.investor) {
      return NextResponse.json(
        { error: "Investidor não encontrado" },
        { status: 404 }
      );
    }

    const investments = profile.investor.investments;

    // Calculate totals
    const totalInvested = investments.reduce(
      (sum, inv) => sum + Number(inv.amount),
      0
    );
    const currentBalance = investments.reduce(
      (sum, inv) => sum + Number(inv.currentBalance),
      0
    );
    const activeInvestments = investments.filter(
      (inv) => inv.status === "ACTIVE"
    ).length;
    const profitability =
      totalInvested > 0
        ? ((currentBalance - totalInvested) / totalInvested) * 100
        : 0;

    // Recent movements across all investments
    const allMovements = investments
      .flatMap((inv) =>
        inv.financialMovements.map((m) => ({
          id: m.id,
          type: m.type,
          amount: m.amount.toString(),
          dueDate: m.dueDate.toISOString(),
          paidDate: m.paidDate?.toISOString() ?? null,
          status: m.status,
          operationName: inv.operation.projectName,
        }))
      )
      .sort(
        (a, b) =>
          new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
      )
      .slice(0, 5);

    return NextResponse.json({
      profile: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        avatarUrl: profile.avatarUrl,
        role: profile.role,
      },
      investor: {
        id: profile.investor.id,
        cpfCnpj: profile.investor.cpfCnpj,
        investorProfile: profile.investor.investorProfile,
        kycStatus: profile.investor.kycStatus,
        bankName: profile.investor.bankName,
        bankAgency: profile.investor.bankAgency,
        bankAccount: profile.investor.bankAccount,
      },
      kpis: {
        totalInvested: totalInvested.toFixed(2),
        currentBalance: currentBalance.toFixed(2),
        profitability: profitability.toFixed(2),
        activeInvestments,
      },
      recentMovements: allMovements,
      notifications: profile.notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        createdAt: n.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("[Investor API]", error);
    return NextResponse.json(
      { error: "Erro ao carregar dados do investidor" },
      { status: 500 }
    );
  }
}
