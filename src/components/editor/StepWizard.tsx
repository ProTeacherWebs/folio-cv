"use client";

import * as React from "react";
import {
  Briefcase,
  Camera,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  DotsSixVertical,
  Eye,
  EyeSlash,
  FileText,
  FolderOpen,
  GraduationCap,
  Image as ImageIcon,
  Plus,
  Trash,
  User,
  Wrench,
  X,
} from "@phosphor-icons/react";
import type {
  CourseItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  RecommendationItem,
  ResumeDocument,
  SkillGroup,
} from "@/types/folio";
import { compressCoverImage } from "@/lib/resume/image-utils";
import { cn, generateId } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { SortableCardList } from "@/components/editor/SortableCardList";
import { PhotoCropModal } from "@/components/editor/PhotoCropModal";

interface StepWizardProps {
  document: ResumeDocument;
  onUpdateDocument: (updater: (doc: ResumeDocument) => ResumeDocument) => void;
}

const STEPS = [
  { id: 1, label: "Контакты", icon: User },
  { id: 2, label: "О себе", icon: FileText },
  { id: 3, label: "Опыт", icon: Briefcase },
  { id: 4, label: "Учёба", icon: GraduationCap },
  { id: 5, label: "Навыки", icon: Wrench },
  { id: 6, label: "Проекты", icon: FolderOpen },
] as const;

const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none";

const TEXTAREA_CLASS =
  "w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none";

function TagChipsEditor({
  tags,
  placeholder,
  onChange,
}: {
  tags: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = React.useState("");

  const addTag = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!tags.includes(clean)) {
      onChange([...tags, clean]);
    }
    setDraft("");
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1">
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => onChange(tags.filter((_, i) => i !== idx))}
              className="text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
              aria-label={`Удалить ${tag}`}
            >
              <X size={11} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          className={INPUT_CLASS}
        />
        <Button size="sm" variant="secondary" onClick={addTag}>
          <Plus size={13} />
        </Button>
      </div>
    </div>
  );
}

