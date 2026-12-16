"use client";

import * as React from "react";
import { Highlighter, MagnifyingGlassMinus, MagnifyingGlassPlus } from "@phosphor-icons/react";
import type { ResumeProject } from "@/types/folio";
import { A4SheetRenderer } from "@/components/resume-templates/A4SheetRenderer";
import { cn } from "@/lib/utils";

interface A4PreviewStageProps {
  project: ResumeProject;
  highlightVacancy: boolean;
  onToggleHighlight: () => void;
}

const ZOOM_PRESETS = [0.55, 0.7, 0.85, 1] as const;

export function A4PreviewStage({
  project,
  highlightVacancy,
  onToggleHighlight,
}: A4PreviewStageProps) {
  const [zoom, setZoom] = React.useState<number>(0.78);
  const analysis = project.vacancyMeta?.lastAnalysis;
  const highlights =
    highlightVacancy && analysis ? analysis.highlights : undefined;

  return (
    <section className="flex h-full flex-col overflow-hidden bg-[var(--bg-desk)]">
      {/* Тулбар сцены A4 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-4 py-2 text-xs">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span>A4 · 210×297 мм</span>
          <span className="text-[var(--border-strong)]">|</span>
          <span>Стр. 1 из 1</span>
        </div>

        <div className="flex items-center gap-2">
          {analysis && (
            <button
              type="button"
              onClick={onToggleHighlight}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer",
                highlightVacancy
                  ? "border-amber-500/40 bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              )}
            >
              <Highlighter size={14} weight="duotone" />
              <span>Подсветка вакансии ({analysis.highlights.length})</span>
            </button>
          )}

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
              className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Уменьшить масштаб"
            >
              <MagnifyingGlassMinus size={14} />
            </button>
            <select
              value={String(zoom)}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Масштаб листа A4"
              className="bg-transparent font-mono text-[11px] font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              {!ZOOM_PRESETS.includes(zoom as (typeof ZOOM_PRESETS)[number]) && (
                <option value={String(zoom)}>{Math.round(zoom * 100)}%</option>
              )}
              {ZOOM_PRESETS.map((z) => (
                <option key={z} value={String(z)}>
                  {Math.round(z * 100)}%
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
              className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Увеличить масштаб"
            >
              <MagnifyingGlassPlus size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Скроллируемая область листа */}
      <div className="thin-scroll flex-1 overflow-auto p-4 sm:p-8">
        <div
          className="mx-auto transition-transform"
          style={{
            width: Math.round(794 * zoom),
            minHeight: Math.round(1123 * zoom),
          }}
        >
          <div
            className="origin-top-left shadow-[0_18px_48px_rgba(15,23,42,0.16)] ring-1 ring-black/8"
            style={{
              width: 794,
              transform: `scale(${zoom})`,
            }}
          >
            <A4SheetRenderer
              document={project.document}
              theme={project.theme}
              highlightMatches={highlights}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
