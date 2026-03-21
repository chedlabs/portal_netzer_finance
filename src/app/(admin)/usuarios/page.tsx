"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Ban,
  CheckCircle,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  DataTable,
  type Column,
  type PaginationInfo,
} from "@/components/shared/data-table";
import { StatusBadge } from "@/components/financial/status-badge";
import { formatDate } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  phone: string | null;
  createdAt: string;
  investor?: { id: string; cpfCnpj: string; kycStatus: string } | null;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const ROLE_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Admin Master", value: "ADMIN_MASTER" },
  { label: "Diretor", value: "DIRECTOR" },
  { label: "Operações", value: "OPERATIONS" },
  { label: "Investidor", value: "INVESTOR" },
];

const STATUS_OPTIONS = [
  { label: "Todos", value: "" },
  { label: "Ativo", value: "ACTIVE" },
  { label: "Inativo", value: "INACTIVE" },
  { label: "Suspenso", value: "SUSPENDED" },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN_MASTER: "Admin Master",
  DIRECTOR: "Diretor",
  OPERATIONS: "Operações",
  INVESTOR: "Investidor",
};

const ROLE_BADGE_STYLES: Record<string, string> = {
  ADMIN_MASTER:
    "bg-purple-500/15 text-purple-400 border border-purple-500/20",
  DIRECTOR: "bg-blue-500/15 text-blue-400 border border-blue-500/20",
  OPERATIONS: "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20",
  INVESTOR: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function RoleBadge({ role }: { role: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        ROLE_BADGE_STYLES[role] ?? "bg-muted text-muted-foreground border border-border"
      }`}
    >
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function UsuariosPage() {
  const [data, setData] = useState<UserRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "OPERATIONS" as string,
    phone: "",
    cpfCnpj: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Delete confirm
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ---------------------------------------------------------------------------
  // Fetch
  // ---------------------------------------------------------------------------
  const fetchData = useCallback(
    async (page: number) => {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (roleFilter) params.set("role", roleFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (search) params.set("search", search);

      try {
        const res = await fetch(`/api/users?${params}`);
        const json = await res.json();
        setData(json.data ?? []);
        setPagination(
          json.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 }
        );
      } catch {
        console.error("Erro ao carregar usuários");
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [roleFilter, statusFilter, search]
  );

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  // ---------------------------------------------------------------------------
  // Form handlers
  // ---------------------------------------------------------------------------
  function openCreateForm() {
    setEditingUser(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "OPERATIONS",
      phone: "",
      cpfCnpj: "",
    });
    setFormError("");
    setFormSuccess("");
    setShowForm(true);
  }

  function openEditForm(user: UserRow) {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      phone: user.phone ?? "",
      cpfCnpj: user.investor?.cpfCnpj ?? "",
    });
    setFormError("");
    setFormSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingUser(null);
    setFormError("");
    setFormSuccess("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");
    setFormSuccess("");

    try {
      if (editingUser) {
        // PUT update
        const payload: Record<string, string> = {};
        if (formData.name !== editingUser.name) payload.name = formData.name;
        if (formData.role !== editingUser.role) payload.role = formData.role;
        if (formData.phone !== (editingUser.phone ?? ""))
          payload.phone = formData.phone;
        if (formData.password) payload.password = formData.password;
        if (formData.cpfCnpj) payload.cpfCnpj = formData.cpfCnpj;

        const res = await fetch(`/api/users/${editingUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        if (!res.ok) {
          setFormError(json.error ?? "Erro ao atualizar usuário");
          return;
        }

        setFormSuccess("Usuário atualizado com sucesso!");
        fetchData(pagination.page);
        setTimeout(closeForm, 1500);
      } else {
        // POST create
        const payload: Record<string, string> = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        };
        if (formData.phone) payload.phone = formData.phone;
        if (formData.cpfCnpj) payload.cpfCnpj = formData.cpfCnpj;

        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        if (!res.ok) {
          setFormError(json.error ?? "Erro ao criar usuário");
          return;
        }

        setFormSuccess("Usuário criado com sucesso!");
        fetchData(1);
        setTimeout(closeForm, 1500);
      }
    } catch {
      setFormError("Erro inesperado. Tente novamente.");
    } finally {
      setFormLoading(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Status toggle
  // ---------------------------------------------------------------------------
  async function toggleStatus(user: UserRow) {
    const newStatus = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchData(pagination.page);
      }
    } catch {
      console.error("Erro ao alterar status");
    }
  }

  // ---------------------------------------------------------------------------
  // Delete
  // ---------------------------------------------------------------------------
  async function handleDelete(id: string) {
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteConfirm(null);
        fetchData(pagination.page);
      }
    } catch {
      console.error("Erro ao excluir usuário");
    } finally {
      setDeleteLoading(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Table columns
  // ---------------------------------------------------------------------------
  const columns: Column<UserRow>[] = [
    {
      key: "name",
      header: "Nome",
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
            {getInitials(user.name)}
          </div>
          <div>
            <p className="text-foreground">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Cargo",
      render: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: "status",
      header: "Status",
      render: (user) => <StatusBadge status={user.status} />,
    },
    {
      key: "createdAt",
      header: "Criado em",
      sortable: true,
      render: (user) => (
        <span className="text-xs text-muted-foreground">
          {formatDate(user.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Ações",
      render: (user) => (
        <div
          className="flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => openEditForm(user)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Editar"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleStatus(user)}
            className={`rounded-lg p-1.5 transition-colors hover:bg-muted ${
              user.status === "ACTIVE"
                ? "text-yellow-500 hover:text-yellow-400"
                : "text-emerald-500 hover:text-emerald-400"
            }`}
            title={user.status === "ACTIVE" ? "Suspender" : "Ativar"}
          >
            {user.status === "ACTIVE" ? (
              <Ban className="h-4 w-4" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setDeleteConfirm(user.id)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-red-400"
            title="Excluir"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Gestão de Usuários
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Crie, edite e gerencie os usuários do portal.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
        >
          <Plus className="h-4 w-4" />
          Novo Usuário
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="rounded-2xl border border-border bg-card p-6 backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              {editingUser ? "Editar Usuário" : "Novo Usuário"}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {formError}
            </div>
          )}
          {formSuccess && (
            <div className="mb-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {/* Nome */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">
                Nome Completo *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                placeholder="Nome completo"
              />
            </div>

            {/* E-mail */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">
                E-mail *
              </label>
              <input
                type="email"
                required={!editingUser}
                disabled={!!editingUser}
                value={formData.email}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, email: e.target.value }))
                }
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 disabled:opacity-50"
                placeholder="email@exemplo.com"
              />
            </div>

            {/* Senha */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">
                {editingUser ? "Nova Senha (opcional)" : "Senha *"}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required={!editingUser}
                  minLength={6}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, password: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  placeholder={editingUser ? "Deixe vazio para manter" : "Mín. 6 caracteres"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Cargo */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">
                Cargo *
              </label>
              <select
                required
                value={formData.role}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, role: e.target.value }))
                }
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option value="ADMIN_MASTER">Admin Master</option>
                <option value="DIRECTOR">Diretor</option>
                <option value="OPERATIONS">Operações</option>
                <option value="INVESTOR">Investidor</option>
              </select>
            </div>

            {/* Telefone */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">
                Telefone
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, phone: e.target.value }))
                }
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                placeholder="(11) 99999-9999"
              />
            </div>

            {/* CPF/CNPJ — only for INVESTOR */}
            {formData.role === "INVESTOR" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground">
                  CPF/CNPJ *
                </label>
                <input
                  type="text"
                  required
                  value={formData.cpfCnpj}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, cpfCnpj: e.target.value }))
                  }
                  className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  placeholder="000.000.000-00"
                />
              </div>
            )}

            {/* Submit */}
            <div className="flex items-end gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={formLoading}
                className="flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
              >
                {formLoading
                  ? "Salvando..."
                  : editingUser
                    ? "Salvar Alterações"
                    : "Criar Usuário"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-full border border-border px-6 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar usuário..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-border bg-card py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          pagination={pagination}
          onPageChange={(page) => fetchData(page)}
          emptyMessage="Nenhum usuário encontrado."
          onSort={(key, dir) => {
            const sorted = [...data].sort((a, b) => {
              const aVal = a[key] as string;
              const bVal = b[key] as string;
              if (typeof aVal === "string" && typeof bVal === "string") {
                return dir === "asc"
                  ? aVal.localeCompare(bVal)
                  : bVal.localeCompare(aVal);
              }
              return 0;
            });
            setData(sorted);
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Confirmar Exclusão
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem certeza que deseja excluir este usuário? Esta ação não pode
              ser desfeita. Todos os dados associados serão removidos.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                disabled={deleteLoading}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleteLoading}
                className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                {deleteLoading ? "Excluindo..." : "Excluir Usuário"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
