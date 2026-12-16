"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowCounterClockwise,
  ArrowClockwise,
  CheckCircle,
  Export,
  Globe,
  Printer,
  FilePdf,
  FileDoc,
  Cpu,
} from "@phosphor-icons/react";
import type { LlmPreference, ResumeProject } from "@/types/folio";
import { formatRelativeDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface EditorToolbarProps {
  project: ResumeProject;
  relatedVersions: ResumeProject[];
  canUndo: boolean;
  canRedo: boolean;
  llmPreference: LlmPreference;
  autosaveStatus: "idle" | "saving" | "saved";
  lastSavedAt: string | null;
  onRename: (title: string) => void;
  onSelectProject: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onChangeLlm: (pref: LlmPreference) => void;
  onPrint: () => void;
}

export function EditorToolbar({
  project,
  relatedVersions,
  canUndo,
  canRedo,
  llmPreference,
  autosaveStatus,
  lastSavedAt,
  onRename,
  onSelectProject,
  onUndo,
  onRedo,
  onChangeLlm,
  onPrint,
}: EditorToolbarProps) {
  const [titleDraft, setTitleDraft] = React.useState(project.title);
  const [exportOpen, setExportOpen] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    setTitleDraft(project.title);
  }, [project.title]);

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-4">
        {/* Левая часть: возврат и имя проекта */}
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            title="На дашборд"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Дашборд</span>
          </Link>

          <input
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={() => {
              if (titleDraft.trim() && titleDraft.trim() !== project.title) {
                onRename(titleDraft.trim());
              } else {
                setTitleDraft(project.title);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
            aria-label="Название проекта"
            className="h-9 min-w-[130px] max-w-[260px] truncate rounded-lg border border-transparent bg-transparent px-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-canvas)] focus:outline-none"
          />

          <span className="hidden items-center gap-1.5 font-mono text-[11px] text-[var(--accent-success)] lg:inline-flex">
            {autosaveStatus === "saving" ? (
              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent-warm)]" />
            ) : (
              <CheckCircle size={13} weight="fill" />
            )}
            <span>
              {autosaveStatus === "saving"
                ? "Сохраняется…"
                : `Сохранено${lastSavedAt ? ` · ${formatRelativeDate(lastSavedAt)}` : ""}`}
            </span>
          </span>

          {relatedVersions.length > 1 && (
            <select
              value={project.id}
              onChange={(e) => onSelectProject(e.target.value)}
              aria-label="Переключить версию резюме"
              className="hidden h-8 max-w-[190px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-medium text-[var(--text-primary)] xl:block cursor-pointer"
            >
              {relatedVersions.map((ver) => (
                <option key={ver.id} value={ver.id}>
                  {ver.kind === "base"
                    ? "Базовая версия"
                    : `Под ${ver.vacancyMeta?.company ?? ver.title}`}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Центр: Undo/Redo и переключатель LLM */}
        <div className="hidden items-center gap-2 md:flex">
          <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={!canUndo}
              onClick={onUndo}
              title="Отменить (Ctrl+Z)"
              aria-label="Отменить"
            >
              <ArrowCounterClockwise size={15} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={!canRedo}
              onClick={onRedo}
              title="Повторить (Ctrl+Y)"
              aria-label="Повторить"
            >
              <ArrowClockwise size={15} />
            </Button>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 h-9">
            <Cpu size={14} className="text-[var(--accent-primary)]" />
            <span className="text-[11px] text-[var(--text-muted)]">LLM:</span>
            <select
              value={llmPreference}
              onChange={(e) => onChangeLlm(e.target.value as LlmPreference)}
              aria-label="Выбор LLM провайдера"
              className="bg-transparent font-mono text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              <option value="auto">Авто (Hydrogen + Groq)</option>
              <option value="gemini">Gemini Hydrogen</option>
              <option value="groq">Groq (gpt-oss-120b)</option>
            </select>
          </div>
        </div>

        {/* Правая часть: Портфолио, Экспорт, Тема */}
        <div className="relative flex items-center gap-2">
          {notice && (
            <div className="hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs text-[var(--text-primary)] xl:block">
              {notice}
            </div>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              showTempNotice("Конструктор мини-сайта портфолио подключается на Шаге 8.")
            }
          >
            <Globe size={15} />
            <span className="hidden sm:inline">Портфолио</span>
          </Button>

          <div className="relative">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setExportOpen((prev) => !prev)}
            >
              <Export size={15} />
              <span>Экспорт</span>
            </Button>

            {exportOpen && (
              <div
                onMouseLeave={() => setExportOpen(false)}
                className="absolute right-0 mt-1.5 w-60 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-lg z-40"
              >
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    onPrint();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <Printer size={15} />
                  <span>Печать A4 (браузер)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    showTempNotice("Векторный PDF-экспорт (pdfkit) подключается на Шаге 9.");
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 font-medium text-[var(--text-primary)]">
                    <FilePdf size={15} className="text-red-600" />
                    <span>Векторный PDF</span>
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">Шаг 9</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    showTempNotice("Редактируемый DOCX-экспорт подключается на Шаге 9.");
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 font-medium text-[var(--text-primary)]">
                    <FileDoc size={15} className="text-blue-600" />
                    <span>Редактируемый DOCX</span>
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">Шаг 9</span>
                </button>
              </div>
            )}
          </div>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
