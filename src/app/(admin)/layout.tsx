import { AdminShell } from "@/components/layout/admin-shell";
import { getAuthProfile } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getAuthProfile();

  if (profile.role === "INVESTOR") {
    redirect("/visao-geral");
  }

  return <AdminShell user={profile}>{children}</AdminShell>;
}
