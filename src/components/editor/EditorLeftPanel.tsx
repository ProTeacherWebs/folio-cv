"use client";

import * as React from "react";
import type { ResumeDocument, ResumeTemplateId } from "@/types/folio";
import { StepWizard } from "@/components/editor/StepWizard";
import { SectionSortableList } from "@/components/editor/SectionSortableList";
import { cn } from "@/lib/utils";

interface EditorLeftPanelProps {
  document: ResumeDocument;
  templateId: ResumeTemplateId;
  onUpdateDocument: (updater: (doc: ResumeDocument) => ResumeDocument) => void;
  onToggleSection: (sectionId: string) => void;
}

export function EditorLeftPanel({
  document,
  templateId,
  onUpdateDocument,
  onToggleSection,
}: EditorLeftPanelProps) {
  const [tab, setTab] = React.useState<"wizard" | "sections">("wizard");

  const visibleCount = document.sections.filter((s) => s.visible).length;

  return (
    <aside className="flex h-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="grid grid-cols-2 gap-1 border-b border-[var(--border-subtle)] p-1.5">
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
          Разделы ({visibleCount}/{document.sections.length})
        </button>
      </div>

      {tab === "wizard" ? (
        <StepWizard document={document} onUpdateDocument={onUpdateDocument} />
      ) : (
        <SectionSortableList
          document={document}
          templateId={templateId}
          onUpdateDocument={onUpdateDocument}
          onToggleSection={onToggleSection}
        />
      )}
    </aside>
  );
}
