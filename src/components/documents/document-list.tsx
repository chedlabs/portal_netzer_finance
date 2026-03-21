"use client";

import { useState } from "react";
import {
  FileText,
  Image,
  File as FileIcon,
  Download,
  Trash2,
  Shield,
  BarChart3,
  Building2,
  FolderKanban,
  Receipt,
} from "lucide-react";
import { getFileUrl } from "@/lib/storage";
import { formatDate, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/financial/status-badge";

export interface DocumentItem {
  id: string;
  title: string;
  category: string;
  storagePath: string;
  version: number;
  createdAt: string;
  size?: number;
  [key: string]: unknown;
}

interface DocumentListProps {
  documents: DocumentItem[];
  bucket: string;
  onDelete: (id: string) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  KYC: <Shield className="h-5 w-5 text-blue-400" />,
  REPORT: <BarChart3 className="h-5 w-5 text-emerald-400" />,
  INSTITUTIONAL: <Building2 className="h-5 w-5 text-purple-400" />,
  PROJECT: <FolderKanban className="h-5 w-5 text-amber-400" />,
  STATEMENT: <Receipt className="h-5 w-5 text-cyan-400" />,
};

function getFileIcon(path: string) {
  const ext = path.split(".").pop()?.toLowerCase();
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext ?? "")) {
    return <Image className="h-5 w-5 text-zinc-400" />;
  }
  if (ext === "pdf") {
    return <FileText className="h-5 w-5 text-red-400" />;
  }
  return <FileIcon className="h-5 w-5 text-zinc-400" />;
}

function formatFileSize(bytes?: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentList({ documents, bucket, onDelete }: DocumentListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function handleDownload(doc: DocumentItem) {
    try {
      const url = await getFileUrl(bucket, doc.storagePath);
      if (url) {
        window.open(url, "_blank");
      }
    } catch (err) {
      console.error("Erro ao gerar link de download:", err);
    }
  }

  async function handleDelete(doc: DocumentItem) {
    if (confirmId !== doc.id) {
      setConfirmId(doc.id);
      return;
    }
    setDeletingId(doc.id);
    try {
      onDelete(doc.id);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800/30 bg-zinc-900/40 px-6 py-12">
        <FileIcon className="mb-3 h-10 w-10 text-zinc-700" />
        <p className="text-sm text-zinc-500">Nenhum documento encontrado.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center gap-4 rounded-xl border border-zinc-800/30 bg-zinc-900/40 px-4 py-3 transition-colors hover:bg-zinc-800/30"
        >
          {/* Icon */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800/60">
            {categoryIcons[doc.category] ?? getFileIcon(doc.storagePath)}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-200">{doc.title}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <StatusBadge status={doc.category} />
              <span>v{doc.version}</span>
              <span>{formatDate(doc.createdAt)}</span>
              <span>{formatFileSize(doc.size)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => handleDownload(doc)}
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
              title="Download"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDelete(doc)}
              disabled={deletingId === doc.id}
              className={cn(
                "rounded-lg p-2 transition-colors",
                confirmId === doc.id
                  ? "bg-red-500/15 text-red-400 hover:bg-red-500/25"
                  : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
              )}
              title={confirmId === doc.id ? "Confirmar exclusão" : "Excluir"}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
