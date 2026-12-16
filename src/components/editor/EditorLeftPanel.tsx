"use client";

import * as React from "react";
import {
  DotsSixVertical,
  Eye,
  EyeSlash,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderOpen,
  FileText,
} from "@phosphor-icons/react";
import type { ResumeDocument } from "@/types/folio";
import { cn } from "@/lib/utils";

interface EditorLeftPanelProps {
  document: ResumeDocument;
  onUpdateDocument: (updater: (doc: ResumeDocument) => ResumeDocument) => void;
  onToggleSection: (sectionId: string) => void;
}

const STEPS = [
  { id: 1, label: "Контакты", icon: User },
  { id: 2, label: "О себе", icon: FileText },
  { id: 3, label: "Опыт", icon: Briefcase },
  { id: 4, label: "Учёба", icon: GraduationCap },
  { id: 5, label: "Навыки", icon: Wrench },
  { id: 6, label: "Проекты", icon: FolderOpen },
] as const;

export function EditorLeftPanel({
  document,
  onUpdateDocument,
  onToggleSection,
}: EditorLeftPanelProps) {
  const [tab, setTab] = React.useState<"wizard" | "sections">("wizard");
  const [step, setStep] = React.useState<number>(1);

  const orderedSections = [...document.sections].sort((a, b) => a.order - b.order);

  const updatePersonal = (patch: Partial<ResumeDocument["personal"]>) => {
    onUpdateDocument((doc) => ({
      ...doc,
      personal: { ...doc.personal, ...patch },
    }));
  };

  const firstExp = document.experience[0];
  const firstEdu = document.education[0];

  return (
    <aside className="flex h-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {/* Переключатель вкладок */}
      <div className="grid grid-cols-2 border-b border-[var(--border-subtle)] p-1.5 gap-1">
        <button
          type="button"
          onClick={() => setTab("wizard")}
          className={cn(
            "h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
            tab === "wizard"
              ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Данные (6 шагов)
        </button>
        <button
          type="button"
          onClick={() => setTab("sections")}
          className={cn(
            "h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
            tab === "sections"
              ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Разделы ({orderedSections.filter((s) => s.visible).length}/{orderedSections.length})
        </button>
      </div>

      {tab === "wizard" ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Степпер 6 шагов */}
          <div className="grid grid-cols-3 gap-1 border-b border-[var(--border-subtle)] p-2.5">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={cn(
                    "flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                    active
                      ? "border-[var(--accent-primary)] bg-blue-500/8 text-[var(--accent-primary)]"
                      : "border-transparent bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-subtle)]"
                  )}
                >
                  <Icon size={15} />
                  <span className="truncate max-w-full">
                    {s.id}. {s.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Поля активного шага */}
          <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {step === 1 && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    ФИО
                  </label>
                  <input
                    value={document.personal.fullName}
                    onChange={(e) => updatePersonal({ fullName: e.target.value })}
                    className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Город
                    </label>
                    <input
                      value={document.personal.city}
                      onChange={(e) => updatePersonal({ city: e.target.value })}
                      className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Телефон
                    </label>
                    <input
                      value={document.personal.phone}
                      onChange={(e) => updatePersonal({ phone: e.target.value })}
                      className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Email
                  </label>
                  <input
                    value={document.personal.email}
                    onChange={(e) => updatePersonal({ email: e.target.value })}
                    className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Сайт / портфолио
                  </label>
                  <input
                    value={document.personal.website ?? ""}
                    onChange={(e) => updatePersonal({ website: e.target.value })}
                    placeholder="https://..."
                    className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={document.personal.photo.visible}
                    onChange={(e) =>
                      updatePersonal({
                        photo: { ...document.personal.photo, visible: e.target.checked },
                      })
                    }
                  />
                  <span>Показывать фото/аватар на листе A4</span>
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Желаемая должность
                  </label>
                  <input
                    value={document.personal.targetRole}
                    onChange={(e) => updatePersonal({ targetRole: e.target.value })}
                    className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Грейд / специализация
                  </label>
                  <input
                    value={document.personal.grade ?? ""}
                    onChange={(e) => updatePersonal({ grade: e.target.value })}
                    placeholder="Senior, Lead, Middle..."
                    className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Профессиональное описание (Summary)
                  </label>
                  <textarea
                    rows={6}
                    value={document.summary}
                    onChange={(e) =>
                      onUpdateDocument((doc) => ({ ...doc, summary: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                {firstExp ? (
                  <>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
                      <div className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                        Последнее место работы ({document.experience.length} всего)
                      </div>
                      <input
                        value={firstExp.position}
                        onChange={(e) =>
                          onUpdateDocument((doc) => ({
                            ...doc,
                            experience: doc.experience.map((item, idx) =>
                              idx === 0 ? { ...item, position: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Должность"
                        className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                      />
                      <input
                        value={firstExp.company}
                        onChange={(e) =>
                          onUpdateDocument((doc) => ({
                            ...doc,
                            experience: doc.experience.map((item, idx) =>
                              idx === 0 ? { ...item, company: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Компания"
                        className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                      />
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Полное управление списком мест работы, обязанностями и достижениями подключается на Шаге 3.
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Опыт работы пока не добавлен.
                  </p>
                )}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                {firstEdu ? (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
                    <div className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                      Основное образование ({document.education.length})
                    </div>
                    <input
                      value={firstEdu.institution}
                      onChange={(e) =>
                        onUpdateDocument((doc) => ({
                          ...doc,
                          education: doc.education.map((item, idx) =>
                            idx === 0 ? { ...item, institution: e.target.value } : item
                          ),
                        }))
                      }
                      className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                    />
                    <input
                      value={firstEdu.field}
                      onChange={(e) =>
                        onUpdateDocument((doc) => ({
                          ...doc,
                          education: doc.education.map((item, idx) =>
                            idx === 0 ? { ...item, field: e.target.value } : item
                          ),
                        }))
                      }
                      className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                    />
                  </div>
                ) : null}
                <div className="text-xs text-[var(--text-secondary)]">
                  Курсов и сертификатов: {document.courses.length}. Расширенный редактор записей подключается на Шаге 3.
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3">
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  Категории навыков ({document.skills.length}) и языки ({document.languages.length})
                </div>
                {document.skills.map((grp) => (
                  <div
                    key={grp.id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                  >
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {grp.category}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {grp.items.map((sk) => (
                        <span
                          key={sk.id}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs"
                        >
                          {sk.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {step === 6 && (
              <div className="space-y-3">
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  Проекты ({document.projects.length}) и рекомендации ({document.recommendations.length})
                </div>
                {document.projects.map((prj) => (
                  <div
                    key={prj.id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                  >
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {prj.title}
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-secondary)]">
                      {prj.description}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="thin-scroll flex-1 space-y-2 overflow-y-auto p-3">
          <p className="px-1 text-xs text-[var(--text-secondary)]">
            Управляйте видимостью разделов на листе A4. Drag-and-Drop сортировка подключится на Шаге 3.
          </p>
          {orderedSections.map((sec) => (
            <div
              key={sec.id}
              className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <DotsSixVertical size={16} className="shrink-0 text-[var(--text-muted)]" />
                <span
                  className={cn(
                    "truncate text-xs font-medium",
                    sec.visible
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] line-through"
                  )}
                >
                  {sec.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onToggleSection(sec.id)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                title={sec.visible ? "Скрыть раздел" : "Показать раздел"}
                aria-label={sec.visible ? `Скрыть ${sec.title}` : `Показать ${sec.title}`}
              >
                {sec.visible ? <Eye size={16} /> : <EyeSlash size={16} />}
              </button>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