function StringLinesEditor({
  label,
  items,
  placeholder,
  onChange,
}: {
  label: string;
  items: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
          {label}
        </span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
        >
          <Plus size={12} />
          <span>Добавить пункт</span>
        </button>
      </div>
      <div className="space-y-1.5">
        {items.map((line, idx) => (
          <div key={idx} className="flex items-start gap-1">
            <textarea
              rows={2}
              value={line}
              placeholder={placeholder}
              onChange={(e) =>
                onChange(items.map((it, i) => (i === idx ? e.target.value : it)))
              }
              className={TEXTAREA_CLASS}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-red-600 cursor-pointer"
              aria-label="Удалить пункт"
            >
              <Trash size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StepWizard({ document, onUpdateDocument }: StepWizardProps) {
  const [step, setStep] = React.useState<number>(1);
  const [photoModalOpen, setPhotoModalOpen] = React.useState(false);
  const [expandedExpId, setExpandedExpId] = React.useState<string | null>(
    document.experience[0]?.id ?? null
  );
  const [skillDraftByGroup, setSkillDraftByGroup] = React.useState<Record<string, string>>({});

  const updatePersonal = (patch: Partial<ResumeDocument["personal"]>) => {
    onUpdateDocument((doc) => ({
      ...doc,
      personal: { ...doc.personal, ...patch },
    }));
  };

  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: generateId("exp"),
      company: "Новая компания",
      position: "Должность",
      location: document.personal.city || "Москва",
      startDate: "2024-01",
      endDate: "",
      isCurrent: true,
      responsibilities: [""],
      achievements: [],
      stack: [],
      visible: true,
    };
    onUpdateDocument((doc) => ({
      ...doc,
      experience: [newItem, ...doc.experience],
    }));
    setExpandedExpId(newItem.id);
  };

  const addEducation = () => {
    const item: EducationItem = {
      id: generateId("edu"),
      institution: "Учебное заведение",
      degree: "Бакалавр",
      field: "Специальность",
      startDate: "2019",
      endDate: "2023",
      description: "",
      visible: true,
    };
    onUpdateDocument((doc) => ({
      ...doc,
      education: [...doc.education, item],
    }));
  };

  const addCourse = () => {
    const item: CourseItem = {
      id: generateId("crs"),
      title: "Название курса",
      provider: "Платформа",
      year: String(new Date().getFullYear()),
      credentialUrl: "",
      visible: true,
    };
    onUpdateDocument((doc) => ({
      ...doc,
      courses: [...doc.courses, item],
    }));
  };

  const addSkillGroup = () => {
    const grp: SkillGroup = {
      id: generateId("grp"),
      category: "Новая категория",
      items: [],
    };
    onUpdateDocument((doc) => ({
      ...doc,
      skills: [...doc.skills, grp],
    }));
  };

  const addLanguage = () => {
    const item: LanguageItem = {
      id: generateId("lng"),
      language: "Английский",
      level: "B2",
    };
    onUpdateDocument((doc) => ({
      ...doc,
      languages: [...doc.languages, item],
    }));
  };

  const addProject = () => {
    const item: ProjectItem = {
      id: generateId("prj"),
      title: "Новый проект",
      role: "Автор / разработчик",
      period: String(new Date().getFullYear()),
      description: "",
      stack: [],
      demoUrl: "",
      repoUrl: "",
      coverImageDataUrl: null,
      visible: true,
    };
    onUpdateDocument((doc) => ({
      ...doc,
      projects: [item, ...doc.projects],
    }));
  };

  const addRecommendation = () => {
    const item: RecommendationItem = {
      id: generateId("rec"),
      authorName: "Имя Фамилия",
      authorRole: "Руководитель",
      company: "Компания",
      contact: "",
      quote: "",
      visible: true,
    };
    onUpdateDocument((doc) => ({
      ...doc,
      recommendations: [...doc.recommendations, item],
    }));
  };

  const summaryLength = document.summary.trim().length;

  return (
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
              <span className="max-w-full truncate">
                {s.id}. {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Контент активного шага */}
      <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
        {step === 1 && (
          <div className="space-y-3.5">
            {/* Блок фото */}
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div
                className={cn(
                  "flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--accent-primary)]",
                  document.personal.photo.shape === "circle"
                    ? "rounded-full"
                    : document.personal.photo.shape === "rounded"
                      ? "rounded-xl"
                      : "rounded-sm"
                )}
              >
                {document.personal.photo.dataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={document.personal.photo.dataUrl}
                    alt={document.personal.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera size={20} />
                )}
              </div>
              <div className="flex-1 space-y-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  onClick={() => setPhotoModalOpen(true)}
                >
                  <Camera size={14} />
                  <span>
                    {document.personal.photo.dataUrl
                      ? "Настроить / заменить фото"
                      : "Загрузить фото"}
                  </span>
                </Button>
                <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={document.personal.photo.visible}
                    onChange={(e) =>
                      updatePersonal({
                        photo: { ...document.personal.photo, visible: e.target.checked },
                      })
                    }
                  />
                  <span>Показывать фото на листе A4</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  ФИО *
                </label>
                <input
                  value={document.personal.fullName}
                  onChange={(e) => updatePersonal({ fullName: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    Город
                  </label>
                  <input
                    value={document.personal.city}
                    onChange={(e) => updatePersonal({ city: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    Возраст / дата (опц.)
                  </label>
                  <input
                    value={document.personal.birthDateOrAge ?? ""}
                    onChange={(e) => updatePersonal({ birthDateOrAge: e.target.value })}
                    placeholder="29 лет"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    Формат работы
                  </label>
                  <select
                    value={document.personal.workFormat}
                    onChange={(e) =>
                      updatePersonal({
                        workFormat: e.target.value as ResumeDocument["personal"]["workFormat"],
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="office">Офис</option>
                    <option value="hybrid">Гибрид</option>
                    <option value="remote">Удалённо</option>
                    <option value="any">Любой формат</option>
                  </select>
                </div>
                <label className="mt-5 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={document.personal.relocationReady}
                    onChange={(e) => updatePersonal({ relocationReady: e.target.checked })}
                  />
                  <span>Готов к релокации</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={document.personal.email}
                    onChange={(e) => updatePersonal({ email: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    Телефон
                  </label>
                  <input
                    value={document.personal.phone}
                    onChange={(e) => updatePersonal({ phone: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Персональный сайт
                </label>
                <input
                  value={document.personal.website ?? ""}
                  onChange={(e) => updatePersonal({ website: e.target.value })}
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Соцсети */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Соцсети и ссылки
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updatePersonal({
                      socials: [
                        ...document.personal.socials,
                        {
                          id: generateId("soc"),
                          platform: "Telegram",
                          label: "@username",
                          url: "https://t.me/",
                        },
                      ],
                    })
                  }
                >
                  <Plus size={13} />
                  <span>Добавить</span>
                </Button>
              </div>

              {document.personal.socials.map((soc) => (
                <div
                  key={soc.id}
                  className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2"
                >
                  <div className="flex items-center gap-1.5">
                    <select
                      value={soc.platform}
                      onChange={(e) =>
                        updatePersonal({
                          socials: document.personal.socials.map((s) =>
                            s.id === soc.id ? { ...s, platform: e.target.value } : s
                          ),
                        })
                      }
                      className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                    >
                      <option value="Telegram">Telegram</option>
                      <option value="GitHub">GitHub</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Behance">Behance</option>
                      <option value="Dribbble">Dribbble</option>
                      <option value="Ссылка">Другое</option>
                    </select>
                    <input
                      value={soc.label}
                      placeholder="Отображаемый текст"
                      onChange={(e) =>
                        updatePersonal({
                          socials: document.personal.socials.map((s) =>
                            s.id === soc.id ? { ...s, label: e.target.value } : s
                          ),
                        })
                      }
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePersonal({
                          socials: document.personal.socials.filter((s) => s.id !== soc.id),
                        })
                      }
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                      aria-label="Удалить ссылку"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                  <input
                    value={soc.url}
                    placeholder="https://..."
                    onChange={(e) =>
                      updatePersonal({
                        socials: document.personal.socials.map((s) =>
                          s.id === soc.id ? { ...s, url: e.target.value } : s
                        ),
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                Желаемая должность *
              </label>
              <input
                value={document.personal.targetRole}
                onChange={(e) => updatePersonal({ targetRole: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                Грейд / специализация
              </label>
              <input
                value={document.personal.grade ?? ""}
                onChange={(e) => updatePersonal({ grade: e.target.value })}
                placeholder="Junior, Middle, Senior, Lead"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Профессиональное описание (Summary)
                </label>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {summaryLength} симв. (опт. 200–450)
                </span>
              </div>
              <textarea
                rows={7}
                value={document.summary}
                onChange={(e) =>
                  onUpdateDocument((doc) => ({ ...doc, summary: e.target.value }))
                }
                placeholder="Опишите ваш опыт, ключевую экспертизу и фокус задач..."
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Места работы ({document.experience.length})
              </span>
              <Button size="sm" variant="primary" onClick={addExperience}>
                <Plus size={13} weight="bold" />
                <span>Добавить опыт</span>
              </Button>
            </div>

            <SortableCardList
              items={document.experience}
              onReorder={(next) =>
                onUpdateDocument((doc) => ({ ...doc, experience: next }))
              }
              renderItem={(exp, _index, dragHandle) => {
                const expanded = expandedExpId === exp.id;
                const updateExp = (patch: Partial<ExperienceItem>) =>
                  onUpdateDocument((doc) => ({
                    ...doc,
                    experience: doc.experience.map((item) =>
                      item.id === exp.id ? { ...item, ...patch } : item
                    ),
                  }));

                return (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <button
                          type="button"
                          {...dragHandle.attributes}
                          {...dragHandle.listeners}
                          className="flex h-7 w-6 shrink-0 cursor-grab items-center justify-center text-[var(--text-muted)] active:cursor-grabbing"
                          aria-label="Перетащить место работы"
                        >
                          <DotsSixVertical size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedExpId(expanded ? null : exp.id)}
                          className="min-w-0 text-left cursor-pointer"
                        >
                          <div
                            className={cn(
                              "truncate text-xs font-semibold",
                              exp.visible
                                ? "text-[var(--text-primary)]"
                                : "text-[var(--text-muted)] line-through"
                            )}
                          >
                            {exp.position || "Без должности"}
                          </div>
                          <div className="truncate text-[10px] text-[var(--text-secondary)]">
                            {exp.company || "Компания"}
                          </div>
                        </button>
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => updateExp({ visible: !exp.visible })}
                          className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                          aria-label={exp.visible ? "Скрыть запись" : "Показать запись"}
                        >
                          {exp.visible ? <Eye size={14} /> : <EyeSlash size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDocument((doc) => ({
                              ...doc,
                              experience: doc.experience.filter((i) => i.id !== exp.id),
                            }))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                          aria-label="Удалить место работы"
                        >
                          <Trash size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedExpId(expanded ? null : exp.id)}
                          className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] cursor-pointer"
                          aria-label="Развернуть или свернуть"
                        >
                          {expanded ? <CaretUp size={14} /> : <CaretDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                        <input
                          value={exp.position}
                          placeholder="Должность"
                          onChange={(e) => updateExp({ position: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            value={exp.company}
                            placeholder="Компания"
                            onChange={(e) => updateExp({ company: e.target.value })}
                            className={INPUT_CLASS}
                          />
                          <input
                            value={exp.location}
                            placeholder="Город / формат"
                            onChange={(e) => updateExp({ location: e.target.value })}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            value={exp.startDate}
                            placeholder="Начало (2023-01)"
                            onChange={(e) => updateExp({ startDate: e.target.value })}
                            className={INPUT_CLASS}
                          />
                          <input
                            disabled={exp.isCurrent}
                            value={exp.isCurrent ? "По наст. время" : exp.endDate}
                            placeholder="Окончание (2025-02)"
                            onChange={(e) => updateExp({ endDate: e.target.value })}
                            className={cn(INPUT_CLASS, exp.isCurrent && "opacity-55")}
                          />
                        </div>
                        <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={exp.isCurrent}
                            onChange={(e) => updateExp({ isCurrent: e.target.checked })}
                          />
                          <span>Работаю по настоящее время</span>
                        </label>

                        <StringLinesEditor
                          label="Обязанности"
                          items={exp.responsibilities}
                          placeholder="Что вы делали..."
                          onChange={(next) => updateExp({ responsibilities: next })}
                        />
                        <StringLinesEditor
                          label="Измеримые достижения"
                          items={exp.achievements}
                          placeholder="Ускорили / увеличили на X%..."
                          onChange={(next) => updateExp({ achievements: next })}
                        />
                        <div>
                          <div className="mb-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                            Стек и инструменты
                          </div>
                          <TagChipsEditor
                            tags={exp.stack}
                            placeholder="Добавить технологию и Enter..."
                            onChange={(next) => updateExp({ stack: next })}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              }}
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            {/* Образование */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Образование ({document.education.length})
                </span>
                <Button size="sm" variant="secondary" onClick={addEducation}>
                  <Plus size={13} />
                  <span>Добавить</span>
                </Button>
              </div>

              <SortableCardList
                items={document.education}
                onReorder={(next) =>
                  onUpdateDocument((doc) => ({ ...doc, education: next }))
                }
                renderItem={(edu, _i, dragHandle) => {
                  const updateEdu = (patch: Partial<EducationItem>) =>
                    onUpdateDocument((doc) => ({
                      ...doc,
                      education: doc.education.map((item) =>
                        item.id === edu.id ? { ...item, ...patch } : item
                      ),
                    }));

                  return (
                    <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            {...dragHandle.attributes}
                            {...dragHandle.listeners}
                            className="cursor-grab text-[var(--text-muted)]"
                            aria-label="Перетащить образование"
                          >
                            <DotsSixVertical size={15} />
                          </button>
                          <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {edu.institution || "Вуз"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateEdu({ visible: !edu.visible })}
                            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] cursor-pointer"
                          >
                            {edu.visible ? <Eye size={14} /> : <EyeSlash size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDocument((doc) => ({
                                ...doc,
                                education: doc.education.filter((i) => i.id !== edu.id),
                              }))
                            }
                            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                          >
                            <Trash size={14} />
                          </button>
                        </div>
                      </div>
                      <input
                        value={edu.institution}
                        placeholder="Учебное заведение"
                        onChange={(e) => updateEdu({ institution: e.target.value })}
                        className={INPUT_CLASS}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={edu.degree}
                          placeholder="Степень (Магистр)"
                          onChange={(e) => updateEdu({ degree: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <input
                          value={edu.field}
                          placeholder="Специальность"
                          onChange={(e) => updateEdu({ field: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={edu.startDate}
                          placeholder="Год начала"
                          onChange={(e) => updateEdu({ startDate: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <input
                          value={edu.endDate}
                          placeholder="Год окончания"
                          onChange={(e) => updateEdu({ endDate: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  );
                }}
              />
            </div>

            {/* Курсы и сертификаты */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Курсы и сертификаты ({document.courses.length})
                </span>
                <Button size="sm" variant="secondary" onClick={addCourse}>
                  <Plus size={13} />
                  <span>Добавить</span>
                </Button>
              </div>

              <SortableCardList
                items={document.courses}
                onReorder={(next) =>
                  onUpdateDocument((doc) => ({ ...doc, courses: next }))
                }
                renderItem={(crs, _i, dragHandle) => {
                  const updateCrs = (patch: Partial<CourseItem>) =>
                    onUpdateDocument((doc) => ({
                      ...doc,
                      courses: doc.courses.map((item) =>
                        item.id === crs.id ? { ...item, ...patch } : item
                      ),
                    }));

                  return (
                    <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <button
                            type="button"
                            {...dragHandle.attributes}
                            {...dragHandle.listeners}
                            className="cursor-grab text-[var(--text-muted)]"
                          >
                            <DotsSixVertical size={15} />
                          </button>
                          <span className="truncate text-xs font-semibold">
                            {crs.title || "Курс"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDocument((doc) => ({
                              ...doc,
                              courses: doc.courses.filter((i) => i.id !== crs.id),
                            }))
                          }
                          className="flex h-7 w-7 items-center justify-center text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                      <input
                        value={crs.title}
                        placeholder="Название курса"
                        onChange={(e) => updateCrs({ title: e.target.value })}
                        className={INPUT_CLASS}
                      />
                      <div className="grid grid-cols-[1fr_76px] gap-2">
                        <input
                          value={crs.provider}
                          placeholder="Организация"
                          onChange={(e) => updateCrs({ provider: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <input
                          value={crs.year}
                          placeholder="Год"
                          onChange={(e) => updateCrs({ year: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <input
                        value={crs.credentialUrl ?? ""}
                        placeholder="Ссылка или ID сертификата (опц.)"
                        onChange={(e) => updateCrs({ credentialUrl: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  );
                }}
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Категории навыков ({document.skills.length})
                </span>
                <Button size="sm" variant="secondary" onClick={addSkillGroup}>
                  <Plus size={13} />
                  <span>Категория</span>
                </Button>
              </div>

              <SortableCardList
                items={document.skills}
                onReorder={(next) =>
                  onUpdateDocument((doc) => ({ ...doc, skills: next }))
                }
                renderItem={(grp, _i, dragHandle) => {
                  const draft = skillDraftByGroup[grp.id] ?? "";
                  const addSkill = () => {
                    const clean = draft.trim();
                    if (!clean) return;
                    onUpdateDocument((doc) => ({
                      ...doc,
                      skills: doc.skills.map((g) =>
                        g.id === grp.id
                          ? {
                              ...g,
                              items: [
                                ...g.items,
                                { id: generateId("sk"), name: clean, level: 4 },
                              ],
                            }
                          : g
                      ),
                    }));
                    setSkillDraftByGroup((prev) => ({ ...prev, [grp.id]: "" }));
                  };

                  return (
                    <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          {...dragHandle.attributes}
                          {...dragHandle.listeners}
                          className="cursor-grab text-[var(--text-muted)]"
                        >
                          <DotsSixVertical size={15} />
                        </button>
                        <input
                          value={grp.category}
                          onChange={(e) =>
                            onUpdateDocument((doc) => ({
                              ...doc,
                              skills: doc.skills.map((g) =>
                                g.id === grp.id ? { ...g, category: e.target.value } : g
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDocument((doc) => ({
                              ...doc,
                              skills: doc.skills.filter((g) => g.id !== grp.id),
                            }))
                          }
                          className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                        >
                          <Trash size={14} />
                        </button>
                      </div>

                      <div className="space-y-1">
                        {grp.items.map((sk) => (
                          <div
                            key={sk.id}
                            className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1"
                          >
                            <span className="truncate text-xs text-[var(--text-primary)]">
                              {sk.name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <select
                                value={String(sk.level ?? 4)}
                                onChange={(e) =>
                                  onUpdateDocument((doc) => ({
                                    ...doc,
                                    skills: doc.skills.map((g) =>
                                      g.id === grp.id
                                        ? {
                                            ...g,
                                            items: g.items.map((it) =>
                                              it.id === sk.id
                                                ? {
                                                    ...it,
                                                    level: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                                                  }
                                                : it
                                            ),
                                          }
                                        : g
                                    ),
                                  }))
                                }
                                className="h-6 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1 font-mono text-[10px]"
                                aria-label={`Уровень навыка ${sk.name}`}
                              >
                                <option value="1">1/5</option>
                                <option value="2">2/5</option>
                                <option value="3">3/5</option>
                                <option value="4">4/5</option>
                                <option value="5">5/5</option>
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateDocument((doc) => ({
                                    ...doc,
                                    skills: doc.skills.map((g) =>
                                      g.id === grp.id
                                        ? {
                                            ...g,
                                            items: g.items.filter((it) => it.id !== sk.id),
                                          }
                                        : g
                                    ),
                                  }))
                                }
                                className="text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          value={draft}
                          onChange={(e) =>
                            setSkillDraftByGroup((prev) => ({
                              ...prev,
                              [grp.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addSkill();
                            }
                          }}
                          placeholder="Добавить навык и Enter..."
                          className={INPUT_CLASS}
                        />
                        <Button size="sm" variant="secondary" onClick={addSkill}>
                          <Plus size={13} />
                        </Button>
                      </div>
                    </div>
                  );
                }}
              />
            </div>

            {/* Языки */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Языки ({document.languages.length})
                </span>
                <Button size="sm" variant="secondary" onClick={addLanguage}>
                  <Plus size={13} />
                  <span>Язык</span>
                </Button>
              </div>
              {document.languages.map((lang) => (
                <div key={lang.id} className="flex items-center gap-1.5">
                  <input
                    value={lang.language}
                    onChange={(e) =>
                      onUpdateDocument((doc) => ({
                        ...doc,
                        languages: doc.languages.map((l) =>
                          l.id === lang.id ? { ...l, language: e.target.value } : l
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <select
                    value={lang.level}
                    onChange={(e) =>
                      onUpdateDocument((doc) => ({
                        ...doc,
                        languages: doc.languages.map((l) =>
                          l.id === lang.id
                            ? { ...l, level: e.target.value as LanguageItem["level"] }
                            : l
                        ),
                      }))
                    }
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono text-xs"
                  >
                    {(["A1", "A2", "B1", "B2", "C1", "C2", "Native"] as const).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDocument((doc) => ({
                        ...doc,
                        languages: doc.languages.filter((l) => l.id !== lang.id),
                      }))
                    }
                    className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            {/* Проекты */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Проекты ({document.projects.length})
                </span>
                <Button size="sm" variant="secondary" onClick={addProject}>
                  <Plus size={13} />
                  <span>Проект</span>
                </Button>
              </div>

              <SortableCardList
                items={document.projects}
                onReorder={(next) =>
                  onUpdateDocument((doc) => ({ ...doc, projects: next }))
                }
                renderItem={(prj, _i, dragHandle) => {
                  const updatePrj = (patch: Partial<ProjectItem>) =>
                    onUpdateDocument((doc) => ({
                      ...doc,
                      projects: doc.projects.map((item) =>
                        item.id === prj.id ? { ...item, ...patch } : item
                      ),
                    }));

                  return (
                    <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <button
                            type="button"
                            {...dragHandle.attributes}
                            {...dragHandle.listeners}
                            className="cursor-grab text-[var(--text-muted)]"
                          >
                            <DotsSixVertical size={15} />
                          </button>
                          <span className="truncate text-xs font-semibold">
                            {prj.title || "Проект"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updatePrj({ visible: !prj.visible })}
                            className="flex h-7 w-7 items-center justify-center text-[var(--text-secondary)] cursor-pointer"
                          >
                            {prj.visible ? <Eye size={14} /> : <EyeSlash size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDocument((doc) => ({
                                ...doc,
                                projects: doc.projects.filter((i) => i.id !== prj.id),
                              }))
                            }
                            className="flex h-7 w-7 items-center justify-center text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                          >
                            <Trash size={14} />
                          </button>
                        </div>
                      </div>

                      <input
                        value={prj.title}
                        placeholder="Название проекта"
                        onChange={(e) => updatePrj({ title: e.target.value })}
                        className={INPUT_CLASS}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={prj.role}
                          placeholder="Роль"
                          onChange={(e) => updatePrj({ role: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <input
                          value={prj.period}
                          placeholder="Период"
                          onChange={(e) => updatePrj({ period: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={prj.description}
                        placeholder="Краткое описание и результат..."
                        onChange={(e) => updatePrj({ description: e.target.value })}
                        className={TEXTAREA_CLASS}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={prj.demoUrl ?? ""}
                          placeholder="Demo URL"
                          onChange={(e) => updatePrj({ demoUrl: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <input
                          value={prj.repoUrl ?? ""}
                          placeholder="GitHub / Repo URL"
                          onChange={(e) => updatePrj({ repoUrl: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <TagChipsEditor
                        tags={prj.stack}
                        placeholder="Стек проекта + Enter..."
                        onChange={(next) => updatePrj({ stack: next })}
                      />

                      {/* Обложка для портфолио */}
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <ImageIcon size={14} className="shrink-0 text-[var(--text-muted)]" />
                          <span className="truncate text-[11px] text-[var(--text-secondary)]">
                            {prj.coverImageDataUrl ? "Обложка загружена" : "Обложка для портфолио"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <label className="cursor-pointer rounded bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-medium hover:bg-[var(--border-subtle)]">
                            <span>{prj.coverImageDataUrl ? "Заменить" : "Выбрать"}</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const dataUrl = await compressCoverImage(file);
                                updatePrj({ coverImageDataUrl: dataUrl });
                              }}
                            />
                          </label>
                          {prj.coverImageDataUrl && (
                            <button
                              type="button"
                              onClick={() => updatePrj({ coverImageDataUrl: null })}
                              className="text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
            </div>

            {/* Рекомендации */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Рекомендации ({document.recommendations.length})
                </span>
                <Button size="sm" variant="secondary" onClick={addRecommendation}>
                  <Plus size={13} />
                  <span>Добавить</span>
                </Button>
              </div>

              <SortableCardList
                items={document.recommendations}
                onReorder={(next) =>
                  onUpdateDocument((doc) => ({ ...doc, recommendations: next }))
                }
                renderItem={(rec, _i, dragHandle) => {
                  const updateRec = (patch: Partial<RecommendationItem>) =>
                    onUpdateDocument((doc) => ({
                      ...doc,
                      recommendations: doc.recommendations.map((item) =>
                        item.id === rec.id ? { ...item, ...patch } : item
                      ),
                    }));

                  return (
                    <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <button
                            type="button"
                            {...dragHandle.attributes}
                            {...dragHandle.listeners}
                            className="cursor-grab text-[var(--text-muted)]"
                          >
                            <DotsSixVertical size={15} />
                          </button>
                          <span className="truncate text-xs font-semibold">
                            {rec.authorName || "Автор"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDocument((doc) => ({
                              ...doc,
                              recommendations: doc.recommendations.filter(
                                (i) => i.id !== rec.id
                              ),
                            }))
                          }
                          className="text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                      <input
                        value={rec.authorName}
                        placeholder="ФИО автора"
                        onChange={(e) => updateRec({ authorName: e.target.value })}
                        className={INPUT_CLASS}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={rec.authorRole}
                          placeholder="Должность"
                          onChange={(e) => updateRec({ authorRole: e.target.value })}
                          className={INPUT_CLASS}
                        />
                        <input
                          value={rec.company}
                          placeholder="Компания"
                          onChange={(e) => updateRec({ company: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={rec.quote}
                        placeholder="Текст рекомендации..."
                        onChange={(e) => updateRec({ quote: e.target.value })}
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  );
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Нижняя навигация Назад / Далее */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
        <Button
          size="sm"
          variant="ghost"
          disabled={step <= 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          <CaretLeft size={14} />
          <span>Назад</span>
        </Button>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Шаг {step} / {STEPS.length}
        </span>
        <Button
          size="sm"
          variant="secondary"
          disabled={step >= STEPS.length}
          onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
        >
          <span>Далее</span>
          <CaretRight size={14} />
        </Button>
      </div>

      <PhotoCropModal
        open={photoModalOpen}
        photo={document.personal.photo}
        onClose={() => setPhotoModalOpen(false)}
        onSave={(nextPhoto) => updatePersonal({ photo: nextPhoto })}
      />
    </div>
  );
}
