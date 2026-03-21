import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN_MASTER" | "DIRECTOR" | "OPERATIONS" | "INVESTOR";
  avatarUrl: string | null;
};

const VALID_ROLES: string[] = ["ADMIN_MASTER", "DIRECTOR", "OPERATIONS", "INVESTOR"];

export async function getAuthProfile(): Promise<UserProfile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/login");
  }

  // Try finding by auth ID first, then by email
  let profile = await prisma.profile.findFirst({
    where: { OR: [{ id: user.id }, { email: user.email }] },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
    },
  });

  // Auto-provision profile from Supabase user metadata if not found
  if (!profile) {
    const meta = user.user_metadata ?? {};
    const roleMeta = String(meta.role ?? "INVESTOR").toUpperCase();
    const role: Role = VALID_ROLES.includes(roleMeta)
      ? (roleMeta as Role)
      : "INVESTOR";

    profile = await prisma.profile.create({
      data: {
        id: user.id,
        email: user.email,
        name: meta.name ?? user.email.split("@")[0],
        role,
        status: "ACTIVE",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
      },
    });
  }

  return profile as UserProfile;
}
