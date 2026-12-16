"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Palette, SlidersHorizontal } from "@phosphor-icons/react";
import { useEditorStore } from "@/store/editor-store";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { EditorLeftPanel } from "@/components/editor/EditorLeftPanel";
import { A4PreviewStage } from "@/components/editor/A4PreviewStage";
import { EditorRightPanel } from "@/components/editor/EditorRightPanel";
import { CreateTailoredModal } from "@/components/dashboard/CreateTailoredModal";
import { cn } from "@/lib/utils";

type MobilePane = "data" | "preview" | "style";

export function EditorWorkspace({ projectId }: { projectId: string }) {
  const router = useRouter();
  const {
    hydrated,
    projects,
    snapshotsByProject,
    llmPreference,
    highlightVacancy,
    previewZoom,
    autosaveStatus,
    lastSavedAt,
    past,
    future,
    hydrateFromDb,
    setActiveProject,
    flushProjectPersist,
    loadSnapshots,
    createSnapshot,
    restoreSnapshot,
    deleteSnapshot,
    createTailoredVersion,
    renameProject,
    updateActiveDocument,
    updateActiveTheme,
    toggleSectionVisibility,
    setLlmPreference,
    toggleVacancyHighlight,
    setPreviewZoom,
    undo,
    redo,
  } = useEditorStore();

  const [mobilePane, setMobilePane] = React.useState<MobilePane>("preview");
  const [tailoredOpen, setTailoredOpen] = React.useState(false);

  React.useEffect(() => {
    void hydrateFromDb();
  }, [hydrateFromDb]);

  React.useEffect(() => {
    if (!hydrated) return;
    setActiveProject(projectId);
    void loadSnapshots(projectId);
  }, [hydrated, projectId, setActiveProject, loadSnapshots]);

  React.useEffect(() => {
    const onBeforeUnload = () => {
      void flushProjectPersist(projectId);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      void flushProjectPersist(projectId);
    };
  }, [projectId, flushProjectPersist]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextField =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (isTextField) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  const project = projects.find((p) => p.id === projectId);

  const relatedVersions = React.useMemo(() => {
    if (!project) return [];
    const rootId =
      project.kind === "base" ? project.id : (project.parentProjectId ?? project.id);
    return projects.filter((p) => p.id === rootId || p.parentProjectId === rootId);
  }, [projects, project]);

  if (!hydrated) {
    return (
      <div className="flex h-screen flex-col bg-[var(--bg-canvas)]">
        <div className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
        <div className="grid flex-1 xl:grid-cols-[340px_1fr_340px]">
          <div className="hidden border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] xl:block" />
          <div className="flex items-center justify-center bg-[var(--bg-desk)] p-8">
            <div className="h-[520px] w-[368px] animate-pulse rounded-sm bg-[var(--bg-surface)] shadow-md" />
          </div>
          <div className="hidden border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] xl:block" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)] p-6 text-center">
        <h1 className="text-lg font-bold text-[var(--text-primary)]">Проект не найден</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Возможно, он был удалён или ещё не синхронизирован.
        </p>
        <Link
          href="/"
          className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white"
        >
          Вернуться на дашборд
        </Link>
      </div>
    );
  }

  const canUndo = past.some((h) => h.projectId === project.id);
  const canRedo = future.some((h) => h.projectId === project.id);
  const snapshots = snapshotsByProject[project.id] ?? [];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--bg-canvas)]">
      <EditorToolbar
        project={project}
        relatedVersions={relatedVersions}
        canUndo={canUndo}
        canRedo={canRedo}
        llmPreference={llmPreference}
        autosaveStatus={autosaveStatus}
        lastSavedAt={lastSavedAt}
        onRename={(title) => renameProject(project.id, title)}
        onSelectProject={(id) => router.push(`/editor/${id}`)}
        onUndo={undo}
        onRedo={redo}
        onChangeLlm={setLlmPreference}
        onPrint={() => window.print()}
      />

      {/* Мобильный / планшетный переключатель панелей */}
      <div className="no-print grid grid-cols-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 xl:hidden">
        {(
          [
            { id: "data", label: "Данные", icon: SlidersHorizontal },
            { id: "preview", label: "Лист A4", icon: FileText },
            { id: "style", label: "Дизайн и AI", icon: Palette },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMobilePane(item.id)}
              className={cn(
                "flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer",
                mobilePane === item.id
                  ? "bg-[var(--bg-subtle)] text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)]"
              )}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Трёхпанельная рабочая область */}
      <div className="grid flex-1 overflow-hidden xl:grid-cols-[340px_1fr_340px]">
        <div
          className={cn(
            "no-print h-full overflow-hidden",
            mobilePane === "data" ? "block" : "hidden xl:block"
          )}
        >
          <EditorLeftPanel
            document={project.document}
            templateId={project.theme.templateId}
            onUpdateDocument={updateActiveDocument}
            onToggleSection={toggleSectionVisibility}
          />
        </div>

        <div
          className={cn(
            "h-full overflow-hidden",
            mobilePane === "preview" ? "block" : "hidden xl:block"
          )}
        >
          <A4PreviewStage
            project={project}
            zoom={previewZoom}
            highlightVacancy={highlightVacancy}
            onChangeZoom={setPreviewZoom}
            onToggleHighlight={() => toggleVacancyHighlight()}
          />
        </div>

        <div
          className={cn(
            "no-print h-full overflow-hidden",
            mobilePane === "style" ? "block" : "hidden xl:block"
          )}
        >
          <EditorRightPanel
            project={project}
            relatedVersions={relatedVersions}
            snapshots={snapshots}
            llmPreference={llmPreference}
            highlightVacancy={highlightVacancy}
            onUpdateTheme={updateActiveTheme}
            onToggleHighlight={() => toggleVacancyHighlight()}
            onSelectProject={(id) => router.push(`/editor/${id}`)}
            onOpenTailoredModal={() => setTailoredOpen(true)}
            onCreateSnapshot={async (label) => {
              await createSnapshot(project.id, label, "manual");
            }}
            onRestoreSnapshot={async (snapId) => {
              await restoreSnapshot(snapId);
            }}
            onDeleteSnapshot={async (snapId) => {
              await deleteSnapshot(snapId, project.id);
            }}
          />
        </div>
      </div>

      <CreateTailoredModal
        sourceProject={tailoredOpen ? project : null}
        onClose={() => setTailoredOpen(false)}
        onSubmit={async (params) => {
          const created = await createTailoredVersion(project.id, params);
          setTailoredOpen(false);
          if (created) {
            router.push(`/editor/${created.id}`);
          }
        }}
      />
    </div>
  );
}
