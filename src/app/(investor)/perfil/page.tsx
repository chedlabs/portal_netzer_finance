"use client";

import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  CreditCard,
  Building,
  Shield,
  Lock,
  Save,
  CheckCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatCpfCnpj } from "@/lib/utils";

interface ProfileData {
  profile: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatarUrl: string | null;
    role: string;
  };
  investor: {
    id: string;
    cpfCnpj: string;
    investorProfile: string;
    kycStatus: string;
    bankName: string;
    bankAgency: string;
    bankAccount: string;
  };
}

const profileLabels: Record<string, string> = {
  CONSERVATIVE: "Conservador",
  MODERATE: "Moderado",
  AGGRESSIVE: "Agressivo",
};

export default function PerfilPage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/investor");
        if (res.ok) {
          const json = await res.json();
          setData(json);
          setFormData({
            name: json.profile.name ?? "",
            phone: json.profile.phone ?? "",
          });
        }
      } catch (err) {
        console.error("Erro ao carregar perfil:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  function handleSave() {
    // Placeholder save - would call API
    setSaved(true);
    setEditing(false);
    if (data) {
      setData({
        ...data,
        profile: {
          ...data.profile,
          name: formData.name,
          phone: formData.phone,
        },
      });
    }
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 rounded-lg bg-muted animate-pulse" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Erro ao carregar perfil. Tente novamente mais tarde.
      </div>
    );
  }

  const initials = data.profile.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Perfil
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie seus dados pessoais e configurações.
        </p>
      </div>

      {/* Success notification */}
      {saved && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
          <CheckCircle className="h-4 w-4" />
          Perfil atualizado com sucesso.
        </div>
      )}

      {/* Avatar & Name */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center text-xl font-heading font-bold text-foreground">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-heading font-semibold text-foreground">
              {data.profile.name}
            </h2>
            <p className="text-sm text-muted-foreground">{data.profile.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center rounded-full bg-[#02e55c]/10 border border-[#02e55c]/20 px-2.5 py-0.5 text-xs font-medium text-[#02e55c]">
                {profileLabels[data.investor.investorProfile] ??
                  data.investor.investorProfile}
              </span>
              <StatusBadge status={data.investor.kycStatus} />
            </div>
          </div>
        </div>
      </div>

      {/* Personal Data */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider">
            Dados Pessoais
          </h3>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs text-[#02e55c] hover:text-[#02e55c]/80 transition-colors font-medium"
            >
              Editar
            </button>
          )}
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div className="flex items-start gap-3">
            <User className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1">
              <label className="text-xs text-muted-foreground block mb-1">Nome</label>
              {editing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[#02e55c]/50"
                />
              ) : (
                <p className="text-sm text-foreground">{data.profile.name}</p>
              )}
            </div>
          </div>

          {/* Email */}
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1">
              <label className="text-xs text-muted-foreground block mb-1">Email</label>
              <p className="text-sm text-foreground">{data.profile.email}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                O email não pode ser alterado.
              </p>
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1">
              <label className="text-xs text-muted-foreground block mb-1">
                Telefone
              </label>
              {editing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="(00) 00000-0000"
                  className="w-full h-10 px-3 rounded-xl bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[#02e55c]/50"
                />
              ) : (
                <p className="text-sm text-foreground">
                  {data.profile.phone ?? "Não informado"}
                </p>
              )}
            </div>
          </div>

          {/* CPF/CNPJ */}
          <div className="flex items-start gap-3">
            <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1">
              <label className="text-xs text-muted-foreground block mb-1">
                CPF / CNPJ
              </label>
              <p className="text-sm text-foreground">
                {formatCpfCnpj(data.investor.cpfCnpj)}
              </p>
            </div>
          </div>

          {/* Save button */}
          {editing && (
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                className="h-10 px-5 rounded-xl bg-[#02e55c] text-black text-sm font-medium hover:bg-[#02e55c]/90 transition-colors flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Salvar
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setFormData({
                    name: data.profile.name ?? "",
                    phone: data.profile.phone ?? "",
                  });
                }}
                className="h-10 px-5 rounded-xl bg-muted border border-border text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bank Data */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
        <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-5">
          Dados Bancários
        </h3>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Building className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1">
              <label className="text-xs text-muted-foreground block mb-1">Banco</label>
              <p className="text-sm text-foreground">
                {data.investor.bankName}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">
                Agência
              </label>
              <p className="text-sm text-foreground">
                {data.investor.bankAgency}
              </p>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Conta</label>
              <p className="text-sm text-foreground">
                {data.investor.bankAccount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="bg-card backdrop-blur rounded-2xl border border-border p-6">
        <h3 className="text-sm text-muted-foreground font-heading uppercase tracking-wider mb-5">
          Segurança
        </h3>
        <div className="space-y-4">
          {/* KYC Status */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/20">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Verificação KYC
                </p>
                <p className="text-xs text-muted-foreground">
                  Status da verificação de identidade
                </p>
              </div>
            </div>
            <StatusBadge status={data.investor.kycStatus} />
          </div>

          {/* 2FA Toggle - placeholder */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/20">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Autenticação em Duas Etapas
                </p>
                <p className="text-xs text-muted-foreground">
                  Adicione uma camada extra de segurança
                </p>
              </div>
            </div>
            {/* Simple toggle placeholder */}
            <button
              type="button"
              className="relative h-6 w-11 rounded-full bg-muted-foreground/40 transition-colors"
              title="Funcionalidade em breve"
            >
              <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-muted-foreground transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
