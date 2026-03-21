"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  UserCog,
  FileText,
  DollarSign,
  Shield,
  BarChart3,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Header } from "./header";
import { MobileNav } from "./mobile-nav";
import type { UserProfile } from "@/lib/auth";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Carteira", href: "/carteira", icon: Briefcase },
  { label: "Investidores", href: "/investidores", icon: Users },
  { label: "Contratos", href: "/contratos", icon: FileText },
  { label: "Financeiro", href: "/financeiro", icon: DollarSign },
  { label: "Risco", href: "/risco", icon: Shield },
  { label: "Relatórios", href: "/relatorios", icon: BarChart3 },
  { label: "Usuários", href: "/usuarios", icon: UserCog },
];

const roleLabels: Record<string, string> = {
  ADMIN_MASTER: "Administrador Master",
  DIRECTOR: "Diretor",
  OPERATIONS: "Operações",
  INVESTOR: "Investidor",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 flex flex-col gap-1 px-3 py-2">
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-primary/10 text-primary shadow-2xl shadow-black/50"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            )}
          >
            <item.icon
              className={cn(
                "h-5 w-5 shrink-0",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function UserBlock({ user }: { user: UserProfile }) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="px-3 py-4 border-t border-border">
      <div className="flex items-center gap-3 px-3 py-2">
        <div className="h-9 w-9 rounded-xl bg-muted flex items-center justify-center text-sm font-semibold text-muted-foreground">
          {getInitials(user.name)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {user.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {roleLabels[user.role] ?? user.role}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted/60 transition-colors"
          aria-label="Sair"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function LogoBlock({ className }: { className?: string }) {
  return (
    <div className={cn("px-4 pt-5 pb-3", className)}>
      <Image
        src="/logo_netzer_escrito.png"
        alt="Netzer Finance"
        width={380}
        height={100}
        className="h-7 w-auto dark:brightness-100 brightness-0"
        priority
      />
    </div>
  );
}

interface AdminShellProps {
  children: React.ReactNode;
  user: UserProfile;
}

export function AdminShell({ children, user }: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col w-64 h-screen shrink-0",
          "bg-sidebar backdrop-blur-xl border-r border-sidebar-border"
        )}
      >
        <LogoBlock />
        <NavLinks />
        <UserBlock user={user} />
      </aside>

      {/* Mobile drawer */}
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <LogoBlock className="pb-4" />
        <NavLinks onNavigate={() => setMobileOpen(false)} />
        <UserBlock user={user} />
      </MobileNav>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={() => setMobileOpen((v) => !v)} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
