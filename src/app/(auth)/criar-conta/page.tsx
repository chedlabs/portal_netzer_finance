import type { Metadata } from "next";
import { SignupForm } from "./signup-form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Criar Conta | Netzer Finance",
  description: "Crie sua conta na plataforma de investimentos Netzer Finance",
};

export default function CriarContaPage() {
  return (
    <div className="w-full max-w-[1100px] px-4 py-8">
      <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-2xl backdrop-blur-2xl">
        <div className="grid min-h-[720px] lg:grid-cols-2">
          {/* Left side - Brand & Hero (hidden on mobile) */}
          <div className="hidden flex-col justify-between p-12 lg:flex">
            {/* Brand */}
            <div>
              <h1 className="font-heading text-3xl font-bold text-[#02e55c]">
                Netzer
              </h1>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                Kinetic Finance
              </p>
            </div>

            {/* Hero text */}
            <div className="space-y-6">
              <h2 className="font-heading text-5xl font-bold leading-tight text-foreground">
                Junte-se a{" "}
                <span className="text-[#02e55c]">Revolução Financeira</span>
              </h2>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
                Crie sua conta de alta performance em segundos e
                acesse investimentos que combinam precisão institucional com a
                agilidade da nova economia.
              </p>
            </div>

            {/* Trust badges */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-border bg-muted-foreground/40" />
                <div className="h-9 w-9 rounded-full border-2 border-border bg-muted-foreground/50" />
                <div className="h-9 w-9 rounded-full border-2 border-border bg-muted-foreground/60" />
              </div>
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">+2,400</span>{" "}
                investidores já confiam na Netzer
              </span>
            </div>
          </div>

          {/* Right side - Sign Up Form */}
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:border-l lg:border-border lg:px-14">
            {/* Mobile logo (hidden on desktop) */}
            <div className="mb-10 text-center lg:hidden">
              <h1 className="font-heading text-3xl font-bold text-[#02e55c]">
                Netzer
              </h1>
            </div>

            {/* Title */}
            <div className="mb-10">
              <h2 className="font-heading text-3xl font-bold text-foreground">
                Criar sua conta
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Preencha os dados abaixo para começar a investir.
              </p>
            </div>

            {/* Form */}
            <SignupForm />

            {/* Footer */}
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Já possui uma conta?{" "}
              <Link
                href="/login"
                className="font-medium text-[#02e55c] transition-colors hover:text-[#6bff84]"
              >
                Fazer Login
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
