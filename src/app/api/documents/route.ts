import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// ---------------------------------------------------------------------------
// GET /api/documents — paginated list
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 10)));
    const category = searchParams.get("category") ?? undefined;
    const operationId = searchParams.get("operationId") ?? undefined;
    const investorId = searchParams.get("investorId") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const where: Record<string, unknown> = {};

    if (category) {
      where.category = category;
    }
    if (operationId) {
      where.operationId = operationId;
    }
    if (investorId) {
      where.investorId = investorId;
    }
    if (search) {
      where.title = { contains: search, mode: "insensitive" };
    }

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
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
          investor: {
            select: {
              profile: { select: { name: true } },
            },
          },
          uploadedBy: {
            select: { name: true },
          },
        },
      }),
      prisma.document.count({ where }),
    ]);

    return NextResponse.json({
      data: documents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Documents GET]", error);
    return NextResponse.json(
      { error: "Erro ao listar documentos" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/documents — create record (file already uploaded to storage)
// ---------------------------------------------------------------------------
const createDocumentSchema = z.object({
  title: z.string().min(1),
  category: z.enum(["KYC", "REPORT", "INSTITUTIONAL", "PROJECT", "STATEMENT", "CCB", "DEBENTURE_TERM"]),
  storagePath: z.string().min(1),
  version: z.number().int().positive().optional().default(1),
  operationId: z.string().uuid().optional(),
  investorId: z.string().uuid().optional(),
  uploadedById: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createDocumentSchema.parse(body);

    const document = await prisma.document.create({
      data: parsed,
      include: {
        operation: {
          select: {
            code: true,
            projectName: true,
            borrower: { select: { name: true, type: true } },
          },
        },
        investor: {
          select: {
            profile: { select: { name: true } },
          },
        },
        uploadedBy: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(document, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Documents POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar documento" },
      { status: 500 }
    );
  }
}
