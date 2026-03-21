import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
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

    if (!profile.investor) {
      profile.investor = await prisma.investor.create({
        data: {
          profileId: profile.id,
          cpfCnpj: "",
          investorProfile: "MODERATE",
          kycStatus: "PENDING",
        },
      });
    }

    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 15)));
    const type = searchParams.get("type") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const startDate = searchParams.get("startDate") ?? undefined;
    const endDate = searchParams.get("endDate") ?? undefined;

    // Get all investment IDs for this investor
    const investmentIds = await prisma.investment.findMany({
      where: { investorId: profile.investor.id },
      select: { id: true },
    });

    const ids = investmentIds.map((i) => i.id);

    // Build where clause
    const where: Record<string, unknown> = {
      investmentId: { in: ids },
    };

    if (type) {
      where.type = type;
    }
    if (status) {
      where.status = status;
    }
    if (startDate || endDate) {
      where.dueDate = {};
      if (startDate) {
        (where.dueDate as Record<string, unknown>).gte = new Date(startDate);
      }
      if (endDate) {
        (where.dueDate as Record<string, unknown>).lte = new Date(endDate);
      }
    }

    const [movements, total] = await Promise.all([
      prisma.financialMovement.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { dueDate: "desc" },
        include: {
          operation: {
          select: {
            projectName: true,
            code: true,
            borrower: { select: { name: true, type: true } },
          },
        },
          investment: { select: { id: true } },
        },
      }),
      prisma.financialMovement.count({ where }),
    ]);

    return NextResponse.json({
      data: movements.map((m) => ({
        id: m.id,
        type: m.type,
        amount: m.amount.toString(),
        dueDate: m.dueDate.toISOString(),
        paidDate: m.paidDate?.toISOString() ?? null,
        status: m.status,
        operationName: m.operation.projectName,
        operationCode: m.operation.code,
        borrowerName: m.operation.borrower.name,
        borrowerType: m.operation.borrower.type,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Investor Statements API]", error);
    return NextResponse.json(
      { error: "Erro ao carregar extratos" },
      { status: 500 }
    );
  }
}
