"use client";

import { Bell, Menu, Sun, Moon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/carteira": "Carteira",
  "/investidores": "Investidores",
  "/contratos": "Contratos",
  "/financeiro": "Financeiro",
  "/risco": "Risco",
  "/relatorios": "Relatórios",
  "/usuarios": "Usuários",
  "/visao-geral": "Visão Geral",
  "/minha-carteira": "Minha Carteira",
  "/benchmarks": "Benchmarks",
  "/extratos": "Extratos",
  "/meus-relatorios": "Relatórios",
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
  const { theme, setTheme } = useTheme();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex items-center justify-between h-16 px-4 lg:px-8",
        "bg-background/60 backdrop-blur-xl border-b border-border"
      )}
    >
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-heading text-lg font-semibold text-foreground">
          {title}
        </h1>
      </div>

      {/* Right: theme toggle + notifications */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
          aria-label="Alternar tema"
        >
          <Sun className="h-5 w-5 hidden dark:block" />
          <Moon className="h-5 w-5 block dark:hidden" />
        </button>

        <button
          type="button"
          className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
          aria-label="Notificações"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
        </button>
      </div>
    </header>
  );
}
