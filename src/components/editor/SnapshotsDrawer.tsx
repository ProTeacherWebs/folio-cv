"use client";

import * as React from "react";
import {
  Camera,
  ClockCounterClockwise,
  Eye,
  Plus,
  Target,
  Trash,
  X,
} from "@phosphor-icons/react";
import type { ResumeProject, ResumeSnapshot } from "@/types/folio";
import { RESUME_TEMPLATES } from "@/lib/resume/defaults";
import { formatRelativeDate, cn } from "@/lib/utils";
import { A4SheetRenderer } from "@/components/resume-templates/A4SheetRenderer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SnapshotsDrawerProps {
  project: ResumeProject;
  relatedVersions: ResumeProject[];
  snapshots: ResumeSnapshot[];
  onSelectProject: (id: string) => void;
  onOpenTailoredModal: () => void;
  onCreateSnapshot: (label: string) => Promise<void>;
  onRestoreSnapshot: (snapshotId: string) => Promise<void>;
  onDeleteSnapshot: (snapshotId: string) => Promise<void>;
}

export function SnapshotsDrawer({
  project,
  relatedVersions,
  snapshots,
  onSelectProject,
  onOpenTailoredModal,
  onCreateSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
}: SnapshotsDrawerProps) {
  const [label, setLabel] = React.useState("");
  const [savingSnap, setSavingSnap] = React.useState(false);
  const [previewSnap, setPreviewSnap] = React.useState<ResumeSnapshot | null>(null);
  const [statusNote, setStatusNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!previewSnap) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewSnap(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewSnap]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSnap(true);
    try {
      await onCreateSnapshot(label.trim() || "Контрольная точка");
      setLabel("");
      setStatusNote("Снимок сохранён в историю версий.");
      setTimeout(() => setStatusNote(null), 2600);
    } finally {
      setSavingSnap(false);
    }
  };

  const handleRestore = async (snapId: string) => {
    await onRestoreSnapshot(snapId);
    setPreviewSnap(null);
    setStatusNote("Версия восстановлена — можно отменить через Ctrl+Z.");
    setTimeout(() => setStatusNote(null), 3400);
  };

  const triggerMeta: Record<
    ResumeSnapshot["trigger"],
    { text: string; tone: "neutral" | "warm" | "accent" }
  > = {
    manual: { text: "Ручной", tone: "accent" },
    ai_before: { text: "До AI", tone: "warm" },
    autosave: { text: "Авто", tone: "neutral" },
  };

  return (
    <div className="space-y-5">
      {/* Секция 1: Версии под разные вакансии */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Версии под вакансии ({relatedVersions.length})
          </div>
          <Button size="sm" variant="secondary" onClick={onOpenTailoredModal}>
            <Plus size={13} weight="bold" />
            <span>Под вакансию</span>
          </Button>
        </div>

        <div className="space-y-1.5">
          {relatedVersions.map((ver) => {
            const active = ver.id === project.id;
            return (
              <button
                key={ver.id}
                type="button"
                onClick={() => onSelectProject(ver.id)}
                className={cn(
                  "w-full rounded-lg border p-2.5 text-left transition-colors cursor-pointer",
                  active
                    ? "border-[var(--accent-primary)] bg-blue-500/8"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="line-clamp-1 text-xs font-semibold text-[var(--text-primary)]">
                    {ver.title}
                  </span>
                  {active && (
                    <span className="font-mono text-[10px] font-semibold text-[var(--accent-primary)]">
                      Активна
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                  <span>
                    {ver.kind === "base"
                      ? "Базовое резюме"
                      : `Под ${ver.vacancyMeta?.company ?? "вакансию"}`}
                  </span>
                  {ver.vacancyMeta?.lastAnalysis && (
                    <Badge tone="warm">
                      <Target size={11} />
                      <span>{ver.vacancyMeta.lastAnalysis.matchPercent}%</span>
                    </Badge>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Секция 2: Контрольные точки (снимки) */}
      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            История снимков ({snapshots.length})
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-2">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Например: Перед правками под Яндекс"
            className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="w-full"
            disabled={savingSnap}
          >
            <Camera size={14} weight="duotone" />
            <span>{savingSnap ? "Сохраняем…" : "Сохранить контрольную точку"}</span>
          </Button>
        </form>

        {statusNote && (
          <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 px-2.5 py-2 text-xs text-[var(--accent-success)]">
            {statusNote}
          </div>
        )}

        {snapshots.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            Пока нет сохранённых снимков. Создайте контрольную точку вручную или выполните AI-правку.
          </p>
        ) : (
          <div className="space-y-2">
            {snapshots.map((snap) => {
              const meta = triggerMeta[snap.trigger];
              const tpl = RESUME_TEMPLATES.find((t) => t.id === snap.theme.templateId);
              const visibleCount = snap.document.sections.filter((s) => s.visible).length;

              return (
                <div
                  key={snap.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {snap.label}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                        <Badge tone={meta.tone}>{meta.text}</Badge>
                        <span>{tpl?.name ?? snap.theme.templateId}</span>
                        <span>· {visibleCount} секц.</span>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                      {formatRelativeDate(snap.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1 border-t border-[var(--border-subtle)] pt-2">
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-[11px]"
                        onClick={() => setPreviewSnap(snap)}
                      >
                        <Eye size={13} />
                        <span>Просмотр</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-7 px-2 text-[11px]"
                        onClick={() => void handleRestore(snap.id)}
                      >
                        <ClockCounterClockwise size={13} />
                        <span>Восстановить</span>
                      </Button>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 hover:text-red-600"
                      title="Удалить снимок"
                      aria-label="Удалить снимок"
                      onClick={() => void onDeleteSnapshot(snap.id)}
                    >
                      <Trash size={13} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Модальное окно предпросмотра снимка A4 */}
      {previewSnap && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewSnap(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Предпросмотр снимка"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  Снимок: {previewSnap.label}
                </div>
                <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {formatRelativeDate(previewSnap.createdAt)} · {previewSnap.document.personal.fullName}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => void handleRestore(previewSnap.id)}
                >
                  <ClockCounterClockwise size={14} />
                  <span>Восстановить эту версию</span>
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setPreviewSnap(null)}
                  aria-label="Закрыть предпросмотр"
                >
                  <X size={16} />
                </Button>
              </div>
            </div>

            <div className="thin-scroll flex-1 overflow-auto bg-[var(--bg-desk)] p-6">
              <div className="mx-auto w-[508px] overflow-hidden shadow-lg">
                <div className="origin-top-left scale-[0.64] w-[794px]">
                  <A4SheetRenderer
                    document={previewSnap.document}
                    theme={previewSnap.theme}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
