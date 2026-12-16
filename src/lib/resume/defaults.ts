import type {
  FontPairId,
  PortfolioConfig,
  ResumeDocument,
  ResumeProject,
  ResumeTemplateId,
  ResumeThemeConfig,
  SectionConfig,
} from "@/types/folio";
import { generateId } from "@/lib/utils";

export interface ResumeTemplateMeta {
  id: ResumeTemplateId;
  name: string;
  tagline: string;
  layoutKind: "1-col" | "2-col-left-meta" | "2-col-right-side" | "2-col-sidebar" | "1-col-modular";
  recommendedFontPair: FontPairId;
}

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: "classic",
    name: "Классический",
    tagline: "1 колонка, антиква и строгие горизонтальные линии",
    layoutKind: "1-col",
    recommendedFontPair: "ptserif-manrope",
  },
  {
    id: "minimal",
    name: "Минималистичный",
    tagline: "Швейцарская сетка 28/72: даты слева, контент справа",
    layoutKind: "2-col-left-meta",
    recommendedFontPair: "manrope-ibm",
  },
  {
    id: "corporate",
    name: "Корпоративный",
    tagline: "Акцентный верхний баннер + правый сайдбар навыков",
    layoutKind: "2-col-right-side",
    recommendedFontPair: "ibm-mono",
  },
  {
    id: "creative",
    name: "Креативный",
    tagline: "Тонированная боковая панель с фото и шкалами",
    layoutKind: "2-col-sidebar",
    recommendedFontPair: "lora-golos",
  },
  {
    id: "tech",
    name: "Технологичный",
    tagline: "Инженерная сетка с моноширинными метаданными и стеком",
    layoutKind: "1-col-modular",
    recommendedFontPair: "onest-mono",
  },
];

export interface ColorPalettePreset {
  id: string;
  name: string;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  mutedColor: string;
}

export const COLOR_PALETTES: ColorPalettePreset[] = [
  {
    id: "cobalt-ink",
    name: "Кобальт и чернила",
    primaryColor: "#111827",
    accentColor: "#1D4ED8",
    textColor: "#16181D",
    mutedColor: "#525763",
  },
  {
    id: "graphite-mono",
    name: "Графитовый монохром",
    primaryColor: "#18181B",
    accentColor: "#3F3F46",
    textColor: "#18181B",
    mutedColor: "#52525B",
  },
  {
    id: "terracotta-warm",
    name: "Терракота и эспрессо",
    primaryColor: "#29201B",
    accentColor: "#B45309",
    textColor: "#1F1A17",
    mutedColor: "#6B5E55",
  },
  {
    id: "emerald-slate",
    name: "Изумруд и сланец",
    primaryColor: "#0F2924",
    accentColor: "#0F766E",
    textColor: "#14201D",
    mutedColor: "#4B5E59",
  },
  {
    id: "burgundy-editorial",
    name: "Бордо и антрацит",
    primaryColor: "#261419",
    accentColor: "#9F1239",
    textColor: "#191517",
    mutedColor: "#5B5054",
  },
  {
    id: "engineering-slate",
    name: "Инженерный сланец",
    primaryColor: "#0F172A",
    accentColor: "#0369A1",
    textColor: "#0F172A",
    mutedColor: "#475569",
  },
];

export const PAGE_BACKGROUNDS = [
  { id: "pure-white", name: "Чистая бумага", hex: "#FFFFFF" },
  { id: "warm-ivory", name: "Тёплый хлопок", hex: "#FAF8F4" },
  { id: "mineral-mist", name: "Минеральный", hex: "#F4F6F8" },
] as const;

export interface FontPairSpec {
  id: FontPairId;
  name: string;
  description: string;
  headingFamily: string;
  bodyFamily: string;
  monoFamily: string;
}

export const FONT_PAIRS: FontPairSpec[] = [
  {
    id: "manrope-ibm",
    name: "Manrope + IBM Plex",
    description: "Современный гротеск и техническая ясность",
    headingFamily: '"ManropeResume", "OnestResume", sans-serif',
    bodyFamily: '"IBMPlexSansResume", system-ui, sans-serif',
    monoFamily: '"JetBrainsMonoResume", monospace',
  },
  {
    id: "ptserif-manrope",
    name: "PT Serif + Manrope",
    description: "Классическая редакционная антиква с чистым текстом",
    headingFamily: '"PTSerifResume", Georgia, serif',
    bodyFamily: '"ManropeResume", "GolosTextResume", sans-serif',
    monoFamily: '"JetBrainsMonoResume", monospace',
  },
  {
    id: "lora-golos",
    name: "Lora + Golos Text",
    description: "Выразительная книжная пара для креативных ролей",
    headingFamily: '"LoraResume", Georgia, serif',
    bodyFamily: '"GolosTextResume", sans-serif',
    monoFamily: '"JetBrainsMonoResume", monospace',
  },
  {
    id: "ibm-mono",
    name: "IBM Plex + Mono",
    description: "Корпоративная точность и аккуратные метрики",
    headingFamily: '"IBMPlexSansResume", sans-serif',
    bodyFamily: '"IBMPlexSansResume", sans-serif',
    monoFamily: '"JetBrainsMonoResume", monospace',
  },
  {
    id: "onest-mono",
    name: "Onest + JetBrains Mono",
    description: "Технологичная геометрия для IT и продукта",
    headingFamily: '"OnestResume", sans-serif',
    bodyFamily: '"OnestResume", sans-serif',
    monoFamily: '"JetBrainsMonoResume", monospace',
  },
];

