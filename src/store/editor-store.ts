"use client";

import { create } from "zustand";
import type {
  LlmPreference,
  ResumeDocument,
  ResumeProject,
  ResumeSnapshot,
  ResumeThemeConfig,
} from "@/types/folio";
import {
  dbDeleteProjectCascade,
  dbDeleteSnapshot,
  dbListProjects,
  dbListSnapshots,
  dbPutProject,
  dbPutSnapshot,
} from "@/lib/db/client-dexie";
import { loadUiPrefs, saveUiPrefs } from "@/lib/db/ui-prefs";
import { SAMPLE_PROJECTS } from "@/lib/mock/sample-resumes";
import { createEmptyProject } from "@/lib/resume/defaults";
import { generateId } from "@/lib/utils";

interface HistoryEntry {
  projectId: string;
  document: ResumeDocument;
  theme: ResumeThemeConfig;
  title: string;
}

export interface CreateTailoredParams {
  company: string;
  position: string;
  vacancyText?: string;
  title?: string;
}

interface EditorState {
  hydrated: boolean;
  hydrating: boolean;
  projects: ResumeProject[];
  activeProjectId: string | null;
  snapshotsByProject: Record<string, ResumeSnapshot[]>;
  llmPreference: LlmPreference;
  highlightVacancy: boolean;
  previewZoom: number;
  autosaveStatus: "idle" | "saving" | "saved";
  lastSavedAt: string | null;
  past: HistoryEntry[];
  future: HistoryEntry[];

  hydrateFromDb: () => Promise<void>;
  setActiveProject: (id: string) => void;
  flushProjectPersist: (projectId: string) => Promise<void>;

  createProject: (title?: string) => Promise<ResumeProject>;
  createFromSample: () => Promise<ResumeProject>;
  duplicateProject: (id: string) => Promise<ResumeProject | null>;
  createTailoredVersion: (
    sourceId: string,
    params: CreateTailoredParams
  ) => Promise<ResumeProject | null>;
  renameProject: (id: string, title: string) => void;
  deleteProject: (id: string) => Promise<void>;

  updateActiveDocument: (updater: (doc: ResumeDocument) => ResumeDocument) => void;
  updateActiveTheme: (patch: Partial<ResumeThemeConfig>) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  applyAtomicUpdate: (
    projectId: string,
    updater: (doc: ResumeDocument) => ResumeDocument,
    snapshotLabel?: string
  ) => Promise<void>;

  loadSnapshots: (projectId: string) => Promise<void>;
  createSnapshot: (
    projectId: string,
    label: string,
    trigger?: ResumeSnapshot["trigger"]
  ) => Promise<ResumeSnapshot | null>;
  restoreSnapshot: (snapshotId: string) => Promise<boolean>;
  deleteSnapshot: (snapshotId: string, projectId: string) => Promise<void>;

  setLlmPreference: (pref: LlmPreference) => void;
  toggleVacancyHighlight: (forced?: boolean) => void;
  setPreviewZoom: (zoom: number) => void;
  undo: () => void;
  redo: () => void;
}

const persistTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingProjects = new Map<string, ResumeProject>();

function cloneEntry(project: ResumeProject): HistoryEntry {
  return {
    projectId: project.id,
    document: structuredClone(project.document),
    theme: structuredClone(project.theme),
    title: project.title,
  };
}

