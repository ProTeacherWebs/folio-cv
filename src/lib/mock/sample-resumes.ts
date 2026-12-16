import type { ResumeProject } from "@/types/folio";
import {
  COLOR_PALETTES,
  createDefaultPortfolioConfig,
  createDefaultSections,
  createDefaultThemeConfig,
} from "@/lib/resume/defaults";

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

const alexeyDocument: ResumeProject["document"] = {
  personal: {
    fullName: "Алексей Морозов",
    targetRole: "Senior Frontend / Product Engineer",
    grade: "Senior",
    birthDateOrAge: "29 лет",
    city: "Москва",
    workFormat: "hybrid",
    relocationReady: true,
    email: "a.morozov@devmail.ru",
    phone: "+7 (916) 482-19-04",
    website: "https://morozov.dev",
    socials: [
      { id: "soc-tg", platform: "Telegram", label: "@alexey_morozov", url: "https://t.me/alexey_morozov" },
      { id: "soc-gh", platform: "GitHub", label: "github.com/amorozov", url: "https://github.com/amorozov" },
    ],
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
    "Frontend-инженер с 6+ годами опыта создания высоконагруженных B2B/B2C веб-продуктов на React, Next.js и TypeScript. Выстраиваю дизайн-системы, ускоряю Core Web Vitals и довожу продуктовые фичи от прототипа до метрик в продакшене.",
  experience: [
    {
      id: "exp-1",
      company: "Финтех Платформа «Орион»",
      position: "Senior Frontend Engineer",
      location: "Москва · Гибрид",
      startDate: "2023-03",
      endDate: "",
      isCurrent: true,
      responsibilities: [
        "Архитектура и развитие личного кабинета для 140 000+ корпоративных клиентов на Next.js App Router и TypeScript.",
        "Проектирование внутренней библиотеки UI-компонентов с поддержкой WCAG AA и единых дизайн-токенов.",
        "Менторство команды из 4 frontend-разработчиков, код-ревью и настройка E2E-тестирования на Playwright.",
      ],
      achievements: [
        "Сократил время загрузки дашборда (LCP) с 3.4с до 1.2с за счёт серверного рендеринга и виртуализации таблиц.",
        "Снизил количество UI-регрессий в релизах на 42% после внедрения Playwright-проверок в CI.",
      ],
      stack: ["TypeScript", "Next.js 15", "React 19", "Tailwind CSS", "Playwright", "Zustand"],
      visible: true,
    },
    {
      id: "exp-2",
      company: "EdTech «Практикум Про»",
      position: "Middle+ Frontend Developer",
      location: "Санкт-Петербург · Удалённо",
      startDate: "2020-08",
      endDate: "2023-02",
      isCurrent: false,
      responsibilities: [
        "Разработка интерактивного тренажёра кода и системы видеоплеера с синхронизацией заметок.",
        "Оптимизация клиентского состояния и интеграция REST / WebSocket API.",
      ],
      achievements: [
        "Увеличил завершаемость интерактивных модулей на 18% после редизайна рабочего экрана тренажёра.",
        "Уменьшил размер клиентского бандла на 31% за счёт code splitting и пересмотра зависимостей.",
      ],
      stack: ["React", "TypeScript", "Redux Toolkit", "WebSockets", "Vitest"],
      visible: true,
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "МГТУ им. Н.Э. Баумана",
      degree: "Магистр",
      field: "Информатика и вычислительная техника",
      startDate: "2014",
      endDate: "2020",
      description: "Дипломный проект по оптимизации рендеринга графов в браузере.",
      visible: true,
    },
  ],
  courses: [
    {
      id: "crs-1",
      title: "Frontend Architecture & Performance",
      provider: "Школа разработки интерфейсов",
      year: "2024",
      visible: true,
    },
  ],
  skills: [
    {
      id: "skg-1",
      category: "Frontend & Языки",
      items: [
        { id: "sk-1", name: "TypeScript", level: 5 },
        { id: "sk-2", name: "React 19", level: 5 },
        { id: "sk-3", name: "Next.js App Router", level: 5 },
        { id: "sk-4", name: "Tailwind CSS", level: 5 },
      ],
    },
    {
      id: "skg-2",
      category: "Инженерия и качество",
      items: [
        { id: "sk-5", name: "Playwright E2E", level: 4 },
        { id: "sk-6", name: "Core Web Vitals", level: 5 },
        { id: "sk-7", name: "Design Systems", level: 4 },
        { id: "sk-8", name: "Node.js", level: 3 },
      ],
    },
  ],
  languages: [
    { id: "lng-1", language: "Русский", level: "Native" },
    { id: "lng-2", language: "Английский", level: "C1" },
  ],
  projects: [
    {
      id: "prj-1",
      title: "Orion UI Kit",
      role: "Автор и мейнтейнер",
      period: "2024",
      description: "Доступная библиотека из 38 компонентов с токенами светлой/тёмной тем и автодокументацией.",
      stack: ["React", "TypeScript", "CSS Variables"],
      demoUrl: "https://orion-ui.example.com",
      repoUrl: "https://github.com/amorozov/orion-ui",
      visible: true,
    },
    {
      id: "prj-2",
      title: "Pulse Metrics Viewer",
      role: "Lead Frontend",
      period: "2023",
      description: "Инструмент визуализации Web Vitals в реальном времени для продуктовых команд.",
      stack: ["Next.js", "SVG Charts", "PostgreSQL"],
      demoUrl: "https://pulse.example.com",
      visible: true,
    },
  ],
  recommendations: [
    {
      id: "rec-1",
      authorName: "Дмитрий Волков",
      authorRole: "VP of Engineering",
      company: "Финтех Платформа «Орион»",
      quote:
        "Алексей системно подходит к производительности и качеству интерфейса: не просто закрывает задачи, а убирает причины технических долгов всей команды.",
      visible: true,
    },
  ],
  sections: createDefaultSections().map((s) =>
    s.type === "recommendations" ? { ...s, visible: true } : s
  ),
};

const yandexVacancyText = `Вакансия: Staff / Senior Frontend Engineer в Яндекс Платформу.
Требования:
- Уверенный опыт с TypeScript, React 18/19 и Next.js App Router (от 5 лет).
- Опыт оптимизации Core Web Vitals (LCP, INP) в высоконагруженных сервисах.
- Построение и поддержка внутренних дизайн-систем и UI Kit (WCAG AA).
- Настройка E2E-тестов (Playwright) и CI/CD процессов.
- Опыт работы с GraphQL Federation, WebAssembly и Kubernetes Helm для фронтенд-микросервисов.
Будет плюсом: опыт менторства и проведения технических собеседований.`;

const alexeyYandexDocument: ResumeProject["document"] = {
  ...alexeyDocument,
  personal: {
    ...alexeyDocument.personal,
    targetRole: "Staff / Senior Frontend Engineer",
  },
};

const elenaDocument: ResumeProject["document"] = {
  personal: {
    fullName: "Елена Соколова",
    targetRole: "Lead Product Designer",
    grade: "Lead",
    birthDateOrAge: "31 год",
    city: "Санкт-Петербург",
    workFormat: "remote",
    relocationReady: false,
    email: "elena@sokolova.design",
    phone: "+7 (921) 304-77-12",
    website: "https://sokolova.design",
    socials: [
      { id: "soc-be", platform: "Behance", label: "behance.net/esokolova", url: "https://behance.net/esokolova" },
      { id: "soc-tg", platform: "Telegram", label: "@esokolova_ux", url: "https://t.me/esokolova_ux" },
    ],
    photo: {
      dataUrl: null,
      shape: "circle",
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      visible: true,
    },
  },
  summary:
    "Продуктовый дизайнер с 7-летним опытом в B2B SaaS и финтехе. Специализируюсь на сложных рабочих инструментах, редакторах и дизайн-системах, соединяя UX-исследования с измеримыми бизнес-метриками.",
  experience: [
    {
      id: "exp-e1",
      company: "Облачная аналитика «Вектор»",
      position: "Lead Product Designer",
      location: "Удалённо",
      startDate: "2022-05",
      endDate: "",
      isCurrent: true,
      responsibilities: [
        "Руководство командой из 5 продуктовых дизайнеров, дизайн-ревью и единые стандарты интерфейса.",
        "Перепроектирование конструктора дашбордов и сценариев онбординга корпоративных команд.",
      ],
      achievements: [
        "Повысила конверсию первого дня (Day-1 Activation) с 34% до 56% за 2 квартала.",
        "Сократила время согласования макетов с разработкой на 40% благодаря токен-системе в Figma.",
      ],
      stack: ["Figma", "Design Systems", "JTBD", "Usability Testing", "Tokens Studio"],
      visible: true,
    },
    {
      id: "exp-e2",
      company: "Медиа-платформа «Контур»",
      position: "Senior UX/UI Designer",
      location: "Москва",
      startDate: "2019-09",
      endDate: "2022-04",
      isCurrent: false,
      responsibilities: [
        "Проектирование веб-редактора публикаций и мобильного приложения для авторов.",
        "Проведение глубинных интервью и модерируемых юзабилити-тестов.",
      ],
      achievements: [
        "Увеличила долю публикаций, доведённых до финала, на 24% после упрощения редактора.",
      ],
      stack: ["Figma", "Prototyping", "UX Research", "Accessibility"],
      visible: true,
    },
  ],
  education: [
    {
      id: "edu-e1",
      institution: "СПбГУПТД",
      degree: "Специалист",
      field: "Графический дизайн и визуальные коммуникации",
      startDate: "2012",
      endDate: "2017",
      visible: true,
    },
  ],
  courses: [
    {
      id: "crs-e1",
      title: "Design Systems & Accessibility",
      provider: "Nielsen Norman Group",
      year: "2023",
      visible: true,
    },
  ],
  skills: [
    {
      id: "skg-e1",
      category: "Продукт и дизайн",
      items: [
        { id: "ske-1", name: "Design Systems", level: 5 },
        { id: "ske-2", name: "UX Research & JTBD", level: 5 },
        { id: "ske-3", name: "Figma Auto-Layout", level: 5 },
        { id: "ske-4", name: "WCAG Accessibility", level: 4 },
      ],
    },
  ],
  languages: [
    { id: "lnge-1", language: "Русский", level: "Native" },
    { id: "lnge-2", language: "Английский", level: "B2" },
  ],
  projects: [
    {
      id: "prje-1",
      title: "Конструктор отчётов Вектор 2.0",
      role: "Lead Designer",
      period: "2024",
      description: "Полный редизайн аналитического холста и системы фильтров для 40k пользователей.",
      stack: ["Figma", "Design Tokens", "UX Metrics"],
      demoUrl: "https://behance.net/esokolova",
      visible: true,
    },
  ],
  recommendations: [],
  sections: createDefaultSections(),
};

export const SAMPLE_PROJECTS: ResumeProject[] = [
  {
    id: "proj-alexey-base",
    title: "Алексей Морозов — Базовое резюме",
    kind: "base",
    parentProjectId: null,
    document: alexeyDocument,
    theme: {
      ...createDefaultThemeConfig("tech"),
      primaryColor: COLOR_PALETTES[5].primaryColor,
      accentColor: COLOR_PALETTES[5].accentColor,
    },
    portfolio: createDefaultPortfolioConfig(),
    publishedSlug: "alexey-morozov",
    publishedManageToken: null,
    createdAt: hoursAgo(48),
    updatedAt: hoursAgo(2),
  },
  {
    id: "proj-alexey-yandex",
    title: "Алексей Морозов — под Яндекс Платформу",
    kind: "tailored",
    parentProjectId: "proj-alexey-base",
    vacancyMeta: {
      company: "Яндекс",
      position: "Staff / Senior Frontend Engineer",
      vacancyText: yandexVacancyText,
      lastAnalysis: {
        vacancyTitle: "Staff / Senior Frontend Engineer (Яндекс Платформа)",
        matchPercent: 78,
        categoryScores: {
          hardSkills: 76,
          experience: 88,
          roleAndGrade: 85,
          atsKeywords: 64,
        },
        matchedRequirements: [
          {
            requirement: "TypeScript, React 18/19 и Next.js App Router (от 5 лет)",
            evidence: "Опыт 6+ лет, Next.js App Router и React 19 в Финтех Платформе «Орион»",
          },
          {
            requirement: "Оптимизация Core Web Vitals (LCP, INP)",
            evidence: "Сократил LCP с 3.4с до 1.2с за счёт серверного рендеринга и виртуализации",
          },
          {
            requirement: "Внутренние дизайн-системы и UI Kit (WCAG AA)",
            evidence: "Проектирование UI-библиотеки из 38 компонентов с поддержкой WCAG AA",
          },
          {
            requirement: "Playwright E2E и менторство команды",
            evidence: "Снизил UI-регрессии на 42% с Playwright, менторство 4 разработчиков",
          },
        ],
        missingSkills: ["GraphQL Federation", "WebAssembly", "Kubernetes Helm"],
        niceToHaveMissing: ["Проведение технических собеседований (явно не указано в опыте)"],
        atsRecommendations: [
          "Добавьте явное упоминание проведения технических интервью в обязанностях ментора, если такой опыт был.",
          "Укажите метрику INP рядом с LCP в блоке достижений «Орион».",
          "Сгруппируйте ключевые слова стека ближе к верхней части первой страницы.",
        ],
        highlights: [
          {
            id: "hl-1",
            sectionType: "summary",
            field: "summary",
            matchedText: "Next.js и TypeScript",
            requirementRef: "TypeScript, React и Next.js App Router",
            kind: "skill",
          },
          {
            id: "hl-2",
            sectionType: "summary",
            field: "summary",
            matchedText: "Core Web Vitals",
            requirementRef: "Оптимизация Core Web Vitals (LCP, INP)",
            kind: "skill",
          },
          {
            id: "hl-3",
            sectionType: "experience",
            itemId: "exp-1",
            field: "responsibilities",
            matchedText: "Next.js App Router",
            requirementRef: "Опыт работы с Next.js App Router",
            kind: "skill",
          },
          {
            id: "hl-4",
            sectionType: "experience",
            itemId: "exp-1",
            field: "responsibilities",
            matchedText: "WCAG AA",
            requirementRef: "Дизайн-системы и доступность WCAG AA",
            kind: "experience",
          },
          {
            id: "hl-5",
            sectionType: "experience",
            itemId: "exp-1",
            field: "achievements",
            matchedText: "LCP",
            requirementRef: "Оптимизация Core Web Vitals (LCP)",
            kind: "experience",
          },
          {
            id: "hl-6",
            sectionType: "experience",
            itemId: "exp-1",
            field: "achievements",
            matchedText: "Playwright",
            requirementRef: "Настройка E2E-тестов Playwright",
            kind: "skill",
          },
          {
            id: "hl-7",
            sectionType: "skills",
            field: "skills",
            matchedText: "TypeScript",
            requirementRef: "Уверенный TypeScript",
            kind: "skill",
          },
          {
            id: "hl-8",
            sectionType: "skills",
            field: "skills",
            matchedText: "Design Systems",
            requirementRef: "Построение дизайн-систем",
            kind: "skill",
          },
        ],
        analyzedAt: hoursAgo(3),
      },
    },
    document: alexeyYandexDocument,
    theme: {
      ...createDefaultThemeConfig("minimal"),
      primaryColor: COLOR_PALETTES[0].primaryColor,
      accentColor: COLOR_PALETTES[0].accentColor,
    },
    portfolio: createDefaultPortfolioConfig(),
    publishedSlug: null,
    publishedManageToken: null,
    createdAt: hoursAgo(12),
    updatedAt: hoursAgo(1),
  },
  {
    id: "proj-elena-base",
    title: "Елена Соколова — Product Design Lead",
    kind: "base",
    parentProjectId: null,
    document: elenaDocument,
    theme: {
      ...createDefaultThemeConfig("creative"),
      primaryColor: COLOR_PALETTES[2].primaryColor,
      accentColor: COLOR_PALETTES[2].accentColor,
      pageBackground: "#FAF8F4",
    },
    portfolio: {
      ...createDefaultPortfolioConfig(),
      templateId: "obsidian-studio",
      accentColor: "#B45309",
    },
    publishedSlug: null,
    publishedManageToken: null,
    createdAt: hoursAgo(72),
    updatedAt: hoursAgo(18),
  },
];
