"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, CheckCircle, XCircle, Loader2, File as FileIcon } from "lucide-react";
import { uploadFile } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  bucket: string;
  pathPrefix: string;
  onUploadComplete: (path: string, fileName: string) => void;
  accept?: string;
  maxSize?: number; // in bytes
}

type UploadState = "idle" | "uploading" | "success" | "error";

export function FileUpload({
  bucket,
  pathPrefix,
  onUploadComplete,
  accept = ".pdf,.png,.jpg,.jpeg,.webp",
  maxSize = 10 * 1024 * 1024, // 10MB
}: FileUploadProps) {
  const [state, setState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [fileName, setFileName] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const allowedExtensions = accept.split(",").map((e) => e.trim().toLowerCase());

  function validateFile(file: File): string | null {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return `Tipo de arquivo não permitido. Aceitos: ${accept}`;
    }
    if (file.size > maxSize) {
      return `Arquivo muito grande. Máximo: ${(maxSize / (1024 * 1024)).toFixed(0)}MB`;
    }
    return null;
  }

  const handleFile = useCallback(
    async (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setErrorMsg(validationError);
        setState("error");
        return;
      }

      setState("uploading");
      setFileName(file.name);
      setProgress(0);
      setErrorMsg("");

      // Simulate progress since Supabase SDK doesn't expose upload progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      try {
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${pathPrefix}/${timestamp}_${safeName}`;
        const resultPath = await uploadFile(bucket, storagePath, file);

        clearInterval(progressInterval);
        setProgress(100);
        setState("success");
        onUploadComplete(resultPath, file.name);
      } catch (err) {
        clearInterval(progressInterval);
        setState("error");
        setErrorMsg(err instanceof Error ? err.message : "Erro ao enviar arquivo");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bucket, pathPrefix, onUploadComplete, maxSize]
  );

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function reset() {
    setState("idle");
    setProgress(0);
    setErrorMsg("");
    setFileName("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="w-full">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => state === "idle" && inputRef.current?.click()}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition-colors",
          isDragOver
            ? "border-emerald-500 bg-emerald-500/5"
            : state === "error"
            ? "border-red-500/40 bg-red-500/5"
            : state === "success"
            ? "border-emerald-500/40 bg-emerald-500/5"
            : "cursor-pointer border-border bg-card hover:border-border hover:bg-card"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
        />

        {state === "idle" && (
          <>
            <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-foreground">
              Arraste um arquivo ou{" "}
              <span className="font-medium text-emerald-400">clique para selecionar</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {accept.replace(/\./g, "").toUpperCase()} — Máx{" "}
              {(maxSize / (1024 * 1024)).toFixed(0)}MB
            </p>
          </>
        )}

        {state === "uploading" && (
          <>
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-emerald-400" />
            <p className="text-sm text-foreground">Enviando {fileName}...</p>
            <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{progress}%</p>
          </>
        )}

        {state === "success" && (
          <>
            <CheckCircle className="mb-3 h-8 w-8 text-emerald-400" />
            <div className="flex items-center gap-2">
              <FileIcon className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-foreground">{fileName}</p>
            </div>
            <p className="mt-1 text-xs text-emerald-400">Upload concluído</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                reset();
              }}
              className="mt-3 text-xs text-muted-foreground underline hover:text-foreground"
            >
              Enviar outro arquivo
            </button>
          </>
        )}

        {state === "error" && (
          <>
            <XCircle className="mb-3 h-8 w-8 text-red-400" />
            <p className="text-sm text-red-400">{errorMsg}</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                reset();
              }}
              className="mt-3 text-xs text-muted-foreground underline hover:text-foreground"
            >
              Tentar novamente
            </button>
          </>
        )}
      </div>
    </div>
  );
}
