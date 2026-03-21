"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  IdCard,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function formatCpfCnpj(value: string) {
    const digits = value.replace(/\D/g, "");

    if (digits.length <= 11) {
      // CPF: 000.000.000-00
      return digits
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }
    // CNPJ: 00.000.000/0000-00
    return digits
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1/$2")
      .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
  }

  function handleCpfCnpjChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 14);
    setCpfCnpj(formatCpfCnpj(raw));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (!acceptedTerms) {
      setError("Você precisa aceitar os Termos de Uso e Política de Privacidade.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            cpf_cnpj: cpfCnpj.replace(/\D/g, ""),
          },
        },
      });

      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Erro ao criar conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#02e55c]/10">
          <Mail className="h-8 w-8 text-[#02e55c]" />
        </div>
        <div>
          <h3 className="font-heading text-xl font-bold text-foreground">
            Verifique seu e-mail
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Enviamos um link de confirmação para{" "}
            <span className="font-medium text-foreground">{email}</span>. Clique no
            link para ativar sua conta.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#02e55c] transition-colors hover:text-[#6bff84]"
        >
          Ir para o Login
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Nome Completo */}
      <div className="space-y-2">
        <label
          htmlFor="name"
          className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          Nome Completo
        </label>
        <div className="group relative">
          <User className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome completo"
            className="w-full border-0 border-b-2 border-border bg-transparent py-3 pl-7 pr-3 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-[#02e55c]"
          />
        </div>
      </div>

      {/* E-mail */}
      <div className="space-y-2">
        <label
          htmlFor="signup-email"
          className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          E-mail
        </label>
        <div className="group relative">
          <Mail className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="signup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="w-full border-0 border-b-2 border-border bg-transparent py-3 pl-7 pr-3 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-[#02e55c]"
          />
        </div>
      </div>

      {/* CPF ou CNPJ */}
      <div className="space-y-2">
        <label
          htmlFor="cpf-cnpj"
          className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          CPF ou CNPJ
        </label>
        <div className="group relative">
          <IdCard className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="cpf-cnpj"
            type="text"
            required
            value={cpfCnpj}
            onChange={handleCpfCnpjChange}
            placeholder="000.000.000-00"
            className="w-full border-0 border-b-2 border-border bg-transparent py-3 pl-7 pr-3 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-[#02e55c]"
          />
        </div>
      </div>

      {/* Senha */}
      <div className="space-y-2">
        <label
          htmlFor="signup-password"
          className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          Senha
        </label>
        <div className="group relative">
          <Lock className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="signup-password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 caracteres"
            className="w-full border-0 border-b-2 border-border bg-transparent py-3 pl-7 pr-10 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-[#02e55c]"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Confirmar Senha */}
      <div className="space-y-2">
        <label
          htmlFor="confirm-password"
          className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          Confirmar Senha
        </label>
        <div className="group relative">
          <Lock className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a senha"
            className="w-full border-0 border-b-2 border-border bg-transparent py-3 pl-7 pr-10 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-[#02e55c]"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showConfirmPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Terms checkbox */}
      <div className="flex items-start gap-3">
        <input
          id="terms"
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 cursor-pointer rounded border-border bg-transparent accent-[#02e55c]"
        />
        <label htmlFor="terms" className="cursor-pointer text-xs leading-relaxed text-muted-foreground">
          Li e aceito os{" "}
          <Link
            href="/termos"
            className="font-medium text-[#02e55c] transition-colors hover:text-[#6bff84]"
          >
            Termos de Uso
          </Link>{" "}
          e{" "}
          <Link
            href="/privacidade"
            className="font-medium text-[#02e55c] transition-colors hover:text-[#6bff84]"
          >
            Política de Privacidade
          </Link>
        </label>
      </div>

      {/* CTA Button */}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#02e55c] py-3.5 text-sm font-bold uppercase tracking-wider text-[#006022] transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-[#02e55c]/20 active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? "CRIANDO CONTA..." : "CRIAR MINHA CONTA"}
        {!loading && <ArrowRight className="h-4 w-4" />}
      </button>
    </form>
  );
}
