"use client";

import * as React from "react";
import { FileArrowUp, FileDoc, FilePdf, CheckCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ImportDropzoneProps {
  onCreateFromDraft: (title: string) => void;
}

export function ImportDropzone({ onCreateFromDraft }: ImportDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<{
    name: string;
    sizeKb: number;
  } | null>(null);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setSelectedFile({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
    });
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={cn(
        "rounded-xl border border-dashed p-4 transition-colors",
        isDragging
          ? "border-[var(--accent-primary)] bg-blue-500/5"
          : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-primary)]">
            <FileArrowUp size={20} weight="duotone" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Импорт существующего резюме (PDF / DOCX)
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                <FilePdf size={13} /> PDF · <FileDoc size={13} /> DOCX
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Перетащите файл сюда или выберите с диска. AI-извлечение полей и разбор документа подключатся на Шаге 5.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            Выбрать файл
          </Button>
        </div>
      </div>

      {selectedFile && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <CheckCircle size={15} weight="fill" className="text-[var(--accent-success)]" />
            <span className="font-medium">{selectedFile.name}</span>
            <span className="font-mono text-[var(--text-muted)]">
              ({selectedFile.sizeKb} КБ)
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              onCreateFromDraft(
                selectedFile.name.replace(/\.(pdf|docx)$/i, "") || "Импортированное резюме"
              )
            }
          >
            Создать черновик и открыть редактор
          </Button>
        </div>
      )}
    </div>
  );
}
