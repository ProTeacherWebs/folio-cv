"use client";

import type { LlmPreference } from "@/types/folio";

export interface UiPrefs {
  llmPreference: LlmPreference;
  highlightVacancy: boolean;
  previewZoom: number;
}

const STORAGE_KEY = "foliocv_ui_prefs_v1";

const DEFAULT_PREFS: UiPrefs = {
  llmPreference: "auto",
  highlightVacancy: true,
  previewZoom: 0.78,
};

export function loadUiPrefs(): UiPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UiPrefs>;
    return {
      llmPreference:
        parsed.llmPreference === "gemini" ||
        parsed.llmPreference === "groq" ||
        parsed.llmPreference === "auto"
          ? parsed.llmPreference
          : DEFAULT_PREFS.llmPreference,
      highlightVacancy:
        typeof parsed.highlightVacancy === "boolean"
          ? parsed.highlightVacancy
          : DEFAULT_PREFS.highlightVacancy,
      previewZoom:
        typeof parsed.previewZoom === "number" &&
        parsed.previewZoom >= 0.4 &&
        parsed.previewZoom <= 1.3
          ? parsed.previewZoom
          : DEFAULT_PREFS.previewZoom,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveUiPrefs(patch: Partial<UiPrefs>): void {
  if (typeof window === "undefined") return;
  try {
    const next = { ...loadUiPrefs(), ...patch };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Игнорируем ограничения квоты/приватного режима
  }
}
