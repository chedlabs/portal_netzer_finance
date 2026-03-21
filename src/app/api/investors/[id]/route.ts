import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = { params: Promise<{ id: string }> };

// ---------------------------------------------------------------------------
// GET /api/investors/[id]
// ---------------------------------------------------------------------------
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const investor = await prisma.investor.findUnique({
      where: { id },
      include: {
        profile: true,
        investments: {
          include: {
            operation: {
              select: {
                id: true,
                code: true,
                projectName: true,
                status: true,
                rating: true,
                annualRate: true,
                guaranteeType: true,
                guaranteeRatio: true,
                borrower: { select: { name: true, type: true, state: true } },
              },
            },
          },
        },
        documents: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!investor) {
      return NextResponse.json(
        { error: "Investidor não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...investor,
      investments: investor.investments.map((inv) => ({
        ...inv,
        amount: inv.amount.toString(),
        personalRate: inv.personalRate.toString(),
        currentBalance: inv.currentBalance.toString(),
        operation: {
          ...inv.operation,
          annualRate: inv.operation.annualRate.toString(),
          guaranteeRatio: inv.operation.guaranteeRatio?.toString() ?? null,
        },
      })),
    });
  } catch (error) {
    console.error("[Investor GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar investidor" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// PUT /api/investors/[id]
// ---------------------------------------------------------------------------
const updateInvestorSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  cpfCnpj: z.string().min(11).optional(),
  investorProfile: z.enum(["CONSERVATIVE", "MODERATE", "AGGRESSIVE"]).optional(),
  bankName: z.string().min(1).optional(),
  bankAgency: z.string().min(1).optional(),
  bankAccount: z.string().min(1).optional(),
  kycStatus: z.enum(["PENDING", "APPROVED", "REJECTED", "EXPIRED"]).optional(),
  leadOrigin: z.string().optional(),
});

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateInvestorSchema.parse(body);

    const { name, email, phone, ...investorData } = parsed;

    const investor = await prisma.investor.update({
      where: { id },
      data: {
        ...investorData,
        ...(name || email || phone
          ? {
              profile: {
                update: {
                  ...(name && { name }),
                  ...(email && { email }),
                  ...(phone !== undefined && { phone }),
                },
              },
            }
          : {}),
      },
      include: {
        profile: { select: { name: true, email: true, phone: true } },
      },
    });

    return NextResponse.json(investor);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Investor PUT]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar investidor" },
      { status: 500 }
    );
  }
}
