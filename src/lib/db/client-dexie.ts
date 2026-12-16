"use client";

import Dexie, { type EntityTable } from "dexie";
import type { AiLogEntry, ResumeProject, ResumeSnapshot } from "@/types/folio";
import { SAMPLE_PROJECTS } from "@/lib/mock/sample-resumes";
import { generateId } from "@/lib/utils";

class FolioCvDatabase extends Dexie {
  projects!: EntityTable<ResumeProject, "id">;
  snapshots!: EntityTable<ResumeSnapshot, "id">;
  aiLogs!: EntityTable<AiLogEntry, "id">;

  constructor() {
    super("FolioCvDatabase");
    this.version(1).stores({
      projects: "&id, updatedAt, parentProjectId, kind",
      snapshots: "&id, projectId, createdAt",
      aiLogs: "&id, projectId, createdAt",
    });
  }
}

let dbInstance: FolioCvDatabase | null = null;

export function getFolioDb(): FolioCvDatabase | null {
  if (typeof window === "undefined") return null;
  if (!dbInstance) {
    dbInstance = new FolioCvDatabase();
  }
  return dbInstance;
}

const SEED_FLAG_KEY = "foliocv_seeded_v1";

export async function seedDatabaseIfNeeded(db: FolioCvDatabase): Promise<void> {
  if (typeof window === "undefined") return;
  const alreadySeeded = window.localStorage.getItem(SEED_FLAG_KEY) === "1";
  if (alreadySeeded) return;

  const existingCount = await db.projects.count();
  if (existingCount === 0) {
    const clonedProjects = SAMPLE_PROJECTS.map((p) => structuredClone(p));
    const initialSnapshots: ResumeSnapshot[] = clonedProjects.map((p) => ({
      id: generateId("snap"),
      projectId: p.id,
      label: "Стартовая версия",
      trigger: "manual",
      document: structuredClone(p.document),
      theme: structuredClone(p.theme),
      createdAt: p.createdAt,
    }));

    await db.transaction("rw", db.projects, db.snapshots, async () => {
      await db.projects.bulkPut(clonedProjects);
      await db.snapshots.bulkPut(initialSnapshots);
    });
  }

  window.localStorage.setItem(SEED_FLAG_KEY, "1");
}

export async function dbListProjects(): Promise<ResumeProject[]> {
  const db = getFolioDb();
  if (!db) return [];
  await seedDatabaseIfNeeded(db);
  const items = await db.projects.toArray();
  return items.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function dbPutProject(project: ResumeProject): Promise<void> {
  const db = getFolioDb();
  if (!db) return;
  await db.projects.put(structuredClone(project));
}

export async function dbDeleteProjectCascade(projectId: string): Promise<void> {
  const db = getFolioDb();
  if (!db) return;
  await db.transaction("rw", db.projects, db.snapshots, db.aiLogs, async () => {
    await db.projects.delete(projectId);
    await db.snapshots.where("projectId").equals(projectId).delete();
    await db.aiLogs.where("projectId").equals(projectId).delete();
  });
}

export async function dbListSnapshots(projectId: string): Promise<ResumeSnapshot[]> {
  const db = getFolioDb();
  if (!db) return [];
  const list = await db.snapshots.where("projectId").equals(projectId).toArray();
  return list.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function dbPutSnapshot(snapshot: ResumeSnapshot): Promise<void> {
  const db = getFolioDb();
  if (!db) return;
  await db.snapshots.put(structuredClone(snapshot));
}

export async function dbDeleteSnapshot(snapshotId: string): Promise<void> {
  const db = getFolioDb();
  if (!db) return;
  await db.snapshots.delete(snapshotId);
}

export async function dbAddAiLog(entry: AiLogEntry): Promise<void> {
  const db = getFolioDb();
  if (!db) return;
  await db.aiLogs.put(structuredClone(entry));
}
