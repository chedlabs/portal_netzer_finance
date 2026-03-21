import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Server-side admin client (service role)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// ---------------------------------------------------------------------------
// GET /api/users — paginated list of profiles
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 10)));
    const role = searchParams.get("role") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const where: Record<string, unknown> = {};

    if (role) {
      where.role = role;
    }
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [profiles, total] = await Promise.all([
      prisma.profile.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          investor: { select: { id: true, cpfCnpj: true, kycStatus: true } },
        },
      }),
      prisma.profile.count({ where }),
    ]);

    return NextResponse.json({
      data: profiles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Users GET]", error);
    return NextResponse.json(
      { error: "Erro ao listar usuários" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/users — create a new user via Supabase Admin + Profile
// ---------------------------------------------------------------------------
const createUserSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  role: z.enum(["ADMIN_MASTER", "DIRECTOR", "OPERATIONS", "INVESTOR"]),
  phone: z.string().optional(),
  cpfCnpj: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createUserSchema.parse(body);

    // If role is INVESTOR, cpfCnpj is required
    if (parsed.role === "INVESTOR" && !parsed.cpfCnpj) {
      return NextResponse.json(
        { error: "CPF/CNPJ é obrigatório para investidores" },
        { status: 400 }
      );
    }

    // 1. Create auth user via Supabase Admin API
    const { data: authUser, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: parsed.email,
        password: parsed.password,
        email_confirm: true,
        user_metadata: { name: parsed.name, role: parsed.role },
      });

    if (authError || !authUser.user) {
      console.error("[Users POST] Supabase auth error:", authError);
      const message =
        authError?.message === "A user with this email address has already been registered"
          ? "Já existe um usuário com este e-mail"
          : authError?.message ?? "Erro ao criar usuário na autenticação";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const authId = authUser.user.id;

    // 2. Check if the trigger already created the profile, otherwise create manually
    let profile = await prisma.profile.findUnique({ where: { id: authId } });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          id: authId,
          email: parsed.email,
          name: parsed.name,
          role: parsed.role,
          phone: parsed.phone,
        },
      });
    } else {
      // Update with our values in case the trigger set defaults
      profile = await prisma.profile.update({
        where: { id: authId },
        data: {
          name: parsed.name,
          role: parsed.role,
          phone: parsed.phone,
        },
      });
    }

    // 3. If INVESTOR, the trigger handle_new_investor_profile() should create Investor,
    //    but verify and create a placeholder if needed
    if (parsed.role === "INVESTOR" && parsed.cpfCnpj) {
      const existingInvestor = await prisma.investor.findUnique({
        where: { profileId: authId },
      });

      if (!existingInvestor) {
        await prisma.investor.create({
          data: {
            profileId: authId,
            cpfCnpj: parsed.cpfCnpj,
            investorProfile: "CONSERVATIVE",
            bankName: "",
            bankAgency: "",
            bankAccount: "",
          },
        });
      }
    }

    // Re-fetch with relations
    const result = await prisma.profile.findUnique({
      where: { id: authId },
      include: {
        investor: { select: { id: true, cpfCnpj: true } },
      },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Users POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar usuário" },
      { status: 500 }
    );
  }
}
