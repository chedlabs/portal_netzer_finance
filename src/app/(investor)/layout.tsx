import { InvestorShell } from "@/components/layout/investor-shell";
import { getAuthProfile } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function InvestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getAuthProfile();

  if (profile.role !== "INVESTOR") {
    redirect("/dashboard");
  }

  return <InvestorShell user={profile}>{children}</InvestorShell>;
}
