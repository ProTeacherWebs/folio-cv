"use client";

import * as React from "react";
import {
  CaretDown,
  CaretUp,
  Check,
  DotsSixVertical,
  Eye,
  EyeSlash,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import type {
  CustomSectionItem,
  ResumeDocument,
  ResumeTemplateId,
  SectionConfig,
} from "@/types/folio";
import { createDefaultSections } from "@/lib/resume/defaults";
import { cn, generateId } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { SortableCardList } from "@/components/editor/SortableCardList";

interface SectionSortableListProps {
  document: ResumeDocument;
  templateId: ResumeTemplateId;
  onUpdateDocument: (updater: (doc: ResumeDocument) => ResumeDocument) => void;
  onToggleSection: (sectionId: string) => void;
}

export function SectionSortableList({
  document,
  templateId,
  onUpdateDocument,
  onToggleSection,
}: SectionSortableListProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [titleDraft, setTitleDraft] = React.useState("");
  const [expandedCustomId, setExpandedCustomId] = React.useState<string | null>(null);
  const [newCustomTitle, setNewCustomTitle] = React.useState("");

  const orderedSections = React.useMemo(
    () => [...document.sections].sort((a, b) => a.order - b.order),
    [document.sections]
  );

  const isTwoColWithSidebar = templateId === "corporate" || templateId === "creative";

  const missingDefaults = React.useMemo(() => {
    const existingTypes = new Set(document.sections.map((s) => s.type));
    return createDefaultSections().filter((def) => !existingTypes.has(def.type));
  }, [document.sections]);

  const updateSections = (nextSections: SectionConfig[]) => {
    const normalized = nextSections.map((s, idx) => ({ ...s, order: idx }));
    onUpdateDocument((doc) => ({ ...doc, sections: normalized }));
  };

  const commitRename = (sectionId: string) => {
    const clean = titleDraft.trim();
    if (clean) {
      updateSections(
        orderedSections.map((s) =>
          s.id === sectionId ? { ...s, title: clean } : s
        )
      );
    }
    setEditingId(null);
  };

  const handleAddCustomSection = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newCustomTitle.trim() || "Дополнительно";
    const newSec: SectionConfig = {
      id: generateId("sec-custom"),
      type: "custom",
      title,
      visible: true,
      order: orderedSections.length,
      columnHint: "main",
      customItems: [
        {
          id: generateId("citem"),
          heading: "Заголовок записи",
          subheading: "",
          period: "",
          description: "Опишите публикацию, достижение или выступление...",
        },
      ],
    };
    updateSections([...orderedSections, newSec]);
    setNewCustomTitle("");
    setExpandedCustomId(newSec.id);
  };

  const handleRestoreStandard = (def: SectionConfig) => {
    updateSections([
      ...orderedSections,
      { ...def, visible: true, order: orderedSections.length },
    ]);
  };

  const updateCustomItems = (
    sectionId: string,
    updater: (items: CustomSectionItem[]) => CustomSectionItem[]
  ) => {
    updateSections(
      orderedSections.map((s) =>
        s.id === sectionId
          ? { ...s, customItems: updater(s.customItems ?? []) }
          : s
      )
    );
  };

  return (
    <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-3 text-xs">
      <p className="px-1 text-[11px] text-[var(--text-secondary)]">
        Перетаскивайте разделы за левую ручку, переименовывайте, скрывайте без потери данных или добавляйте свои блоки.
      </p>

      <SortableCardList
        items={orderedSections}
        onReorder={updateSections}
        className="space-y-2"
        renderItem={(sec, _idx, dragHandle) => {
          const isEditing = editingId === sec.id;
          const isExpanded = expandedCustomId === sec.id;
          const column = sec.columnHint ?? "main";

          return (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
              <div className="flex min-h-[44px] items-center justify-between gap-1.5 px-2.5 py-1.5">
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <button
                    type="button"
                    {...dragHandle.attributes}
                    {...dragHandle.listeners}
                    className="flex h-7 w-6 shrink-0 cursor-grab items-center justify-center text-[var(--text-muted)] active:cursor-grabbing"
                    aria-label={`Перетащить раздел ${sec.title}`}
                  >
                    <DotsSixVertical size={15} />
                  </button>

                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-1">
                      <input
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename(sec.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                        className="h-7 flex-1 rounded border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(sec.id)}
                        className="flex h-7 w-7 items-center justify-center rounded bg-[var(--accent-primary)] text-white cursor-pointer"
                        aria-label="Сохранить название"
                      >
                        <Check size={13} />
                      </button>
                    </div>
                  ) : (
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
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  {isTwoColWithSidebar && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSections(
                          orderedSections.map((s) =>
                            s.id === sec.id
                              ? { ...s, columnHint: column === "main" ? "side" : "main" }
                              : s
                          )
                        )
                      }
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] cursor-pointer"
                      title="Переключить колонку (Основная / Сайдбар)"
                    >
                      {column === "side" ? "Сайд" : "Осн"}
                    </button>
                  )}

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setTitleDraft(sec.title);
                        setEditingId(sec.id);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      title="Переименовать"
                      aria-label={`Переименовать ${sec.title}`}
                    >
                      <PencilSimple size={13} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleSection(sec.id)}
                    className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    title={sec.visible ? "Скрыть раздел" : "Показать раздел"}
                    aria-label={sec.visible ? `Скрыть ${sec.title}` : `Показать ${sec.title}`}
                  >
                    {sec.visible ? <Eye size={14} /> : <EyeSlash size={14} />}
                  </button>

                  {sec.type === "custom" && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCustomId(isExpanded ? null : sec.id)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      aria-label="Редактировать содержимое раздела"
                    >
                      {isExpanded ? <CaretUp size={13} /> : <CaretDown size={13} />}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      updateSections(orderedSections.filter((s) => s.id !== sec.id))
                    }
                    className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                    title="Удалить раздел"
                    aria-label={`Удалить раздел ${sec.title}`}
                  >
                    <Trash size={13} />
                  </button>
                </div>
              </div>

              {sec.type === "custom" && isExpanded && (
                <div className="space-y-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  {(sec.customItems ?? []).map((item) => (
                    <div
                      key={item.id}
                      className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2"
                    >
                      <div className="flex items-center gap-1">
                        <input
                          value={item.heading}
                          placeholder="Заголовок"
                          onChange={(e) =>
                            updateCustomItems(sec.id, (items) =>
                              items.map((it) =>
                                it.id === item.id ? { ...it, heading: e.target.value } : it
                              )
                            )
                          }
                          className="h-8 flex-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCustomItems(sec.id, (items) =>
                              items.filter((it) => it.id !== item.id)
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center text-[var(--text-muted)] hover:text-red-600 cursor-pointer"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          value={item.subheading ?? ""}
                          placeholder="Подзаголовок (опц.)"
                          onChange={(e) =>
                            updateCustomItems(sec.id, (items) =>
                              items.map((it) =>
                                it.id === item.id ? { ...it, subheading: e.target.value } : it
                              )
                            )
                          }
                          className="h-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                        />
                        <input
                          value={item.period ?? ""}
                          placeholder="Год / период"
                          onChange={(e) =>
                            updateCustomItems(sec.id, (items) =>
                              items.map((it) =>
                                it.id === item.id ? { ...it, period: e.target.value } : it
                              )
                            )
                          }
                          className="h-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={item.description}
                        placeholder="Описание..."
                        onChange={(e) =>
                          updateCustomItems(sec.id, (items) =>
                            items.map((it) =>
                              it.id === item.id ? { ...it, description: e.target.value } : it
                            )
                          )
                        }
                        className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-xs"
                      />
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    onClick={() =>
                      updateCustomItems(sec.id, (items) => [
                        ...items,
                        {
                          id: generateId("citem"),
                          heading: "Новая запись",
                          subheading: "",
                          period: "",
                          description: "",
                        },
                      ])
                    }
                  >
                    <Plus size={13} />
                    <span>Добавить запись в раздел</span>
                  </Button>
                </div>
              )}
            </div>
          );
        }}
      />

      {/* Добавить пользовательский раздел */}
      <form
        onSubmit={handleAddCustomSection}
        className="space-y-2 border-t border-[var(--border-subtle)] pt-3"
      >
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Добавить пользовательский раздел
        </div>
        <div className="flex gap-1.5">
          <input
            value={newCustomTitle}
            onChange={(e) => setNewCustomTitle(e.target.value)}
            placeholder="Например: Публикации, Доклады..."
            className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <Button type="submit" size="sm" variant="primary">
            <Plus size={14} weight="bold" />
            <span>Создать</span>
          </Button>
        </div>
      </form>

      {/* Возврат удалённых стандартных разделов */}
      {missingDefaults.length > 0 && (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Вернуть стандартный раздел
          </div>
          <div className="flex flex-wrap gap-1.5">
            {missingDefaults.map((def) => (
              <Button
                key={def.type}
                size="sm"
                variant="secondary"
                onClick={() => handleRestoreStandard(def)}
              >
                <Plus size={12} />
                <span>{def.title}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
