import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// ---------------------------------------------------------------------------
// GET /api/contracts — paginated list
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 10)));
    const operationId = searchParams.get("operationId") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const type = searchParams.get("type") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const where: Record<string, unknown> = {};

    if (operationId) {
      where.operationId = operationId;
    }
    if (status) {
      where.status = status;
    }
    if (type) {
      where.type = type;
    }
    if (search) {
      where.title = { contains: search, mode: "insensitive" };
    }

    const [contracts, total] = await Promise.all([
      prisma.contract.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          operation: {
            select: {
            code: true,
            projectName: true,
            borrower: { select: { name: true, type: true } },
          },
          },
        },
      }),
      prisma.contract.count({ where }),
    ]);

    return NextResponse.json({
      data: contracts.map((c) => ({
        ...c,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Contracts GET]", error);
    return NextResponse.json(
      { error: "Erro ao listar contratos" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/contracts — create
// ---------------------------------------------------------------------------
const createContractSchema = z.object({
  operationId: z.string().uuid(),
  investmentId: z.string().uuid().optional(),
  title: z.string().min(1),
  type: z.enum(["SUBSCRIPTION", "GUARANTEE", "ASSIGNMENT", "ADDENDUM"]),
  status: z
    .enum(["DRAFT", "PENDING_SIGNATURE", "SIGNED", "CANCELLED"])
    .optional()
    .default("DRAFT"),
  storagePath: z.string().min(1),
  signedAt: z
    .string()
    .transform((s) => new Date(s))
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createContractSchema.parse(body);

    const contract = await prisma.contract.create({
      data: parsed,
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

    return NextResponse.json(contract, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Contracts POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar contrato" },
      { status: 500 }
    );
  }
}
