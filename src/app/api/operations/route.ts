import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// ---------------------------------------------------------------------------
// GET /api/operations — paginated list
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 10)));
    const status = searchParams.get("status") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }
    if (category) {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { projectName: { contains: search, mode: "insensitive" } },
        { borrower: { contains: search, mode: "insensitive" } },
      ];
    }

    const [operations, total] = await Promise.all([
      prisma.operation.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { investments: true } },
        },
      }),
      prisma.operation.count({ where }),
    ]);

    return NextResponse.json({
      data: operations.map((op) => ({
        ...op,
        totalAmount: op.totalAmount.toString(),
        fundedAmount: op.fundedAmount.toString(),
        availableAmount: op.availableAmount.toString(),
        annualRate: op.annualRate.toString(),
        investorCount: op._count.investments,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Operations GET]", error);
    return NextResponse.json(
      { error: "Erro ao listar operações" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/operations — create
// ---------------------------------------------------------------------------
const createOperationSchema = z.object({
  code: z.string().min(1),
  projectName: z.string().min(1),
  category: z.enum(["CRI", "CRA", "DEBENTURE", "CCB", "FIDC"]),
  borrower: z.string().min(1),
  borrowerCnpj: z.string().min(14),
  totalAmount: z.string().or(z.number()).transform(String),
  annualRate: z.string().or(z.number()).transform(String),
  termMonths: z.number().int().positive(),
  startDate: z.string().transform((s) => new Date(s)),
  endDate: z.string().transform((s) => new Date(s)),
  status: z.enum(["FUNDRAISING", "ACTIVE", "LATE", "DEFAULT", "SETTLED"]).optional(),
  rating: z.enum(["AAA", "AA", "A", "BBB", "BB", "B"]),
  sector: z.string().optional(),
  region: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOperationSchema.parse(body);

    const operation = await prisma.operation.create({
      data: {
        ...parsed,
        fundedAmount: 0,
        availableAmount: parsed.totalAmount,
      },
    });

    return NextResponse.json(
      {
        ...operation,
        totalAmount: operation.totalAmount.toString(),
        fundedAmount: operation.fundedAmount.toString(),
        availableAmount: operation.availableAmount.toString(),
        annualRate: operation.annualRate.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Operations POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar operação" },
      { status: 500 }
    );
  }
}
