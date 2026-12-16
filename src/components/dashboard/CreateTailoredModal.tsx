"use client";

import * as React from "react";
import { Target, X } from "@phosphor-icons/react";
import type { ResumeProject } from "@/types/folio";
import type { CreateTailoredParams } from "@/store/editor-store";
import { Button } from "@/components/ui/Button";

interface CreateTailoredModalProps {
  sourceProject: ResumeProject | null;
  onClose: () => void;
  onSubmit: (params: CreateTailoredParams) => Promise<void>;
}

export function CreateTailoredModal({
  sourceProject,
  onClose,
  onSubmit,
}: CreateTailoredModalProps) {
  const [company, setCompany] = React.useState("");
  const [position, setPosition] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [titleTouched, setTitleTouched] = React.useState(false);
  const [vacancyText, setVacancyText] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!sourceProject) return;
    setCompany("");
    setPosition(sourceProject.document.personal.targetRole || "");
    setTitle("");
    setTitleTouched(false);
    setVacancyText("");
  }, [sourceProject]);

  React.useEffect(() => {
    if (!sourceProject || titleTouched) return;
    if (company.trim()) {
      setTitle(`${sourceProject.document.personal.fullName} — под ${company.trim()}`);
    } else {
      setTitle("");
    }
  }, [company, sourceProject, titleTouched]);

  React.useEffect(() => {
    if (!sourceProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sourceProject, onClose]);

  if (!sourceProject) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        company: company.trim(),
        position: position.trim() || sourceProject.document.personal.targetRole,
        title: title.trim() || undefined,
        vacancyText: vacancyText.trim() || undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tailored-modal-title"
        className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]">
              <Target size={19} weight="duotone" />
            </span>
            <div>
              <h2
                id="tailored-modal-title"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                Версия резюме под вакансию
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                На базе «{sourceProject.title}»
              </p>
            </div>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Закрыть окно">
            <X size={16} />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Компания *
              </label>
              <input
                required
                autoFocus
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Например: Яндекс, Т-Банк"
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Целевая должность
              </label>
              <input
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Senior Frontend Engineer"
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Название версии
            </label>
            <input
              value={title}
              onChange={(e) => {
                setTitleTouched(true);
                setTitle(e.target.value);
              }}
              placeholder="Автоматически по компании"
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Описание вакансии (опционально)
            </label>
            <textarea
              rows={4}
              value={vacancyText}
              onChange={(e) => setVacancyText(e.target.value)}
              placeholder="Вставьте требования вакансии для анализа совпадения..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
            <Button variant="secondary" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" variant="primary" disabled={!company.trim() || submitting}>
              {submitting ? "Создаём…" : "Создать версию и открыть"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
