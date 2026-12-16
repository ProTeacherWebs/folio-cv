"use client";

import * as React from "react";
import {
  Palette,
  Sparkle,
  Target,
  ClockCounterClockwise,
  Check,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import type { LlmPreference, ResumeProject, ResumeThemeConfig } from "@/types/folio";
import {
  COLOR_PALETTES,
  FONT_PAIRS,
  PAGE_BACKGROUNDS,
  RESUME_TEMPLATES,
} from "@/lib/resume/defaults";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface EditorRightPanelProps {
  project: ResumeProject;
  allProjects: ResumeProject[];
  llmPreference: LlmPreference;
  highlightVacancy: boolean;
  onUpdateTheme: (patch: Partial<ResumeThemeConfig>) => void;
  onToggleHighlight: () => void;
  onSelectProject: (id: string) => void;
}

type RightTab = "style" | "ai" | "vacancy" | "versions";

export function EditorRightPanel({
  project,
  allProjects,
  llmPreference,
  highlightVacancy,
  onUpdateTheme,
  onToggleHighlight,
  onSelectProject,
}: EditorRightPanelProps) {
  const [tab, setTab] = React.useState<RightTab>(
    project.vacancyMeta?.lastAnalysis ? "vacancy" : "style"
  );
  const [aiMessage, setAiMessage] = React.useState<string | null>(null);
  const [vacancyDraft, setVacancyDraft] = React.useState(
    project.vacancyMeta?.vacancyText ?? ""
  );

  React.useEffect(() => {
    setVacancyDraft(project.vacancyMeta?.vacancyText ?? "");
  }, [project.id, project.vacancyMeta?.vacancyText]);

  const analysis = project.vacancyMeta?.lastAnalysis;
  const relatedVersions = allProjects.filter(
    (p) =>
      p.id === project.id ||
      p.parentProjectId === project.id ||
      (project.parentProjectId &&
        (p.id === project.parentProjectId || p.parentProjectId === project.parentProjectId))
  );

  const tabs: Array<{ id: RightTab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
    { id: "style", label: "Дизайн", icon: Palette },
    { id: "ai", label: "AI", icon: Sparkle },
    { id: "vacancy", label: "Вакансия", icon: Target },
    { id: "versions", label: "Версии", icon: ClockCounterClockwise },
  ];

  return (
    <aside className="flex h-full flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="grid grid-cols-4 border-b border-[var(--border-subtle)] p-1.5 gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex min-h-[40px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[11px] font-semibold transition-colors cursor-pointer",
                tab === t.id
                  ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Icon size={15} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="thin-scroll flex-1 space-y-5 overflow-y-auto p-4 text-sm">
        {tab === "style" && (
          <>
            {/* 5 композиционно разных шаблонов */}
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Шаблон A4 (5 композиций)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {RESUME_TEMPLATES.map((tpl) => {
                  const active = project.theme.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        onUpdateTheme({
                          templateId: tpl.id,
                          fontPairId: tpl.recommendedFontPair,
                        })
                      }
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border p-2.5 text-left transition-colors cursor-pointer",
                        active
                          ? "border-[var(--accent-primary)] bg-blue-500/8"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {tpl.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {tpl.tagline}
                        </div>
                      </div>
                      {active && (
                        <Check size={16} weight="bold" className="shrink-0 text-[var(--accent-primary)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Палитра */}
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Палитра цветов
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_PALETTES.map((pal) => {
                  const active =
                    project.theme.primaryColor === pal.primaryColor &&
                    project.theme.accentColor === pal.accentColor;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() =>
                        onUpdateTheme({
                          primaryColor: pal.primaryColor,
                          accentColor: pal.accentColor,
                          textColor: pal.textColor,
                          mutedColor: pal.mutedColor,
                        })
                      }
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs cursor-pointer",
                        active
                          ? "border-[var(--accent-primary)] bg-blue-500/8 font-semibold"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                      )}
                    >
                      <span className="flex shrink-0 overflow-hidden rounded-full border border-black/10">
                        <span className="h-4 w-2.5" style={{ backgroundColor: pal.primaryColor }} />
                        <span className="h-4 w-2.5" style={{ backgroundColor: pal.accentColor }} />
                      </span>
                      <span className="truncate text-[11px] text-[var(--text-primary)]">
                        {pal.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Фон листа и шрифтовая пара */}
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Фон листа
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PAGE_BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => onUpdateTheme({ pageBackground: bg.hex })}
                    className={cn(
                      "rounded-lg border px-2 py-2 text-[11px] font-medium cursor-pointer",
                      project.theme.pageBackground === bg.hex
                        ? "border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]"
                        : "border-[var(--border-subtle)]"
                    )}
                    style={{ backgroundColor: bg.hex, color: "#16181D" }}
                  >
                    {bg.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Шрифтовая пара (Кириллица)
              </label>
              <select
                value={project.theme.fontPairId}
                onChange={(e) =>
                  onUpdateTheme({
                    fontPairId: e.target.value as ResumeThemeConfig["fontPairId"],
                  })
                }
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {FONT_PAIRS.map((fp) => (
                  <option key={fp.id} value={fp.id}>
                    {fp.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Размеры и отступы */}
            <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Размер текста</span>
                  <span className="font-mono font-semibold">{project.theme.baseFontSizePt} pt</span>
                </div>
                <input
                  type="range"
                  min={9.5}
                  max={11.5}
                  step={0.5}
                  value={project.theme.baseFontSizePt}
                  onChange={(e) => onUpdateTheme({ baseFontSizePt: Number(e.target.value) })}
                  className="mt-1 w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Поля страницы</span>
                  <span className="font-mono font-semibold">{project.theme.pagePaddingMm} мм</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={22}
                  step={1}
                  value={project.theme.pagePaddingMm}
                  onChange={(e) => onUpdateTheme({ pagePaddingMm: Number(e.target.value) })}
                  className="mt-1 w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Отступ секций</span>
                  <span className="font-mono font-semibold">{project.theme.sectionGapPx} px</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={24}
                  step={2}
                  value={project.theme.sectionGapPx}
                  onChange={(e) => onUpdateTheme({ sectionGapPx: Number(e.target.value) })}
                  className="mt-1 w-full accent-[var(--accent-primary)]"
                />
              </div>
            </div>
          </>
        )}

        {tab === "ai" && (
          <div className="space-y-3">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                Активный режим моделей
              </div>
              <div className="mt-1 font-mono text-[11px] text-[var(--accent-primary)]">
                {llmPreference === "auto"
                  ? "Авто (Gemini Hydrogen ↔ Groq gpt-oss-120b)"
                  : llmPreference === "gemini"
                    ? "Gemini Hydrogen"
                    : "Groq openai/gpt-oss-120b"}
              </div>
              <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                AI не выдумывает несуществующий опыт и перед применением показывает сравнение «До / После».
              </p>
            </div>

            <div className="space-y-2">
              {[
                "Улучшить формулировки достижений",
                "Исправить орфографию и стиль",
                "Сменить тональность (Деловой / Лаконичный)",
                "Перевести резюме (RU ↔ EN)",
                "Сгенерировать сопроводительное письмо",
              ].map((action) => (
                <Button
                  key={action}
                  variant="secondary"
                  className="w-full justify-start text-xs"
                  onClick={() =>
                    setAiMessage(
                      `Команда «${action}» с окном сравнения До/После подключается на Шаге 6.`
                    )
                  }
                >
                  <Sparkle size={14} className="text-[var(--accent-warm)]" />
                  <span>{action}</span>
                </Button>
              ))}
            </div>

            {aiMessage && (
              <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                {aiMessage}
              </div>
            )}
          </div>
        )}

        {tab === "vacancy" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Описание вакансии (текст или PDF/DOCX)
              </label>
              <textarea
                rows={4}
                value={vacancyDraft}
                onChange={(e) => setVacancyDraft(e.target.value)}
                placeholder="Вставьте описание вакансии для расчёта % совпадения и подсветки..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {analysis ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      Совпадение с вакансией
                    </span>
                    <span className="font-mono text-2xl font-bold text-[var(--accent-primary)]">
                      {analysis.matchPercent}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)]"
                      style={{ width: `${analysis.matchPercent}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-[var(--text-secondary)]">
                      Подсветка на листе A4
                    </span>
                    <button
                      type="button"
                      onClick={onToggleHighlight}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer",
                        highlightVacancy
                          ? "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
                          : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                      )}
                    >
                      {highlightVacancy ? "Включена" : "Выключена"}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    Недостающие навыки ({analysis.missingSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingSkills.map((skill) => (
                      <Badge key={skill} tone="warm">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    ATS-рекомендации
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                    {analysis.atsRecommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-[var(--accent-warm-soft)] p-3 space-y-2">
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    Прокачать недостающие навыки
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Передайте должность, вакансию и пробелы в AI-тренажёр / Telegram-бот. Живая отправка подключается на Шаге 7.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() =>
                      setAiMessage("Интеграция с AI-тренажёром подключается на Шаге 7.")
                    }
                  >
                    <span>Передать в AI-тренажёр</span>
                    <ArrowSquareOut size={14} />
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Вставьте текст вакансии выше. Серверный AI-анализ вакансии подключается на Шаге 7 (готовый пример анализа можно посмотреть в проекте «под Яндекс Платформу»).
              </p>
            )}
          </div>
        )}

        {tab === "versions" && (
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Версии резюме ({relatedVersions.length})
            </div>
            <div className="space-y-2">
              {relatedVersions.map((ver) => (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => onSelectProject(ver.id)}
                  className={cn(
                    "w-full rounded-lg border p-2.5 text-left transition-colors cursor-pointer",
                    ver.id === project.id
                      ? "border-[var(--accent-primary)] bg-blue-500/8"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    {ver.title}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <span>{ver.kind === "base" ? "Базовое" : `Под ${ver.vacancyMeta?.company ?? "вакансию"}`}</span>
                    {ver.vacancyMeta?.lastAnalysis && (
                      <Badge tone="warm">{ver.vacancyMeta.lastAnalysis.matchPercent}%</Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
