"use client";

import { create } from "zustand";
import type {
  LlmPreference,
  ResumeDocument,
  ResumeProject,
  ResumeThemeConfig,
} from "@/types/folio";
import { SAMPLE_PROJECTS } from "@/lib/mock/sample-resumes";
import { createEmptyProject } from "@/lib/resume/defaults";
import { generateId } from "@/lib/utils";

interface HistoryEntry {
  projectId: string;
  document: ResumeDocument;
  theme: ResumeThemeConfig;
  title: string;
}

interface EditorState {
  projects: ResumeProject[];
  activeProjectId: string | null;
  llmPreference: LlmPreference;
  highlightVacancy: boolean;
  autosaveStatus: "idle" | "saving" | "saved";
  lastSavedAt: string | null;
  past: HistoryEntry[];
  future: HistoryEntry[];

  setActiveProject: (id: string) => void;
  createProject: (title?: string) => ResumeProject;
  createFromSample: () => ResumeProject;
  duplicateProject: (id: string) => ResumeProject | null;
  renameProject: (id: string, title: string) => void;
  deleteProject: (id: string) => void;

  updateActiveDocument: (updater: (doc: ResumeDocument) => ResumeDocument) => void;
  updateActiveTheme: (patch: Partial<ResumeThemeConfig>) => void;
  toggleSectionVisibility: (sectionId: string) => void;

  setLlmPreference: (pref: LlmPreference) => void;
  toggleVacancyHighlight: (forced?: boolean) => void;
  undo: () => void;
  redo: () => void;
}

function cloneEntry(project: ResumeProject): HistoryEntry {
  return {
    projectId: project.id,
    document: structuredClone(project.document),
    theme: structuredClone(project.theme),
    title: project.title,
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  projects: SAMPLE_PROJECTS,
  activeProjectId: SAMPLE_PROJECTS[0]?.id ?? null,
  llmPreference: "auto",
  highlightVacancy: true,
  autosaveStatus: "saved",
  lastSavedAt: SAMPLE_PROJECTS[0]?.updatedAt ?? null,
  past: [],
  future: [],

  setActiveProject: (id) => {
    set({
      activeProjectId: id,
      past: [],
      future: [],
    });
  },

  createProject: (title) => {
    const project = createEmptyProject(title);
    set((state) => ({
      projects: [project, ...state.projects],
      activeProjectId: project.id,
      autosaveStatus: "saved",
      lastSavedAt: project.updatedAt,
    }));
    return project;
  },

  createFromSample: () => {
    const base = SAMPLE_PROJECTS[0];
    const now = new Date().toISOString();
    const copy: ResumeProject = {
      ...structuredClone(base),
      id: generateId("proj"),
      title: `${base.title} (копия)`,
      publishedSlug: null,
      publishedManageToken: null,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      projects: [copy, ...state.projects],
      activeProjectId: copy.id,
      autosaveStatus: "saved",
      lastSavedAt: now,
    }));
    return copy;
  },

  duplicateProject: (id) => {
    const source = get().projects.find((p) => p.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: ResumeProject = {
      ...structuredClone(source),
      id: generateId("proj"),
      title: `${source.title} (копия)`,
      publishedSlug: null,
      publishedManageToken: null,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      projects: [copy, ...state.projects],
      autosaveStatus: "saved",
      lastSavedAt: now,
    }));
    return copy;
  },

  renameProject: (id, title) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, title: trimmed, updatedAt: now } : p
      ),
      autosaveStatus: "saved",
      lastSavedAt: now,
    }));
  },

  deleteProject: (id) => {
    set((state) => {
      const next = state.projects.filter((p) => p.id !== id);
      const nextActive =
        state.activeProjectId === id ? (next[0]?.id ?? null) : state.activeProjectId;
      return {
        projects: next,
        activeProjectId: nextActive,
      };
    });
  },

  updateActiveDocument: (updater) => {
    const { projects, activeProjectId, past } = get();
    const current = projects.find((p) => p.id === activeProjectId);
    if (!current) return;

    const snapshot = cloneEntry(current);
    const now = new Date().toISOString();
    const updatedDoc = updater(structuredClone(current.document));

    set({
      projects: projects.map((p) =>
        p.id === current.id ? { ...p, document: updatedDoc, updatedAt: now } : p
      ),
      past: [...past.slice(-39), snapshot],
      future: [],
      autosaveStatus: "saved",
      lastSavedAt: now,
    });
  },

  updateActiveTheme: (patch) => {
    const { projects, activeProjectId, past } = get();
    const current = projects.find((p) => p.id === activeProjectId);
    if (!current) return;

    const snapshot = cloneEntry(current);
    const now = new Date().toISOString();
    const updatedTheme: ResumeThemeConfig = { ...current.theme, ...patch };

    set({
      projects: projects.map((p) =>
        p.id === current.id ? { ...p, theme: updatedTheme, updatedAt: now } : p
      ),
      past: [...past.slice(-39), snapshot],
      future: [],
      autosaveStatus: "saved",
      lastSavedAt: now,
    });
  },

  toggleSectionVisibility: (sectionId) => {
    get().updateActiveDocument((doc) => ({
      ...doc,
      sections: doc.sections.map((sec) =>
        sec.id === sectionId ? { ...sec, visible: !sec.visible } : sec
      ),
    }));
  },

  setLlmPreference: (pref) => set({ llmPreference: pref }),

  toggleVacancyHighlight: (forced) =>
    set((state) => ({
      highlightVacancy: typeof forced === "boolean" ? forced : !state.highlightVacancy,
    })),

  undo: () => {
    const { projects, activeProjectId, past, future } = get();
    const current = projects.find((p) => p.id === activeProjectId);
    if (!current || past.length === 0) return;

    const previous = past[past.length - 1];
    if (previous.projectId !== current.id) return;

    const currentEntry = cloneEntry(current);
    const now = new Date().toISOString();

    set({
      projects: projects.map((p) =>
        p.id === current.id
          ? {
              ...p,
              document: previous.document,
              theme: previous.theme,
              title: previous.title,
              updatedAt: now,
            }
          : p
      ),
      past: past.slice(0, -1),
      future: [currentEntry, ...future.slice(0, 39)],
      autosaveStatus: "saved",
      lastSavedAt: now,
    });
  },

  redo: () => {
    const { projects, activeProjectId, past, future } = get();
    const current = projects.find((p) => p.id === activeProjectId);
    if (!current || future.length === 0) return;

    const nextEntry = future[0];
    if (nextEntry.projectId !== current.id) return;

    const currentEntry = cloneEntry(current);
    const now = new Date().toISOString();

    set({
      projects: projects.map((p) =>
        p.id === current.id
          ? {
              ...p,
              document: nextEntry.document,
              theme: nextEntry.theme,
              title: nextEntry.title,
              updatedAt: now,
            }
          : p
      ),
      past: [...past.slice(-39), currentEntry],
      future: future.slice(1),
      autosaveStatus: "saved",
      lastSavedAt: now,
    });
  },
}));
