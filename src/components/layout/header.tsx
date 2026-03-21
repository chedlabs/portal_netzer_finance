"use client";

import { Bell, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/carteira": "Carteira",
  "/investidores": "Investidores",
  "/contratos": "Contratos",
  "/financeiro": "Financeiro",
  "/risco": "Risco",
  "/relatorios": "Relat\u00f3rios",
  "/configuracoes": "Configura\u00e7\u00f5es",
  "/usuarios": "Usu\u00e1rios",
  "/visao-geral": "Vis\u00e3o Geral",
  "/minha-carteira": "Minha Carteira",
  "/benchmarks": "Benchmarks",
  "/extratos": "Extratos",
  "/meus-relatorios": "Relat\u00f3rios",
  "/documentos": "Documentos",
  "/perfil": "Perfil",
};

function resolveTitle(pathname: string): string {
  for (const [path, title] of Object.entries(pageTitles)) {
    if (pathname.startsWith(path)) return title;
  }
  return "Netzer Finance";
}

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const pathname = usePathname();
  const title = resolveTitle(pathname);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex items-center justify-between h-16 px-4 lg:px-8",
        "bg-zinc-950/60 backdrop-blur-xl border-b border-zinc-800/50"
      )}
    >
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 transition-colors"
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-heading text-lg font-semibold text-zinc-100">
          {title}
        </h1>
      </div>

      {/* Right: notifications + avatar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 transition-colors"
          aria-label="Notifica\u00e7\u00f5es"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#02e55c]" />
        </button>

        <button
          type="button"
          className="h-9 w-9 rounded-xl bg-zinc-800 flex items-center justify-center text-sm font-semibold text-zinc-300 hover:bg-zinc-700 transition-colors"
          aria-label="Menu do usu\u00e1rio"
        >
          NF
        </button>
      </div>
    </header>
  );
}