export function createDefaultSections(): SectionConfig[] {
  return [
    { id: "sec-summary", type: "summary", title: "О себе", visible: true, order: 0, columnHint: "main" },
    { id: "sec-experience", type: "experience", title: "Опыт работы", visible: true, order: 1, columnHint: "main" },
    { id: "sec-projects", type: "projects", title: "Проекты", visible: true, order: 2, columnHint: "main" },
    { id: "sec-skills", type: "skills", title: "Навыки", visible: true, order: 3, columnHint: "side" },
    { id: "sec-education", type: "education", title: "Образование", visible: true, order: 4, columnHint: "side" },
    { id: "sec-courses", type: "courses", title: "Курсы и сертификаты", visible: true, order: 5, columnHint: "side" },
    { id: "sec-languages", type: "languages", title: "Языки", visible: true, order: 6, columnHint: "side" },
    { id: "sec-recommendations", type: "recommendations", title: "Рекомендации", visible: false, order: 7, columnHint: "main" },
  ];
}

export function createDefaultThemeConfig(templateId: ResumeTemplateId = "classic"): ResumeThemeConfig {
  const palette =
    templateId === "creative"
      ? COLOR_PALETTES[2]
      : templateId === "tech"
        ? COLOR_PALETTES[5]
        : COLOR_PALETTES[0];
  const tpl = RESUME_TEMPLATES.find((t) => t.id === templateId) ?? RESUME_TEMPLATES[0];

  return {
    templateId,
    primaryColor: palette.primaryColor,
    accentColor: palette.accentColor,
    textColor: palette.textColor,
    mutedColor: palette.mutedColor,
    pageBackground: templateId === "creative" ? "#FAF8F4" : "#FFFFFF",
    fontPairId: tpl.recommendedFontPair,
    baseFontSizePt: 10,
    headingScale: 1.15,
    lineHeight: 1.4,
    pagePaddingMm: 14,
    sectionGapPx: 14,
  };
}

export function createDefaultPortfolioConfig(): PortfolioConfig {
  return {
    templateId: "editorial-light",
    accentColor: "#1D4ED8",
    fontPairId: "onest-mono",
    animationLevel: "subtle",
    showDownloadCvButton: true,
    sections: [
      { id: "hero", title: "Главный экран", visible: true, order: 0 },
      { id: "about", title: "О себе", visible: true, order: 1 },
      { id: "experience", title: "Опыт работы", visible: true, order: 2 },
      { id: "projects", title: "Проекты", visible: true, order: 3 },
      { id: "skills", title: "Навыки и языки", visible: true, order: 4 },
      { id: "education", title: "Образование", visible: true, order: 5 },
      { id: "recommendations", title: "Рекомендации", visible: true, order: 6 },
      { id: "contacts", title: "Контакты", visible: true, order: 7 },
    ],
  };
}

export function createEmptyDocument(): ResumeDocument {
  return {
    personal: {
      fullName: "Новое резюме",
      targetRole: "Укажите желаемую должность",
      grade: "",
      birthDateOrAge: "",
      city: "Москва",
      workFormat: "hybrid",
      relocationReady: false,
      email: "name@example.com",
      phone: "+7 (900) 000-00-00",
      website: "",
      socials: [],
      photo: {
        dataUrl: null,
        shape: "rounded",
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        visible: true,
      },
    },
    summary:
      "Кратко опишите вашу специализацию, ключевые достижения и задачи, в которых вы приносите максимальную пользу команде.",
    experience: [
      {
        id: generateId("exp"),
        company: "Название компании",
        position: "Должность",
        location: "Москва",
        startDate: "2023-01",
        endDate: "",
        isCurrent: true,
        responsibilities: ["Проектирование и развитие ключевых модулей продукта."],
        achievements: ["Сократили время выполнения ключевого сценария на 25%."],
        stack: ["TypeScript", "React"],
        visible: true,
      },
    ],
    education: [
      {
        id: generateId("edu"),
        institution: "Университет",
        degree: "Бакалавр",
        field: "Прикладная информатика",
        startDate: "2018",
        endDate: "2022",
        visible: true,
      },
    ],
    courses: [],
    skills: [
      {
        id: generateId("grp"),
        category: "Ключевые навыки",
        items: [
          { id: generateId("sk"), name: "TypeScript", level: 4 },
          { id: generateId("sk"), name: "Next.js", level: 4 },
        ],
      },
    ],
    languages: [{ id: generateId("lang"), language: "Русский", level: "Native" }],
    projects: [],
    recommendations: [],
    sections: createDefaultSections(),
  };
}

export function createEmptyProject(title = "Новое резюме"): ResumeProject {
  const now = new Date().toISOString();
  return {
    id: generateId("proj"),
    title,
    kind: "base",
    parentProjectId: null,
    document: createEmptyDocument(),
    theme: createDefaultThemeConfig("classic"),
    portfolio: createDefaultPortfolioConfig(),
    publishedSlug: null,
    publishedManageToken: null,
    createdAt: now,
    updatedAt: now,
  };
}