export const useEditorStore = create<EditorState>((set, get) => {
  const scheduleProjectPersist = (project: ResumeProject, delayMs = 450) => {
    pendingProjects.set(project.id, structuredClone(project));
    set({ autosaveStatus: "saving" });

    const existing = persistTimers.get(project.id);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      persistTimers.delete(project.id);
      const latest = pendingProjects.get(project.id);
      if (!latest) return;
      pendingProjects.delete(project.id);
      await dbPutProject(latest);
      if (pendingProjects.size === 0) {
        set({ autosaveStatus: "saved", lastSavedAt: latest.updatedAt });
      }
    }, delayMs);

    persistTimers.set(project.id, timer);
  };

  return {
    hydrated: false,
    hydrating: false,
    projects: [],
    activeProjectId: null,
    snapshotsByProject: {},
    llmPreference: "auto",
    highlightVacancy: true,
    previewZoom: 0.78,
    autosaveStatus: "saved",
    lastSavedAt: null,
    past: [],
    future: [],

    hydrateFromDb: async () => {
      if (get().hydrated || get().hydrating) return;
      set({ hydrating: true });
      const prefs = loadUiPrefs();

      try {
        const list = await dbListProjects();
        set({
          projects: list,
          activeProjectId: get().activeProjectId ?? list[0]?.id ?? null,
          llmPreference: prefs.llmPreference,
          highlightVacancy: prefs.highlightVacancy,
          previewZoom: prefs.previewZoom,
          autosaveStatus: "saved",
          lastSavedAt: list[0]?.updatedAt ?? null,
          hydrated: true,
          hydrating: false,
        });
      } catch {
        set({
          projects: SAMPLE_PROJECTS,
          activeProjectId: get().activeProjectId ?? SAMPLE_PROJECTS[0]?.id ?? null,
          llmPreference: prefs.llmPreference,
          highlightVacancy: prefs.highlightVacancy,
          previewZoom: prefs.previewZoom,
          hydrated: true,
          hydrating: false,
        });
      }
    },

    setActiveProject: (id) => {
      const prevId = get().activeProjectId;
      if (prevId && prevId !== id) {
        void get().flushProjectPersist(prevId);
      }
      set({
        activeProjectId: id,
        past: [],
        future: [],
      });
    },

    flushProjectPersist: async (projectId) => {
      const timer = persistTimers.get(projectId);
      if (timer) {
        clearTimeout(timer);
        persistTimers.delete(projectId);
      }
      const pending = pendingProjects.get(projectId);
      if (pending) {
        pendingProjects.delete(projectId);
        await dbPutProject(pending);
        set({ autosaveStatus: "saved", lastSavedAt: pending.updatedAt });
      }
    },

    createProject: async (title) => {
      const project = createEmptyProject(title);
      const initialSnapshot: ResumeSnapshot = {
        id: generateId("snap"),
        projectId: project.id,
        label: "Стартовая версия",
        trigger: "manual",
        document: structuredClone(project.document),
        theme: structuredClone(project.theme),
        createdAt: project.createdAt,
      };
      await dbPutProject(project);
      await dbPutSnapshot(initialSnapshot);

      set((state) => ({
        projects: [project, ...state.projects],
        activeProjectId: project.id,
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [project.id]: [initialSnapshot],
        },
        autosaveStatus: "saved",
        lastSavedAt: project.updatedAt,
      }));
      return project;
    },

    createFromSample: async () => {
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
      const initialSnapshot: ResumeSnapshot = {
        id: generateId("snap"),
        projectId: copy.id,
        label: "Создано из примера",
        trigger: "manual",
        document: structuredClone(copy.document),
        theme: structuredClone(copy.theme),
        createdAt: now,
      };
      await dbPutProject(copy);
      await dbPutSnapshot(initialSnapshot);

      set((state) => ({
        projects: [copy, ...state.projects],
        activeProjectId: copy.id,
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [copy.id]: [initialSnapshot],
        },
        autosaveStatus: "saved",
        lastSavedAt: now,
      }));
      return copy;
    },

    duplicateProject: async (id) => {
      await get().flushProjectPersist(id);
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
      const initialSnapshot: ResumeSnapshot = {
        id: generateId("snap"),
        projectId: copy.id,
        label: `Дубликат «${source.title}»`,
        trigger: "manual",
        document: structuredClone(copy.document),
        theme: structuredClone(copy.theme),
        createdAt: now,
      };
      await dbPutProject(copy);
      await dbPutSnapshot(initialSnapshot);

      set((state) => ({
        projects: [copy, ...state.projects],
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [copy.id]: [initialSnapshot],
        },
        autosaveStatus: "saved",
        lastSavedAt: now,
      }));
      return copy;
    },

    createTailoredVersion: async (sourceId, params) => {
      await get().flushProjectPersist(sourceId);
      const source = get().projects.find((p) => p.id === sourceId);
      if (!source) return null;

      const company = params.company.trim();
      const position = params.position.trim() || source.document.personal.targetRole;
      const parentId =
        source.kind === "base" ? source.id : (source.parentProjectId ?? source.id);
      const now = new Date().toISOString();

      const clonedDoc = structuredClone(source.document);
      clonedDoc.personal.targetRole = position;

      const tailored: ResumeProject = {
        ...structuredClone(source),
        id: generateId("proj"),
        title:
          params.title?.trim() ||
          `${source.document.personal.fullName} — под ${company}`,
        kind: "tailored",
        parentProjectId: parentId,
        vacancyMeta: {
          company,
          position,
          vacancyText: params.vacancyText?.trim() ?? "",
        },
        document: clonedDoc,
        publishedSlug: null,
        publishedManageToken: null,
        createdAt: now,
        updatedAt: now,
      };

      const initialSnapshot: ResumeSnapshot = {
        id: generateId("snap"),
        projectId: tailored.id,
        label: `Создана версия под ${company}`,
        trigger: "manual",
        document: structuredClone(tailored.document),
        theme: structuredClone(tailored.theme),
        createdAt: now,
      };

      await dbPutProject(tailored);
      await dbPutSnapshot(initialSnapshot);

      set((state) => ({
        projects: [tailored, ...state.projects],
        activeProjectId: tailored.id,
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [tailored.id]: [initialSnapshot],
        },
        autosaveStatus: "saved",
        lastSavedAt: now,
      }));

      return tailored;
    },

    renameProject: (id, title) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      let updatedTarget: ResumeProject | null = null;
      set((state) => ({
        projects: state.projects.map((p) => {
          if (p.id !== id) return p;
          updatedTarget = { ...p, title: trimmed, updatedAt: now };
          return updatedTarget;
        }),
      }));
      if (updatedTarget) {
        scheduleProjectPersist(updatedTarget, 200);
      }
    },

    deleteProject: async (id) => {
      const timer = persistTimers.get(id);
      if (timer) {
        clearTimeout(timer);
        persistTimers.delete(id);
      }
      pendingProjects.delete(id);
      await dbDeleteProjectCascade(id);

      set((state) => {
        const next = state.projects.filter((p) => p.id !== id);
        const nextActive =
          state.activeProjectId === id ? (next[0]?.id ?? null) : state.activeProjectId;
        const nextSnaps = { ...state.snapshotsByProject };
        delete nextSnaps[id];
        return {
          projects: next,
          activeProjectId: nextActive,
          snapshotsByProject: nextSnaps,
        };
      });
    },

    updateActiveDocument: (updater) => {
      const { projects, activeProjectId, past } = get();
      const current = projects.find((p) => p.id === activeProjectId);
      if (!current) return;

      const snapshot = cloneEntry(current);
      const now = new Date().toISOString();
      const updatedProject: ResumeProject = {
        ...current,
        document: updater(structuredClone(current.document)),
        updatedAt: now,
      };

      set({
        projects: projects.map((p) => (p.id === current.id ? updatedProject : p)),
        past: [...past.slice(-39), snapshot],
        future: [],
      });
      scheduleProjectPersist(updatedProject);
    },

    updateActiveTheme: (patch) => {
      const { projects, activeProjectId, past } = get();
      const current = projects.find((p) => p.id === activeProjectId);
      if (!current) return;

      const snapshot = cloneEntry(current);
      const now = new Date().toISOString();
      const updatedProject: ResumeProject = {
        ...current,
        theme: { ...current.theme, ...patch },
        updatedAt: now,
      };

      set({
        projects: projects.map((p) => (p.id === current.id ? updatedProject : p)),
        past: [...past.slice(-39), snapshot],
        future: [],
      });
      scheduleProjectPersist(updatedProject);
    },

    toggleSectionVisibility: (sectionId) => {
      get().updateActiveDocument((doc) => ({
        ...doc,
        sections: doc.sections.map((sec) =>
          sec.id === sectionId ? { ...sec, visible: !sec.visible } : sec
        ),
      }));
    },

    applyAtomicUpdate: async (projectId, updater, snapshotLabel) => {
      await get().flushProjectPersist(projectId);
      const current = get().projects.find((p) => p.id === projectId);
      if (!current) return;

      if (snapshotLabel) {
        await get().createSnapshot(projectId, snapshotLabel, "ai_before");
      }

      const historySnapshot = cloneEntry(current);
      const now = new Date().toISOString();
      const updatedProject: ResumeProject = {
        ...current,
        document: updater(structuredClone(current.document)),
        updatedAt: now,
      };

      await dbPutProject(updatedProject);
      set((state) => ({
        projects: state.projects.map((p) => (p.id === projectId ? updatedProject : p)),
        past: [...state.past.slice(-39), historySnapshot],
        future: [],
        autosaveStatus: "saved",
        lastSavedAt: now,
      }));
    },

    loadSnapshots: async (projectId) => {
      const list = await dbListSnapshots(projectId);
      set((state) => ({
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [projectId]: list,
        },
      }));
    },

    createSnapshot: async (projectId, label, trigger = "manual") => {
      await get().flushProjectPersist(projectId);
      const project = get().projects.find((p) => p.id === projectId);
      if (!project) return null;

      const now = new Date().toISOString();
      const snapshot: ResumeSnapshot = {
        id: generateId("snap"),
        projectId,
        label: label.trim() || "Контрольная точка",
        trigger,
        document: structuredClone(project.document),
        theme: structuredClone(project.theme),
        createdAt: now,
      };

      await dbPutSnapshot(snapshot);
      set((state) => ({
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [projectId]: [snapshot, ...(state.snapshotsByProject[projectId] ?? [])],
        },
      }));
      return snapshot;
    },

    restoreSnapshot: async (snapshotId) => {
      const { snapshotsByProject, projects, past } = get();
      let targetSnap: ResumeSnapshot | undefined;
      for (const list of Object.values(snapshotsByProject)) {
        targetSnap = list.find((s) => s.id === snapshotId);
        if (targetSnap) break;
      }
      if (!targetSnap) return false;

      const project = projects.find((p) => p.id === targetSnap.projectId);
      if (!project) return false;

      await get().flushProjectPersist(project.id);

      const protectiveSnap: ResumeSnapshot = {
        id: generateId("snap"),
        projectId: project.id,
        label: "Автоснимок перед восстановлением",
        trigger: "autosave",
        document: structuredClone(project.document),
        theme: structuredClone(project.theme),
        createdAt: new Date().toISOString(),
      };
      await dbPutSnapshot(protectiveSnap);

      const historyEntry = cloneEntry(project);
      const now = new Date().toISOString();
      const restoredProject: ResumeProject = {
        ...project,
        document: structuredClone(targetSnap.document),
        theme: structuredClone(targetSnap.theme),
        updatedAt: now,
      };

      await dbPutProject(restoredProject);

      set((state) => ({
        projects: state.projects.map((p) => (p.id === project.id ? restoredProject : p)),
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [project.id]: [
            protectiveSnap,
            ...(state.snapshotsByProject[project.id] ?? []),
          ],
        },
        past: [...past.slice(-39), historyEntry],
        future: [],
        autosaveStatus: "saved",
        lastSavedAt: now,
      }));
      return true;
    },

    deleteSnapshot: async (snapshotId, projectId) => {
      await dbDeleteSnapshot(snapshotId);
      set((state) => ({
        snapshotsByProject: {
          ...state.snapshotsByProject,
          [projectId]: (state.snapshotsByProject[projectId] ?? []).filter(
            (s) => s.id !== snapshotId
          ),
        },
      }));
    },

    setLlmPreference: (pref) => {
      saveUiPrefs({ llmPreference: pref });
      set({ llmPreference: pref });
    },

    toggleVacancyHighlight: (forced) =>
      set((state) => {
        const next = typeof forced === "boolean" ? forced : !state.highlightVacancy;
        saveUiPrefs({ highlightVacancy: next });
        return { highlightVacancy: next };
      }),

    setPreviewZoom: (zoom) => {
      const clamped = Math.min(1.2, Math.max(0.45, Number(zoom.toFixed(2))));
      saveUiPrefs({ previewZoom: clamped });
      set({ previewZoom: clamped });
    },

    undo: () => {
      const { projects, activeProjectId, past, future } = get();
      const current = projects.find((p) => p.id === activeProjectId);
      if (!current || past.length === 0) return;

      const previous = past[past.length - 1];
      if (previous.projectId !== current.id) return;

      const currentEntry = cloneEntry(current);
      const now = new Date().toISOString();
      const updated: ResumeProject = {
        ...current,
        document: previous.document,
        theme: previous.theme,
        title: previous.title,
        updatedAt: now,
      };

      set({
        projects: projects.map((p) => (p.id === current.id ? updated : p)),
        past: past.slice(0, -1),
        future: [currentEntry, ...future.slice(0, 39)],
      });
      scheduleProjectPersist(updated, 150);
    },

    redo: () => {
      const { projects, activeProjectId, past, future } = get();
      const current = projects.find((p) => p.id === activeProjectId);
      if (!current || future.length === 0) return;

      const nextEntry = future[0];
      if (nextEntry.projectId !== current.id) return;

      const currentEntry = cloneEntry(current);
      const now = new Date().toISOString();
      const updated: ResumeProject = {
        ...current,
        document: nextEntry.document,
        theme: nextEntry.theme,
        title: nextEntry.title,
        updatedAt: now,
      };

      set({
        projects: projects.map((p) => (p.id === current.id ? updated : p)),
        past: [...past.slice(-39), currentEntry],
        future: future.slice(1),
      });
      scheduleProjectPersist(updated, 150);
    },
  };
});
