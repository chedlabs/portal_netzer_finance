"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="fixed top-4 right-4 z-50 p-2.5 rounded-xl border border-border bg-card/80 text-muted-foreground hover:text-foreground hover:bg-muted/40 backdrop-blur-xl transition-colors"
      aria-label="Alternar tema"
    >
      <Sun className="h-5 w-5 hidden dark:block" />
      <Moon className="h-5 w-5 block dark:hidden" />
    </button>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-card">
      <ThemeToggle />

      {/* Kinetic grid overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(2, 229, 92, 0.07) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Gradient glow blob - top left */}
      <div className="pointer-events-none fixed -left-40 -top-40 z-0 h-[500px] w-[500px] rounded-full bg-[#02e55c]/10 blur-[120px]" />

      {/* Gradient glow blob - bottom right */}
      <div className="pointer-events-none fixed -bottom-40 -right-40 z-0 h-[500px] w-[500px] rounded-full bg-[#02e55c]/8 blur-[120px]" />

      {/* Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center">
        {children}
      </div>
    </div>
  );
}
