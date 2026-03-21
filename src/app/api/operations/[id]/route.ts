import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = { params: Promise<{ id: string }> };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function serializeDecimal(obj: Record<string, unknown>): Record<string, unknown> {
  const result = { ...obj };
  for (const key of Object.keys(result)) {
    const val = result[key];
    if (val !== null && typeof val === "object" && "toFixed" in (val as object)) {
      result[key] = String(val);
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// GET /api/operations/[id]
// ---------------------------------------------------------------------------
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const operation = await prisma.operation.findUnique({
      where: { id },
      include: {
        borrower: true,
        investments: {
          include: {
            investor: {
              include: { profile: { select: { name: true, email: true } } },
            },
          },
        },
        contracts: true,
        financialMovements: { orderBy: { dueDate: "asc" } },
        ratingHistory: {
          orderBy: { createdAt: "desc" },
          include: { reviewedBy: { select: { name: true } } },
        },
        _count: { select: { investments: true } },
      },
    });

    if (!operation) {
      return NextResponse.json(
        { error: "Operação não encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...serializeDecimal(operation as unknown as Record<string, unknown>),
      totalAmount: operation.totalAmount.toString(),
      fundedAmount: operation.fundedAmount.toString(),
      availableAmount: operation.availableAmount.toString(),
      annualRate: operation.annualRate.toString(),
      cdiPercentage: operation.cdiPercentage?.toString() ?? null,
      debenturePar: operation.debenturePar.toString(),
      guaranteeValue: operation.guaranteeValue?.toString() ?? null,
      guaranteeRatio: operation.guaranteeRatio?.toString() ?? null,
      guarantorAssets: operation.guarantorAssets?.toString() ?? null,
      guarantorRatio: operation.guarantorRatio?.toString() ?? null,
      borrower: operation.borrower,
      investorCount: operation._count.investments,
      investments: operation.investments.map((inv) => ({
        ...inv,
        amount: inv.amount.toString(),
        personalRate: inv.personalRate.toString(),
        currentBalance: inv.currentBalance.toString(),
      })),
      contracts: operation.contracts,
      financialMovements: operation.financialMovements.map((fm) => ({
        ...fm,
        amount: fm.amount.toString(),
      })),
      ratingHistory: operation.ratingHistory,
    });
  } catch (error) {
    console.error("[Operation GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar operação" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// PUT /api/operations/[id]
// ---------------------------------------------------------------------------
const updateOperationSchema = z.object({
  projectName: z.string().min(1).optional(),
  borrowerId: z.string().uuid().optional(),
  totalAmount: z.string().or(z.number()).transform(String).optional(),
  annualRate: z.string().or(z.number()).transform(String).optional(),
  cdiPercentage: z.string().or(z.number()).transform(String).optional(),
  termMonths: z.number().int().positive().optional(),
  gracePeriodDays: z.number().int().nonnegative().optional(),
  interestPayment: z.enum(["MONTHLY", "AT_MATURITY"]).optional(),
  debenturePar: z.string().or(z.number()).transform(String).optional(),
  startDate: z.string().transform((s) => new Date(s)).optional(),
  endDate: z.string().transform((s) => new Date(s)).optional(),
  status: z.enum(["FUNDRAISING", "ACTIVE", "LATE", "DEFAULT", "SETTLED"]).optional(),
  rating: z.string().optional(),
  guaranteeType: z.enum(["REAL_ESTATE", "GUARANTOR", "BOTH"]).optional(),
  guaranteeValue: z.string().or(z.number()).transform(String).optional(),
  guaranteeRatio: z.string().or(z.number()).transform(String).optional(),
  guarantorAssets: z.string().or(z.number()).transform(String).optional(),
  guarantorRatio: z.string().or(z.number()).transform(String).optional(),
});

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateOperationSchema.parse(body);

    const operation = await prisma.operation.update({
      where: { id },
      data: parsed,
      include: {
        borrower: { select: { id: true, name: true, cnpj: true, type: true, state: true } },
      },
    });

    return NextResponse.json({
      ...operation,
      totalAmount: operation.totalAmount.toString(),
      fundedAmount: operation.fundedAmount.toString(),
      availableAmount: operation.availableAmount.toString(),
      annualRate: operation.annualRate.toString(),
      cdiPercentage: operation.cdiPercentage?.toString() ?? null,
      debenturePar: operation.debenturePar.toString(),
      guaranteeValue: operation.guaranteeValue?.toString() ?? null,
      guaranteeRatio: operation.guaranteeRatio?.toString() ?? null,
      guarantorAssets: operation.guarantorAssets?.toString() ?? null,
      guarantorRatio: operation.guarantorRatio?.toString() ?? null,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Operation PUT]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar operação" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/operations/[id]
// ---------------------------------------------------------------------------
export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    await prisma.operation.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Operation DELETE]", error);
    return NextResponse.json(
      { error: "Erro ao excluir operação" },
      { status: 500 }
    );
  }
}
