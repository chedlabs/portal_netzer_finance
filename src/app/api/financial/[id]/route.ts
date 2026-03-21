import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = { params: Promise<{ id: string }> };

// ---------------------------------------------------------------------------
// PUT /api/financial/[id] — mark movement as PAID
// ---------------------------------------------------------------------------
const markPaidSchema = z.object({
  status: z.literal("PAID"),
  paidDate: z.string().transform((s) => new Date(s)).optional(),
});

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = markPaidSchema.parse(body);

    const existing = await prisma.financialMovement.findUnique({
      where: { id },
      include: {
        operation: {
          select: {
            code: true,
            projectName: true,
            borrower: { select: { name: true, type: true } },
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Movimento financeiro não encontrado" },
        { status: 404 }
      );
    }

    if (existing.status === "PAID") {
      return NextResponse.json(
        { error: "Movimento já está pago" },
        { status: 400 }
      );
    }

    if (existing.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Movimento cancelado não pode ser marcado como pago" },
        { status: 400 }
      );
    }

    const movement = await prisma.financialMovement.update({
      where: { id },
      data: {
        status: "PAID",
        paidDate: parsed.paidDate ?? new Date(),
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
    });

    return NextResponse.json({
      ...movement,
      amount: movement.amount.toString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Financial PUT]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar movimento" },
      { status: 500 }
    );
  }
}
