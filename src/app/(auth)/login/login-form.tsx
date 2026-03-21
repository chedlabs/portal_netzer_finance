"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Fingerprint,
  QrCode,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError("Credenciais inválidas. Verifique seu e-mail e senha.");
      } else {
        router.push("/");
      }
    } catch {
      setError("Erro ao conectar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Email field */}
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
        >
          E-mail Corporativo
        </label>
        <div className="group relative">
          <Mail className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@empresa.com"
            className="w-full border-0 border-b-2 border-border bg-transparent py-3 pl-7 pr-3 text-sm text-foreground placeholder-muted-foreground outline-none transition-colors focus:border-[#02e55c]"
          />
        </div>
      </div>

      {/* Password field */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="password"
            className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            Senha de Acesso
          </label>
          <button
            type="button"
            className="text-xs text-muted-foreground transition-colors hover:text-[#02e55c]"
          >
            Esqueceu?
          </button>
        </div>
        <div className="group relative">
          <Lock className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-[#02e55c]" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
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

      {/* CTA Button */}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#02e55c] py-3.5 text-sm font-bold uppercase tracking-wider text-[#006022] transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-[#02e55c]/20 active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? "ENTRANDO..." : "LOGIN"}
        {!loading && <ArrowRight className="h-4 w-4" />}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-muted" />
        <span className="text-xs text-muted-foreground">Ou acesse com</span>
        <div className="h-px flex-1 bg-muted" />
      </div>

      {/* Alt auth buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm text-foreground transition-all hover:border-border hover:text-foreground"
        >
          <Fingerprint className="h-4 w-4 text-[#02e55c]" />
          Biometria
        </button>
        <button
          type="button"
          className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm text-foreground transition-all hover:border-border hover:text-foreground"
        >
          <QrCode className="h-4 w-4 text-[#02e55c]" />
          QR Code
        </button>
      </div>
    </form>
  );
}
