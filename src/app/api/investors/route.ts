import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// ---------------------------------------------------------------------------
// GET /api/investors — paginated list
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 10)));
    const kycStatus = searchParams.get("kycStatus") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const where: Record<string, unknown> = {};

    if (kycStatus) {
      where.kycStatus = kycStatus;
    }
    if (search) {
      where.OR = [
        { cpfCnpj: { contains: search, mode: "insensitive" } },
        { profile: { name: { contains: search, mode: "insensitive" } } },
        { profile: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [investors, total] = await Promise.all([
      prisma.investor.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          profile: { select: { name: true, email: true, phone: true, avatarUrl: true } },
          _count: { select: { investments: true } },
        },
      }),
      prisma.investor.count({ where }),
    ]);

    return NextResponse.json({
      data: investors.map((inv) => ({
        ...inv,
        investmentCount: inv._count.investments,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Investors GET]", error);
    return NextResponse.json(
      { error: "Erro ao listar investidores" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/investors — create investor with profile
// ---------------------------------------------------------------------------
const createInvestorSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  cpfCnpj: z.string().min(11),
  investorProfile: z.enum(["CONSERVATIVE", "MODERATE", "AGGRESSIVE"]),
  bankName: z.string().min(1),
  bankAgency: z.string().min(1),
  bankAccount: z.string().min(1),
  leadOrigin: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createInvestorSchema.parse(body);

    const investor = await prisma.investor.create({
      data: {
        cpfCnpj: parsed.cpfCnpj,
        investorProfile: parsed.investorProfile,
        bankName: parsed.bankName,
        bankAgency: parsed.bankAgency,
        bankAccount: parsed.bankAccount,
        leadOrigin: parsed.leadOrigin,
        profile: {
          create: {
            name: parsed.name,
            email: parsed.email,
            phone: parsed.phone,
            role: "INVESTOR",
          },
        },
      },
      include: {
        profile: { select: { name: true, email: true } },
      },
    });

    return NextResponse.json(investor, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Investors POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar investidor" },
      { status: 500 }
    );
  }
}
