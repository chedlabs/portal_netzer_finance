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
// GET /api/users/[id] — single profile with relations
// ---------------------------------------------------------------------------
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const profile = await prisma.profile.findUnique({
      where: { id },
      include: {
        investor: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("[Users GET/:id]", error);
    return NextResponse.json(
      { error: "Erro ao buscar usuário" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// PUT /api/users/[id] — update profile + optional auth changes
// ---------------------------------------------------------------------------
const updateUserSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").optional(),
  role: z.enum(["ADMIN_MASTER", "DIRECTOR", "OPERATIONS", "INVESTOR"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
  phone: z.string().optional(),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres").optional(),
  cpfCnpj: z.string().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateUserSchema.parse(body);

    // Verify user exists
    const existing = await prisma.profile.findUnique({
      where: { id },
      include: { investor: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    // 1. Update password via Supabase Admin API if provided
    if (parsed.password) {
      const { error: pwError } = await supabaseAdmin.auth.admin.updateUserById(
        id,
        { password: parsed.password }
      );
      if (pwError) {
        console.error("[Users PUT] Password update error:", pwError);
        return NextResponse.json(
          { error: "Erro ao atualizar senha" },
          { status: 400 }
        );
      }
    }

    // 2. Handle status changes — ban/unban via Supabase
    if (parsed.status) {
      if (parsed.status === "SUSPENDED") {
        await supabaseAdmin.auth.admin.updateUserById(id, {
          ban_duration: "876000h",
        });
      } else if (parsed.status === "INACTIVE") {
        await supabaseAdmin.auth.admin.updateUserById(id, {
          ban_duration: "876000h",
        });
      } else if (parsed.status === "ACTIVE") {
        await supabaseAdmin.auth.admin.updateUserById(id, {
          ban_duration: "none",
        });
      }
    }

    // 3. Handle role change to INVESTOR — create Investor record if needed
    const newRole = parsed.role ?? existing.role;
    if (newRole === "INVESTOR" && !existing.investor) {
      if (!parsed.cpfCnpj) {
        return NextResponse.json(
          { error: "CPF/CNPJ é obrigatório para investidores" },
          { status: 400 }
        );
      }
      await prisma.investor.create({
        data: {
          profileId: id,
          cpfCnpj: parsed.cpfCnpj,
          investorProfile: "CONSERVATIVE",
          bankName: "",
          bankAgency: "",
          bankAccount: "",
        },
      });
    }

    // 4. Update profile in database
    const profileData: Record<string, unknown> = {};
    if (parsed.name !== undefined) profileData.name = parsed.name;
    if (parsed.role !== undefined) profileData.role = parsed.role;
    if (parsed.status !== undefined) profileData.status = parsed.status;
    if (parsed.phone !== undefined) profileData.phone = parsed.phone;

    const updated = await prisma.profile.update({
      where: { id },
      data: profileData,
      include: {
        investor: { select: { id: true, cpfCnpj: true, kycStatus: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("[Users PUT]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar usuário" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/users/[id] — delete user from auth + cascade profile
// ---------------------------------------------------------------------------
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify user exists
    const existing = await prisma.profile.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    // 1. Delete profile from database first (cascade will handle related records)
    await prisma.profile.delete({ where: { id } });

    // 2. Delete from Supabase Auth
    const { error: authError } =
      await supabaseAdmin.auth.admin.deleteUser(id);
    if (authError) {
      console.error("[Users DELETE] Supabase auth delete error:", authError);
      // Profile is already deleted, log the auth error but don't fail
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Users DELETE]", error);
    return NextResponse.json(
      { error: "Erro ao excluir usuário" },
      { status: 500 }
    );
  }
}
