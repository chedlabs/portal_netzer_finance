"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  UserCog,
  FileText,
  DollarSign,
  Shield,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Header } from "./header";
import { MobileNav } from "./mobile-nav";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Carteira", href: "/carteira", icon: Briefcase },
  { label: "Investidores", href: "/investidores", icon: Users },
  { label: "Contratos", href: "/contratos", icon: FileText },
  { label: "Financeiro", href: "/financeiro", icon: DollarSign },
  { label: "Risco", href: "/risco", icon: Shield },
  { label: "Relat\u00f3rios", href: "/relatorios", icon: BarChart3 },
  { label: "Usu\u00e1rios", href: "/usuarios", icon: UserCog },
  { label: "Configura\u00e7\u00f5es", href: "/configuracoes", icon: Settings },
];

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
                ? "bg-[#02e55c]/10 text-[#02e55c] shadow-2xl shadow-black/50"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
            )}
          >
            <item.icon
              className={cn(
                "h-5 w-5 shrink-0",
                isActive ? "text-[#02e55c]" : "text-zinc-500"
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function UserBlock() {
  return (
    <div className="px-3 py-4 border-t border-zinc-800/50">
      <div className="flex items-center gap-3 px-3 py-2">
        <div className="h-9 w-9 rounded-xl bg-zinc-800 flex items-center justify-center text-sm font-semibold text-zinc-300">
          NF
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-zinc-200 truncate">
            Admin User
          </p>
          <p className="text-xs text-zinc-500 truncate">Administrador</p>
        </div>
        <button
          type="button"
          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 transition-colors"
          aria-label="Sair"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col w-64 h-screen shrink-0",
          "bg-zinc-950/80 backdrop-blur-xl border-r border-zinc-800/50"
        )}
      >
        <div className="flex flex-col gap-0.5 px-6 py-6">
          <span className="font-heading text-xl font-bold tracking-tight text-[#02e55c]">
            Netzer
          </span>
          <span className="text-xs font-medium tracking-widest uppercase text-zinc-500">
            Finance
          </span>
        </div>
        <NavLinks />
        <UserBlock />
      </aside>

      {/* Mobile drawer */}
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <div className="flex flex-col gap-0.5 px-6 pb-4">
          <span className="font-heading text-xl font-bold tracking-tight text-[#02e55c]">
            Netzer
          </span>
          <span className="text-xs font-medium tracking-widest uppercase text-zinc-500">
            Finance
          </span>
        </div>
        <NavLinks onNavigate={() => setMobileOpen(false)} />
        <UserBlock />
      </MobileNav>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={() => setMobileOpen((v) => !v)} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
