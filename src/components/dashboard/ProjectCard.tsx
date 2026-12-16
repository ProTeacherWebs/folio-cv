"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Globe,
  PencilSimple,
  Target,
  Trash,
  ArrowUpRight,
  Check,
  X,
} from "@phosphor-icons/react";
import type { ResumeProject } from "@/types/folio";
import { RESUME_TEMPLATES } from "@/lib/resume/defaults";
import { formatRelativeDate } from "@/lib/utils";
import { A4SheetRenderer } from "@/components/resume-templates/A4SheetRenderer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ProjectCardProps {
  project: ResumeProject;
  tailoredCount?: number;
  onRename: (id: string, title: string) => void;
  onDuplicate: (id: string) => void;
  onCreateTailored: (project: ResumeProject) => void;
  onDelete: (id: string) => void;
}

export function ProjectCard({
  project,
  tailoredCount = 0,
  onRename,
  onDuplicate,
  onCreateTailored,
  onDelete,
}: ProjectCardProps) {
  const [isRenaming, setIsRenaming] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState(project.title);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const templateMeta = RESUME_TEMPLATES.find((t) => t.id === project.theme.templateId);
  const matchPercent = project.vacancyMeta?.lastAnalysis?.matchPercent;

  const commitRename = () => {
    if (draftTitle.trim()) {
      onRename(project.id, draftTitle.trim());
    } else {
      setDraftTitle(project.title);
    }
    setIsRenaming(false);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]">
      {/* Живое мини-превью листа A4 в строгой пропорции 210:297 */}
      <Link
        href={`/editor/${project.id}`}
        className="relative block aspect-[210/145] overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-desk)] p-3"
      >
        <div className="mx-auto w-[238px] origin-top overflow-hidden rounded-t-sm shadow-sm">
          <div className="pointer-events-none origin-top-left scale-[0.3] w-[794px]">
            <A4SheetRenderer document={project.document} theme={project.theme} />
          </div>
        </div>
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          <Badge tone="neutral" className="bg-[var(--bg-surface)]/95">
            {templateMeta?.name ?? project.theme.templateId}
          </Badge>
        </div>
      </Link>

      {/* Метаданные и действия */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2">
          {isRenaming ? (
            <div className="flex items-center gap-1.5">
              <input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitRename();
                  if (e.key === "Escape") {
                    setDraftTitle(project.title);
                    setIsRenaming(false);
                  }
                }}
                autoFocus
                className="h-8 flex-1 rounded-md border border-[var(--accent-primary)] bg-[var(--bg-canvas)] px-2 text-sm font-semibold text-[var(--text-primary)] outline-none"
              />
              <Button size="icon" variant="primary" className="h-8 w-8" onClick={commitRename} aria-label="Сохранить название">
                <Check size={14} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => {
                  setDraftTitle(project.title);
                  setIsRenaming(false);
                }}
                aria-label="Отменить переименование"
              >
                <X size={14} />
              </Button>
            </div>
          ) : (
            <Link href={`/editor/${project.id}`} className="block">
              <h3 className="line-clamp-1 text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                {project.title}
              </h3>
              <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                {project.document.personal.targetRole || "Должность не указана"}
              </p>
            </Link>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {project.kind === "tailored" && project.vacancyMeta && (
              <Badge tone="warm">
                <Target size={12} />
                <span>
                  {project.vacancyMeta.company}
                  {typeof matchPercent === "number" ? ` · ${matchPercent}%` : ""}
                </span>
              </Badge>
            )}
            {project.kind === "base" && tailoredCount > 0 && (
              <Badge tone="accent">
                <Target size={12} />
                <span>Версий: {tailoredCount}</span>
              </Badge>
            )}
            {project.publishedSlug && (
              <Badge tone="success">
                <Globe size={12} />
                <span>/p/{project.publishedSlug}</span>
              </Badge>
            )}
            <span className="ml-auto font-mono text-[11px] text-[var(--text-muted)]">
              {formatRelativeDate(project.updatedAt)}
            </span>
          </div>
        </div>

        {confirmDelete ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-2.5 py-1.5 text-xs">
            <span className="font-medium text-red-600 dark:text-red-400">Удалить проект?</span>
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="danger" onClick={() => onDelete(project.id)}>
                Удалить
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                Отмена
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-1 border-t border-[var(--border-subtle)] pt-3">
            <Link
              href={`/editor/${project.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
            >
              <span>Открыть</span>
              <ArrowUpRight size={13} />
            </Link>
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                title="Создать версию под вакансию"
                aria-label="Создать версию под вакансию"
                onClick={() => onCreateTailored(project)}
              >
                <Target size={15} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                title="Переименовать"
                aria-label="Переименовать проект"
                onClick={() => {
                  setDraftTitle(project.title);
                  setIsRenaming(true);
                }}
              >
                <PencilSimple size={15} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                title="Дублировать"
                aria-label="Дублировать проект"
                onClick={() => onDuplicate(project.id)}
              >
                <Copy size={15} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 hover:text-red-600"
                title="Удалить"
                aria-label="Удалить проект"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash size={15} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
