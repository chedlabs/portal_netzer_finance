import { InvestorShell } from "@/components/layout/investor-shell";

export default function InvestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <InvestorShell>{children}</InvestorShell>;
}
