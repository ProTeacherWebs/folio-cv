"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  MagnifyingGlass,
  Plus,
  Sparkle,
  Briefcase,
  Globe,
  Files,
} from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import type { ResumeProject } from "@/types/folio";
import { useEditorStore } from "@/store/editor-store";
import { AppHeader } from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/Button";
import { ImportDropzone } from "@/components/dashboard/ImportDropzone";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { CreateTailoredModal } from "@/components/dashboard/CreateTailoredModal";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "base" | "tailored" | "published";

export function DashboardView() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const {
    hydrated,
    projects,
    hydrateFromDb,
    createProject,
    createFromSample,
    duplicateProject,
    createTailoredVersion,
    renameProject,
    deleteProject,
  } = useEditorStore();

  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<FilterTab>("all");
  const [tailoredSource, setTailoredSource] = React.useState<ResumeProject | null>(null);

  React.useEffect(() => {
    void hydrateFromDb();
  }, [hydrateFromDb]);

  const tailoredCountByParent = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      if (p.kind === "tailored" && p.parentProjectId) {
        counts.set(p.parentProjectId, (counts.get(p.parentProjectId) ?? 0) + 1);
      }
    }
    return counts;
  }, [projects]);

  const filteredProjects = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === "base" && p.kind !== "base") return false;
      if (filter === "tailored" && p.kind !== "tailored") return false;
      if (filter === "published" && !p.publishedSlug) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.document.personal.targetRole.toLowerCase().includes(q) ||
        (p.vacancyMeta?.company.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, query, filter]);

  const stats = React.useMemo(() => {
    const tailoredCount = projects.filter((p) => p.kind === "tailored").length;
    const publishedCount = projects.filter((p) => Boolean(p.publishedSlug)).length;
    return {
      total: projects.length,
      tailoredCount,
      publishedCount,
    };
  }, [projects]);

  const handleCreateEmpty = async () => {
    const created = await createProject("Новое резюме");
    router.push(`/editor/${created.id}`);
  };

  const handleCreateSample = async () => {
    const created = await createFromSample();
    router.push(`/editor/${created.id}`);
  };

  const handleCreateFromImportDraft = async (title: string) => {
    const created = await createProject(title);
    router.push(`/editor/${created.id}`);
  };

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: "all", label: `Все (${stats.total})` },
    { id: "base", label: "Базовые" },
    { id: "tailored", label: `Под вакансию (${stats.tailoredCount})` },
    { id: "published", label: `С портфолио (${stats.publishedCount})` },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <AppHeader
        rightSlot={
          <Button variant="primary" size="sm" onClick={() => void handleCreateEmpty()}>
            <Plus size={15} weight="bold" />
            <span>Создать резюме</span>
          </Button>
        }
      />

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <section className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)]">
              <span>Рабочий кабинет документов</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Резюме A4 и персональные сайты-портфолио
            </h1>
            <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
              Создавайте базовое резюме, адаптируйте отдельные версии под вакансии с подсветкой требований, проверяйте совпадение с AI и публикуйте сайт по короткой ссылке.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={() => void handleCreateSample()}>
              <Sparkle size={16} weight="duotone" className="text-[var(--accent-warm)]" />
              <span>Открыть на примере</span>
            </Button>
            <Button variant="primary" size="md" onClick={() => void handleCreateEmpty()}>
              <Plus size={16} weight="bold" />
              <span>Новое резюме</span>
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <Files size={20} weight="duotone" className="text-[var(--accent-primary)]" />
            <div>
              <div className="font-mono text-lg font-bold text-[var(--text-primary)]">
                {hydrated ? stats.total : "—"}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Проектов резюме</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <Briefcase size={20} weight="duotone" className="text-[var(--accent-warm)]" />
            <div>
              <div className="font-mono text-lg font-bold text-[var(--text-primary)]">
                {hydrated ? stats.tailoredCount : "—"}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Версий под вакансии</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <Globe size={20} weight="duotone" className="text-[var(--accent-success)]" />
            <div>
              <div className="font-mono text-lg font-bold text-[var(--text-primary)]">
                {hydrated ? stats.publishedCount : "—"}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">Опубликованных портфолио</div>
            </div>
          </div>
        </section>

        <ImportDropzone onCreateFromDraft={(title) => void handleCreateFromImportDraft(title)} />

        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "h-9 rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer",
                  filter === tab.id
                    ? "bg-[var(--text-primary)] text-[var(--bg-surface)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <MagnifyingGlass
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или вакансии..."
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </section>

        {!hydrated ? (
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              />
            ))}
          </section>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              По выбранным условиям проекты не найдены
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Измените поисковый запрос или создайте новое резюме.
            </p>
          </div>
        ) : (
          <motion.section
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                tailoredCount={tailoredCountByParent.get(project.id) ?? 0}
                onRename={renameProject}
                onDuplicate={(id) => {
                  void duplicateProject(id);
                }}
                onCreateTailored={(proj) => setTailoredSource(proj)}
                onDelete={(id) => {
                  void deleteProject(id);
                }}
              />
            ))}
          </motion.section>
        )}
      </main>

      <CreateTailoredModal
        sourceProject={tailoredSource}
        onClose={() => setTailoredSource(null)}
        onSubmit={async (params) => {
          if (!tailoredSource) return;
          const created = await createTailoredVersion(tailoredSource.id, params);
          setTailoredSource(null);
          if (created) {
            router.push(`/editor/${created.id}`);
          }
        }}
      />
    </div>
  );
}
