import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Login | Netzer Finance",
  description: "Acesse a plataforma de investimentos Netzer Finance",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-[1100px] px-4 py-8">
      <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-2xl backdrop-blur-2xl">
        <div className="grid min-h-[680px] lg:grid-cols-2">
          {/* Left side - Brand & Hero (hidden on mobile) */}
          <div className="hidden flex-col justify-between p-12 lg:flex">
            {/* Brand */}
            <div>
              <Image
                src="/logo_netzer_escrito.png"
                alt="Netzer Finance"
                width={380}
                height={100}
                className="h-10 w-auto dark:brightness-100 brightness-0"
                priority
              />
            </div>

            {/* Hero text */}
            <div className="space-y-6">
              <h2 className="font-heading text-5xl font-bold leading-tight text-foreground">
                Transforme sua{" "}
                <span className="text-[#02e55c]">Energia Financeira</span> em
                Momentum.
              </h2>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
                Acesse a plataforma de investimentos que combina precisão
                institucional com a agilidade da nova economia.
              </p>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-border bg-muted-foreground/40" />
                <div className="h-9 w-9 rounded-full border-2 border-border bg-muted-foreground/50" />
                <div className="h-9 w-9 rounded-full border-2 border-border bg-muted-foreground/60" />
              </div>
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">+2,400</span>{" "}
                investidores ativos hoje
              </span>
            </div>
          </div>

          {/* Right side - Login Form */}
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:border-l lg:border-border lg:px-14">
            {/* Mobile logo (hidden on desktop) */}
            <div className="mb-10 flex justify-center lg:hidden">
              <Image
                src="/logo_netzer_escrito.png"
                alt="Netzer Finance"
                width={380}
                height={100}
                className="h-10 w-auto dark:brightness-100 brightness-0"
                priority
              />
            </div>

            {/* Title */}
            <div className="mb-10">
              <h2 className="font-heading text-3xl font-bold text-foreground">
                Bem-vindo de volta
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Insira suas credenciais para gerenciar seu portfólio.
              </p>
            </div>

            {/* Form */}
            <LoginForm />

            {/* Footer */}
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Não possui uma conta?{" "}
              <Link
                href="/criar-conta"
                className="font-medium text-[#02e55c] transition-colors hover:text-[#6bff84]"
              >
                Criar Conta Agora
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Floating support button */}
      <button
        type="button"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full border border-border bg-card/80 px-5 py-2.5 text-sm text-foreground shadow-lg backdrop-blur-xl transition-all hover:border-[#02e55c]/30 hover:text-foreground"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[#02e55c]"
        >
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
        Suporte Netzer
      </button>
    </div>
  );
}
