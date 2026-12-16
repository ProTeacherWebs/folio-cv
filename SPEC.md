# Technical Specification (SPEC) — FolioCV

## 1. Технологический стек и обоснование выбора

| Слой | Технология | Обоснование |
| :--- | :--- | :--- |
| **Фреймворк** | **Next.js 15 (App Router)** + **React 19** + **TypeScript 5 (`strict: true`)** | Единый fullstack-проект: SSR/RSC для публичных портфолио `/p/[slug]`, клиентский редактор и серверные Route Handlers для LLM, парсинга и экспорта. |
| **Стилизация и UI** | **Tailwind CSS v4** (`@tailwindcss/postcss`), `next-themes`, `@phosphor-icons/react`, `motion/react` | Быстрые CSS-токены без шаблонного AI-дизайна, стабильная тема Light/Dark, согласованные иконки и плавная анимация переходов. |
| **Drag & Drop** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | Доступная (keyboard + pointer) сортировка разделов и карточек опыта/проектов без конфликтов с inline-редактированием. |
| **State и Undo/Redo** | **Zustand** | Лёгкое управление активным резюме, стеком истории Undo/Redo (включая атомарный откат массовых AI-правок) и настройками редактора. |
| **Локальная БД (клиент)** | **Dexie.js** (IndexedDB) + `localStorage` | Работа без обязательной авторизации, хранение фото и обложек проектов в base64/Blob и снимков версий без лимита 5 МБ `localStorage`. |
| **Облачная БД (портфолио)** | **Neon PostgreSQL** (`@neondatabase/serverless`) + **Drizzle ORM** + локальный JSON-адаптер | Serverless-хранилище опубликованных мини-сайтов `/p/[slug]` для Vercel + бесшовная локальная работа в `.data/published-portfolios.json`, если `DATABASE_URL` не задан. |
| **AI и валидация** | **Google Gemini** (`gemini-4-hydrogen`) + **Groq** (`openai/gpt-oss-120b`) + **Zod** | Мульти-LLM маршрутизация с авто-fallback, строгая схема JSON-ответов и восстановление повреждённого JSON. |
| **Импорт документов** | `unpdf` (PDF) + `mammoth` (DOCX) | Извлечение текста из резюме и описаний вакансий на сервере в Node.js/Serverless без нативных C++ зависимостей. |
| **Векторный экспорт PDF** | `pdfkit` (`serverExternalPackages: ['pdfkit']`) + локальные `.ttf` шрифты | 100% векторный PDF с выделяемой кириллицей, встроенным фото, кликабельными ссылками и 5 точными макетами A4 без скриншотов. |
| **Экспорт DOCX и ZIP** | `docx` (OOXML) + `jszip` + `qrcode` | Нативные редактируемые `.docx` документы A4, автономные ZIP-архивы портфолио и QR-коды для ссылок AI-тренажёра и портфолио. |
| **E2E-тестирование** | **Playwright** (`@playwright/test`) | Проверка адаптивности, форм, DnD, 5 шаблонов, пагинации, обоих LLM-провайдеров, подсветки вакансии, публикации и верификации PDF/DOCX/ZIP. |

---

## 2. Архитектура системы

```mermaid
flowchart TB
    Browser["Браузер пользователя (Без авторизации)"]
    subgraph Client["Клиент (Next.js App Router)"]
        Dashboard["Дашборд / (Проекты и версии под вакансии)"]
        Editor["Редактор резюме /editor/[id] (6 шагов + DnD + Inline + A4 Пагинация)"]
        PortfolioBuilder["Конструктор портфолио /editor/[id]/portfolio"]
        Dexie[("IndexedDB (Dexie): projects, snapshots, publishedLinks")]
        Zustand["Zustand Store + Undo/Redo Stack"]
    end

    subgraph Server["Сервер Next.js (Vercel Serverless / Node.js)"]
        ApiAI["/api/ai/* (status, assist, vacancy/analyze, vacancy/adapt)"]
        ApiImport["/api/import/* (resume, vacancy)"]
        ApiExport["/api/export/* (pdf, docx, portfolio-zip)"]
        ApiPortfolio["/api/portfolio/* (publish, [slug], resume.pdf)"]
        ApiTrainer["/api/integrations/trainer"]
        RouterLLM["Мульти-LLM Router (auto / gemini / groq + fallback)"]
        PublicPage["SSR /p/[slug] (Публичный мини-сайт)"]
    end

    Gemini["Google Gemini API (gemini-4-hydrogen)"]
    Groq["Groq API (openai/gpt-oss-120b)"]
    NeonDB[("Neon PostgreSQL / Local Fallback")]
    Trainer["Внешний AI-тренажёр / Telegram-бот (SkillForge AI)"]

    Browser --> Client
    Editor <--> Zustand
    PortfolioBuilder <--> Zustand
    Dashboard <--> Dexie
    Zustand <-->|"Автосохранение (debounce)"| Dexie
    Editor --> ApiAI
    Editor --> ApiImport
    Editor --> ApiExport
    Editor --> ApiTrainer
    PortfolioBuilder --> ApiPortfolio
    PortfolioBuilder --> ApiExport

    ApiAI --> RouterLLM
    ApiImport --> RouterLLM
    RouterLLM --> Gemini
    RouterLLM --> Groq

    ApiTrainer -->|"POST /api/integrations/resume-bridge"| Trainer
    ApiPortfolio --> NeonDB
    PublicPage --> NeonDB
    PublicPage --> ApiExport
```

---

## 3. Структура проекта

```text
folio-cv/
├── PRD.md
├── SPEC.md
├── TASKS.md
├── PROGRESS.md
├── .env.example
├── .env.local                              # Не коммитится в Git
├── next.config.ts                          # serverExternalPackages: ['pdfkit']
├── drizzle.config.ts
├── playwright.config.ts
├── tsconfig.json
├── public/
│   └── fonts/                              # Локальные .ttf с кириллицей (Manrope, PTSerif, IBMPlexSans, Lora, Onest, JetBrainsMono)
├── src/
│   ├── app/
│   │   ├── layout.tsx                      # Onest + JetBrains Mono, ThemeProvider
│   │   ├── globals.css                     # Дизайн-токены + @media print для A4
│   │   ├── page.tsx                        # Личный дашборд: проекты, импорт, версии под вакансии
│   │   ├── editor/[id]/
│   │   │   ├── page.tsx                    # Трёхпанельный конструктор резюме A4 + AI + вакансии
│   │   │   └── portfolio/page.tsx          # Конструктор мини-сайта портфолио и публикация
│   │   ├── p/[slug]/page.tsx               # Публичная страница опубликованного портфолио (SSR)
│   │   └── api/
│   │       ├── health/route.ts
│   │       ├── ai/
│   │       │   ├── status/route.ts         # Статус Gemini Hydrogen и Groq
│   │       │   ├── assist/route.ts         # Улучшение, корректура, тон, перевод, cover letter
│   │       │   └── vacancy/
│   │       │       ├── analyze/route.ts    # Анализ совпадения 0–100% + highlights + ATS
│   │       │       └── adapt/route.ts      # Адаптация резюме (Diff без галлюцинаций)
│   │       ├── import/
│   │       │   ├── resume/route.ts         # Импорт PDF/DOCX → ResumeDocument через AI
│   │       │   └── vacancy/route.ts        # Извлечение текста вакансии из PDF/DOCX
│   │       ├── integrations/
│   │       │   └── trainer/route.ts        # Мост в AI-тренажёр / Telegram-бот
│   │       ├── export/
│   │       │   ├── pdf/route.ts            # Векторный PDF (pdfkit)
│   │       │   ├── docx/route.ts           # Редактируемый DOCX (docx)
│   │       │   └── portfolio-zip/route.ts  # Автономный ZIP (HTML/CSS/JS + resume.pdf)
│   │       └── portfolio/
│   │           ├── publish/route.ts        # Публикация портфолио (POST)
│   │           └── [slug]/
│   │               ├── route.ts            # GET / PATCH / DELETE опубликованного портфолио
│   │               └── resume.pdf/route.ts # Скачивание актуального векторного PDF с сайта
│   ├── components/
│   │   ├── ui/                             # Button, Input, Textarea, Select, Modal, Tabs, Slider, Badge, Toast
│   │   ├── layout/                         # AppHeader, ThemeToggle, LlmSwitcher, AutosaveBadge
│   │   ├── dashboard/                      # ProjectGrid, ProjectCard, ImportDropzone, TailoredVersionsList
│   │   ├── editor/
│   │   │   ├── StepWizard.tsx              # 6 шагов заполнения данных + PhotoCropModal
│   │   │   ├── SectionSortableList.tsx     # Drag & Drop разделов и записей (@dnd-kit)
│   │   │   ├── A4PreviewStage.tsx          # Масштабируемый холст A4 с пагинацией и контролем переполнения
│   │   │   ├── InlineEditableText.tsx      # Прямое редактирование текста на листе A4
│   │   │   ├── ThemeCustomizer.tsx         # 5 шаблонов, палитры, фон, шрифты, размеры и отступы
│   │   │   ├── AiAssistantPanel.tsx        # Улучшение, тон, перевод, cover letter
│   │   │   ├── VacancyAnalyzerPanel.tsx    # 0–100%, совпавшие/недостающие, ATS, подсветка, кнопка тренажёра
│   │   │   ├── AiDiffModal.tsx             # Сравнение «До / После» с выборочным принятием и Undo
│   │   │   └── SnapshotsDrawer.tsx         # История версий (snapshots) и переключение версий под вакансии
│   │   ├── resume-templates/               # 5 шаблонов A4: ClassicTemplate, MinimalTemplate, CorporateTemplate, CreativeTemplate, TechTemplate
│   │   └── portfolio/
│   │       ├── PortfolioBuilder.tsx        # Настройки сайта, DnD секций, Desktop/Tablet/Mobile превью
│   │       ├── PortfolioRenderer.tsx       # Унифицированный рендерер 4 шаблонов сайта (используется и в /p/[slug])
│   │       └── PublishDialog.tsx           # Публикация, смена slug, QR-код, ZIP-экспорт
│   ├── lib/
│   │   ├── env.ts                          # Серверная валидация .env
│   │   ├── db/
│   │   │   ├── client-dexie.ts             # Локальная БД Dexie (IndexedDB)
│   │   │   ├── postgres.ts                 # Neon PostgreSQL + Drizzle ORM + локальный JSON fallback
│   │   │   └── schema.ts                   # Таблица published_portfolios
│   │   ├── llm/
│   │   │   ├── gemini-provider.ts          # Google Gemini Hydrogen
│   │   │   ├── groq-provider.ts            # Groq OpenAI-compatible (openai/gpt-oss-120b)
│   │   │   ├── router.ts                   # Автомаршрутизация, ручной выбор и автоматический fallback
│   │   │   ├── prompts.ts                  # Анти-галлюцинационные промпты
│   │   │   └── schemas.ts                  # Zod-схемы ответов LLM
│   │   ├── resume/
│   │   │   ├── defaults.ts                 # Стартовые шаблоны данных и 5 пресетов тем
│   │   │   ├── pagination.ts               # Измерение блоков, перенос по листам A4, авто-сжатие под 1 стр.
│   │   │   ├── highlight-engine.ts         # Подсветка совпадений вакансии поверх листа A4
│   │   │   ├── contrast-checker.ts         # Проверка контраста WCAG AA
│   │   │   └── diff-utils.ts               # Генерация и применение AiDiffProposal
│   │   ├── import/
│   │   │   ├── extract-text.ts             # Парсинг PDF (unpdf) и DOCX (mammoth)
│   │   │   └── normalize-resume.ts         # Безопасная нормализация AI-вывода в ResumeDocument
│   │   ├── export/
│   │   │   ├── pdf/                        # font-registry.ts + 5 векторных рендереров + index.ts
│   │   │   ├── docx/                       # docx-exporter.ts (табличные и линейные макеты A4)
│   │   │   └── portfolio-zip/              # Генератор автономного HTML/CSS/JS + assets + resume.pdf
│   │   └── mock/
│   │       └── sample-resumes.ts           # Демо-резюме для быстрого старта и тестирования
│   ├── store/
│   │   └── editor-store.ts                 # Zustand: проект, Undo/Redo, выбранный LLM, подсветка вакансии, статус сохранения
│   └── types/
│       └── folio.ts                        # Единые TS-типы резюме, тем, анализа вакансии, diff и портфолио
└── tests/
    └── e2e/                                # Playwright тесты
```

---

## 4. Конфигурация окружения и мульти-LLM маршрутизация

### 4.1. Переменные окружения (`.env.example`)

```env
# --- LLM Providers (строго серверные) ---
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-4-hydrogen

GROQ_API_KEY=your_groq_api_key_here
GROQ_BASE_URL=https://api.groq.com/openai/v1
GROQ_MODEL=openai/gpt-oss-120b

# --- Облачное хранилище опубликованных портфолио (Vercel / Neon PostgreSQL) ---
# Если переменная не задана локально, используется локальный файловый адаптер .data/published-portfolios.json
DATABASE_URL=

# --- Публичный URL приложения (для формирования ссылок и QR-кодов) ---
NEXT_PUBLIC_APP_URL=http://localhost:3000

# --- Интеграция с внешним AI-тренажёром / Telegram-ботом (SkillForge AI) ---
TRAINER_API_URL=http://localhost:3001
TRAINER_FALLBACK_BOT_USERNAME=SkillForgeAIBot
```

### 4.2. Маршрутизация и Fallback (`src/lib/llm/router.ts`)
Пользователь в верхнем тулбаре редактора выбирает режим: `auto` (по умолчанию), `gemini` (`Gemini Hydrogen`) или `groq` (`Groq openai/gpt-oss-120b`).

| Операция | Режим `auto` (основной) | Автоматический fallback |
| :--- | :--- | :--- |
| Парсинг импортированного резюме (PDF/DOCX → JSON) | `GEMINI_MODEL` (`gemini-4-hydrogen`) | `GROQ_MODEL` (`openai/gpt-oss-120b`) |
| Полный анализ вакансии + подсветка + ATS | `GEMINI_MODEL` | `GROQ_MODEL` |
| Адаптация резюме под вакансию | `GEMINI_MODEL` | `GROQ_MODEL` |
| Генерация сопроводительного письма (Cover Letter) | `GEMINI_MODEL` | `GROQ_MODEL` |
| Точечное улучшение формулировки / исправление ошибок | `GROQ_MODEL` (`openai/gpt-oss-120b`) | `GEMINI_MODEL` (`gemini-4-hydrogen`) |
| Смена тональности / перевод блока или резюме | `GROQ_MODEL` | `GEMINI_MODEL` |

**Механизм надёжности:**
1. При ручном выборе `gemini` или `groq` сначала вызывается выбранный провайдер; если он недоступен или вернул ошибку (таймаут 25с / HTTP `429` / `5xx` / невалидный JSON), при наличии второго ключа срабатывает автоматический fallback.
2. Каждый JSON-ответ проходит очистку от markdown-обёрток (`extractJsonObject`) и валидацию через `Zod`; при ошибке схемы делается 1 повторный запрос с описанием ошибки валидации.
3. Все AI-эндпоинты возвращают метаданные `meta: { provider: 'gemini' | 'groq', model: string, usedFallback: boolean, fallbackReason?: string }`, которые отображаются в UI ненавязчивым бейджем/уведомлением.

---

## 5. Доменная модель данных (`src/types/folio.ts`)

```typescript
export type ResumeTemplateId = 'classic' | 'minimal' | 'corporate' | 'creative' | 'tech';
export type PortfolioTemplateId = 'editorial-light' | 'obsidian-studio' | 'bento-grid' | 'swiss-mono';
export type LlmPreference = 'auto' | 'gemini' | 'groq';

export type ResumeSectionType =
  | 'summary'
  | 'experience'
  | 'education'
  | 'courses'
  | 'skills'
  | 'languages'
  | 'projects'
  | 'recommendations'
  | 'custom';

export interface SectionConfig {
  id: string;
  type: ResumeSectionType;
  title: string;
  visible: boolean;
  order: number;
  columnHint?: 'main' | 'side';
  customItems?: Array<{ id: string; heading: string; subheading?: string; period?: string; description: string }>;
}

export interface PhotoConfig {
  dataUrl: string | null;
  shape: 'circle' | 'rounded' | 'rect';
  zoom: number;
  offsetX: number;
  offsetY: number;
  visible: boolean;
}

export interface PersonalInfo {
  fullName: string;
  targetRole: string;
  grade?: string;
  birthDateOrAge?: string;
  city: string;
  workFormat: 'office' | 'hybrid' | 'remote' | 'any';
  relocationReady: boolean;
  email: string;
  phone: string;
  website?: string;
  socials: Array<{ id: string; platform: string; label: string; url: string }>;
  photo: PhotoConfig;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string[];
  achievements: string[];
  stack: string[];
  visible: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  description?: string;
  visible: boolean;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  year: string;
  credentialUrl?: string;
  visible: boolean;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: Array<{ id: string; name: string; level?: 1 | 2 | 3 | 4 | 5 }>;
}

export interface LanguageItem {
  id: string;
  language: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'Native';
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  period: string;
  description: string;
  stack: string[];
  demoUrl?: string;
  repoUrl?: string;
  coverImageDataUrl?: string | null;
  visible: boolean;
}

export interface RecommendationItem {
  id: string;
  authorName: string;
  authorRole: string;
  company: string;
  contact?: string;
  quote: string;
  visible: boolean;
}

export interface ResumeDocument {
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  courses: CourseItem[];
  skills: SkillGroup[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  recommendations: RecommendationItem[];
  sections: SectionConfig[];
}

export interface ResumeThemeConfig {
  templateId: ResumeTemplateId;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  mutedColor: string;
  pageBackground: string;
  fontPairId: 'manrope-ibm' | 'ptserif-manrope' | 'lora-golos' | 'ibm-mono' | 'onest-mono';
  baseFontSizePt: number;     // 9.5 .. 11.5
  headingScale: number;       // 1.0 .. 1.35
  lineHeight: number;         // 1.25 .. 1.6
  pagePaddingMm: number;      // 10 .. 22
  sectionGapPx: number;       // 8 .. 24
}

export interface VacancyHighlight {
  id: string;
  sectionType: ResumeSectionType;
  itemId?: string;
  field: 'summary' | 'responsibilities' | 'achievements' | 'skills' | 'targetRole' | 'projects';
  matchedText: string;
  requirementRef: string;
  kind: 'skill' | 'experience' | 'role';
}

export interface VacancyAnalysisResult {
  vacancyTitle: string;
  matchPercent: number;
  categoryScores: {
    hardSkills: number;
    experience: number;
    roleAndGrade: number;
    atsKeywords: number;
  };
  matchedRequirements: Array<{ requirement: string; evidence: string }>;
  missingSkills: string[];
  niceToHaveMissing: string[];
  atsRecommendations: string[];
  highlights: VacancyHighlight[];
  analyzedAt: string;
}

export interface PortfolioConfig {
  templateId: PortfolioTemplateId;
  accentColor: string;
  fontPairId: ResumeThemeConfig['fontPairId'];
  animationLevel: 'none' | 'subtle' | 'editorial';
  heroEyebrow?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  showDownloadCvButton: boolean;
  sections: Array<{
    id: 'hero' | 'about' | 'experience' | 'projects' | 'skills' | 'education' | 'recommendations' | 'contacts';
    title: string;
    visible: boolean;
    order: number;
  }>;
}

export interface ResumeProject {
  id: string;
  title: string;
  kind: 'base' | 'tailored';
  parentProjectId: string | null;
  vacancyMeta?: {
    company: string;
    position: string;
    vacancyText: string;
    lastAnalysis?: VacancyAnalysisResult;
  };
  document: ResumeDocument;
  theme: ResumeThemeConfig;
  portfolio: PortfolioConfig;
  publishedSlug?: string | null;
  publishedManageToken?: string | null;
  coverLetter?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 6. Схема хранилищ данных

### 6.1. Локальная база Dexie (IndexedDB, `src/lib/db/client-dexie.ts`)
- **`projects`** (`&id, updatedAt, parentProjectId, kind`): все базовые резюме и дочерние версии под конкретные вакансии.
- **`snapshots`** (`&id, projectId, createdAt`): ручные и автоматические снимки (`ResumeDocument`, `ResumeThemeConfig`, `label`, `trigger: 'manual' | 'ai_before' | 'autosave'`).
- **`aiLogs`** (`&id, projectId, createdAt`): журнал операций AI-ассистента и результатов интеграции с тренажёром (`shortCode`, `webUrl`, `telegramUrl`).

### 6.2. Облачная база Neon PostgreSQL (`src/lib/db/schema.ts`, Drizzle ORM)
Таблица `published_portfolios`:
- `id`: `uuid` PK defaultRandom
- `slug`: `varchar(80)` unique not null
- `manageTokenHash`: `varchar(128)` not null (SHA-256 от клиентского токена управления, позволяющий владельцу обновлять/удалять свой сайт без регистрации)
- `title`: `text` not null
- `resumeData`: `jsonb` (`ResumeDocument`) not null
- `resumeTheme`: `jsonb` (`ResumeThemeConfig`) not null
- `portfolioConfig`: `jsonb` (`PortfolioConfig`) not null
- `viewsCount`: `integer` default `0` not null
- `createdAt`, `updatedAt`: `timestamp` defaultNow not null

Если `DATABASE_URL` не указан (локальная разработка/тестирование без облачной БД), модуль `src/lib/db/postgres.ts` прозрачно использует файловый адаптер `.data/published-portfolios.json`, сохраняя 100% идентичный контракт.

---

## 7. Серверные API-контракты (Route Handlers)

1. **`GET /api/ai/status`**  
   Возвращает доступность ключей `gemini` (`GEMINI_API_KEY` + `GEMINI_MODEL`) и `groq` (`GROQ_API_KEY` + `GROQ_MODEL`) без раскрытия самих ключей.
2. **`POST /api/ai/assist`**  
   Вход: `{ action: 'improve' | 'fix_grammar' | 'change_tone' | 'translate' | 'cover_letter', scope: 'field' | 'section' | 'resume', targetPath?, text?, tone?, targetLanguage?, vacancyText?, document, llmPreference }`.  
   Выход: `{ proposal?: AiDiffProposal, coverLetter?: string, clarificationQuestions?: string[], meta }`.
3. **`POST /api/ai/vacancy/analyze`**  
   Вход: `{ document: ResumeDocument, vacancyText: string, llmPreference }`.  
   Выход: `{ analysis: VacancyAnalysisResult, meta }`. Включает расчёт `matchPercent`, списки совпавших/недостающих навыков, `atsRecommendations` и точные `highlights` для подсветки на листе A4.
4. **`POST /api/ai/vacancy/adapt`**  
   Вход: `{ document: ResumeDocument, vacancyText: string, analysis?: VacancyAnalysisResult, llmPreference }`.  
   Выход: `{ proposal: AiDiffProposal, warnings: string[], meta }`. Анти-галлюцинационный промпт возвращает только переформулировки существующего опыта и переупорядочивание имеющихся навыков, без добавления вымышленных фактов.
5. **`POST /api/import/resume`** (`multipart/form-data`, поле `file` `.pdf` или `.docx`, `llmPreference`)  
   Извлекает текст (`unpdf` / `mammoth`), вызывает LLM для структурирования в `ResumeDocument`, возвращает `{ document, extractedTextPreview, warnings, meta }`.
6. **`POST /api/import/vacancy`** (`multipart/form-data`, поле `file` `.pdf` или `.docx`)  
   Извлекает и очищает текст описания вакансии для вставки в анализатор.
7. **`POST /api/integrations/trainer`** (связка с **SkillForge AI**)  
   Вход: `{ position: string, matchPercent: number, missingSkills: string[], vacancyDescription: string, candidateName?: string, preferredMode?: 'interview' | 'sales' | 'auto' }`.  
   Логика сервера:
   - Отправляет `POST ${TRAINER_API_URL}/api/integrations/resume-bridge` с JSON-телом, совместимым с `SkillForge AI`.
   - При успешном ответе (`201`) возвращает `{ mode: 'live', sessionId, shortCode, webUrl, telegramUrl, expiresAt, suggestedTrack, botConfigured }`.
   - Если `TRAINER_API_URL` недоступен или не настроен, возвращает `{ mode: 'fallback', shortCode, webUrl, telegramUrl, suggestedTrack, message }`, позволяя продолжить сценарий без падения интерфейса и с честным указанием статуса связи.
8. **`POST /api/export/pdf`**  
   Вход: `{ document: ResumeDocument, theme: ResumeThemeConfig }`.  
   Выход: бинарный поток `application/pdf` (`Content-Disposition: attachment`).
9. **`POST /api/export/docx`**  
   Вход: `{ document: ResumeDocument, theme: ResumeThemeConfig }`.  
   Выход: бинарный поток `application/vnd.openxmlformats-officedocument.wordprocessingml.document`.
10. **`POST /api/export/portfolio-zip`**  
    Вход: `{ document: ResumeDocument, theme: ResumeThemeConfig, portfolio: PortfolioConfig, slug?: string }`.  
    Выход: `application/zip` с `index.html`, `styles.css`, `script.js`, `assets/avatar.*`, `assets/project-*.*` и сгенерированным векторным `resume.pdf`.
11. **`POST /api/portfolio/publish`**, **`GET/PATCH/DELETE /api/portfolio/[slug]`**, **`GET /api/portfolio/[slug]/resume.pdf`**  
    Создание, обновление, снятие с публикации (проверка `x-manage-token` по SHA-256), SSR-рендер и скачивание актуального PDF-резюме прямо с опубликованного сайта `/p/[slug]`.

---

## 8. Инженерные спецификации ключевых движков

### 8.1. Движок пагинации A4 и контроля переполнения (`src/lib/resume/pagination.ts`)
- Геометрия листа A4: `210 × 297 мм` (в CSS-пикселях при 96 DPI: `794 × 1123 px`, в PDF-пунктах: `595.28 × 841.89 pt`).
- Все секции резюме разбиваются на атомарные рендер-блоки (`BlockUnit`): заголовок секции связывается со своим первым элементом (`keepWithNext: true`), каждая запись опыта/образования/проекта — отдельный неделимый блок (если он меньше полезной высоты листа).
- Скрытый измерительный слой с теми же CSS-токенами шрифтов и шириной колонок вычисляет фактическую высоту каждого `BlockUnit` через `getBoundingClientRect()`.
- Алгоритм раскладки распределяет блоки по массиву страниц `PageAssignment[]`:
  - Для 1-колоночных шаблонов (`classic`, `tech`) — последовательное заполнение высоты `1123px - 2 * paddingPx`.
  - Для 2-колоночных шаблонов (`minimal`, `corporate`, `creative`) — независимая раскладка основной и боковой колонок по страницам с сохранением визуального фона колонки на всех страницах.
- При переполнении 1-й страницы в тулбаре загорается индикатор `Страниц: N` и кнопка **«Уместить на 1 страницу»**, которая пошагово уменьшает `pagePaddingMm` (до `11мм`), `sectionGapPx` (до `8px`), `lineHeight` (до `1.25`) и `baseFontSizePt` (до `9.5pt`) до попадания в 1 лист.

### 8.2. Движок визуальной подсветки вакансии (`src/lib/resume/highlight-engine.ts`)
- Принимает исходный текст поля и массив `VacancyHighlight[]` для этого поля/элемента.
- Выполняет регистронезависимый поиск совпавших фрагментов (с защитой от перекрытий диапазонов) и возвращает массив сегментов `{ text, highlight?: VacancyHighlight }`.
- При рендере на листе A4 совпавшие сегменты оборачиваются в `<mark className="vacancy-highlight">` с тултипом требования из вакансии.
- При клике для inline-редактирования конкретного поля подсветка на нём временно отключается, чтобы пользователь редактировал чистый текст, а в `@media print` и серверном экспорте PDF класс `.vacancy-highlight` полностью сбрасывается.

### 8.3. Векторный PDF-движок (`src/lib/export/pdf/`)
- В `next.config.ts` обязательно указано `serverExternalPackages: ['pdfkit']`.
- При инициализации `font-registry.ts` регистрирует в `PDFDocument` локальные `.ttf` шрифты из `public/fonts/` (`Manrope`, `PTSerif`, `IBMPlexSans`, `Lora`, `Onest`, `JetBrainsMono` в начертаниях Regular/Bold/Italic), гарантируя корректную кириллицу без квадратиков.
- Единица координат — типографский пункт (`1 мм = 2.83465 pt`). Лист A4 = `595.28 × 841.89 pt`.
- Реализованы 5 отдельных layout-модулей (`classic-pdf.ts`, `minimal-pdf.ts`, `corporate-pdf.ts`, `creative-pdf.ts`, `tech-pdf.ts`), повторяющих композицию соответствующих React-шаблонов.
- Фото из `dataUrl` декодируется в `Buffer`, при форме `circle` или `rounded` применяется векторное отсечение `doc.save().circle(...).clip().image(...).restore()`.
- Все контакты и ссылки проектов добавляются с кликабельными областями `doc.link(...)` (`mailto:`, `tel:`, `https://`).

### 8.4. Редактируемый DOCX-движок (`src/lib/export/docx/`)
- Размер страницы A4 в `twips`: `width: 11906`, `height: 16838`, поля задаются из `theme.pagePaddingMm` (`1 мм = 56.7 twips`).
- Для 2-колоночных шаблонов (`minimal`, `corporate`, `creative`) используется таблица без рамок (`BorderStyle.NONE`) с точными ширинами колонок и тонированной заливкой сайдбара для `creative`; для `classic` и `tech` — линейная структура параграфов и акцентных нижних границ заголовков.
- Встроенное фото вставляется через `ImageRun`, ссылки — через `ExternalHyperlink`, списки достижений — с корректной кириллической типографикой.

### 8.5. Дизайн-система интерфейса (без шаблонного AI-дизайна)
- **Эстетика:** редакционно-инструментальная мастерская. Рабочая область в светлой теме использует тёплый бумажный фон `#F6F5F2`, чистые карточки `#FFFFFF`, разделители `#E5E3DC`, глубокий чернильный текст `#16181D`, акцентный глубокий кобальт `#1D4ED8` и тёплый терракотовый маркер для AI/подсветки `#B45309`. В тёмной теме — глубокий графит `#111317`, карточки `#191C22`, границы `#292E38`, при этом сам лист A4 сохраняет выбранный цвет бумаги (`#FFFFFF` / `#FAF8F4` / `#F4F6F8`) для точной цветопередачи при печати.
- **Типографика UI:** `Onest` (интерфейс, заголовки, формы) и `JetBrains Mono` (счётчики A4, токены моделей AI, slug, проценты совпадения, отступы в мм/pt).
- **Запрещено:** фиолетово-розовые неоновые градиенты, декоративные «стеклянные» пузыри, случайные emoji в кнопках управления.

---

## 9. Пошаговая инструкция по настройке внешних сервисов и деплою на Vercel

### 9.1. Получение `GEMINI_API_KEY` (Google AI Studio)
1. Откройте браузер и перейдите на [https://aistudio.google.com/](https://aistudio.google.com/), войдите через Google-аккаунт.
2. В левом меню нажмите **Get API key** (или откройте раздел **API keys** в нижней части боковой панели).
3. Нажмите синюю кнопку **Create API key**.
4. В открывшемся окне выберите существующий проект Google Cloud или нажмите **Create API key in new project**.
5. Скопируйте сгенерированный ключ (начинается с `AIza...`) и вставьте в `.env.local` в строку `GEMINI_API_KEY=...`.
6. Проверьте в списке моделей Google AI Studio доступное имя модели семейства Hydrogen и укажите его в `GEMINI_MODEL` (по умолчанию `gemini-4-hydrogen`).

### 9.2. Получение `GROQ_API_KEY` (GroqCloud)
1. Перейдите на [https://console.groq.com/](https://console.groq.com/) и войдите (через Google, GitHub или Email).
2. В левом навигационном меню выберите пункт **API Keys**.
3. Нажмите кнопку **Create API Key**.
4. В поле **Name** введите понятное имя (например, `foliocv-dev`) и нажмите **Submit**.
5. Сразу скопируйте показанный ключ (начинается с `gsk_...`), так как повторно он не отображается, и нажмите **Done**.
6. Вставьте ключ в `.env.local`:
   - `GROQ_API_KEY=gsk_...`
   - `GROQ_BASE_URL=https://api.groq.com/openai/v1`
   - `GROQ_MODEL=openai/gpt-oss-120b`

### 9.3. Создание бесплатной облачной базы Neon PostgreSQL (для опубликованных портфолио)
1. Перейдите на [https://console.neon.tech/](https://console.neon.tech/) и зарегистрируйтесь/войдите через GitHub или Google.
2. Нажмите **New Project** (или **Create project**).
3. Заполните поля:
   - **Project name:** `foliocv`
   - **Postgres version:** `16` (или `17` по умолчанию)
   - **Region:** выберите ближайший (например, `AWS Europe (Frankfurt)`).
4. Нажмите **Create project**.
5. В открывшемся окне **Connection Details** (или во вкладке **Dashboard → Connection String**) убедитесь, что выбран режим **Pooled connection** (в строке будет `-pooler`), и скопируйте URL вида `postgresql://user:password@ep-...-pooler...neon.tech/neondb?sslmode=require`.
6. Вставьте строку в `.env.local` в `DATABASE_URL=...`.
7. Примените схему таблиц из терминала проекта командой `npx drizzle-kit push`.

### 9.4. Связка с внешним AI-тренажёром / Telegram-ботом (`SkillForge AI`)
1. Если `SkillForge AI` запущен локально (например, на порту `3001`), укажите в `.env.local` проекта `folio-cv`:
   - `TRAINER_API_URL=http://localhost:3001`
   - `TRAINER_FALLBACK_BOT_USERNAME=<username_вашего_бота>` (без символа `@`).
2. Если `SkillForge AI` уже развёрнут на Vercel, укажите в `TRAINER_API_URL` его боевой домен (например, `https://skillforge-ai.vercel.app`).

### 9.5. Деплой на Vercel
1. Загрузите репозиторий `folio-cv` на GitHub.
2. Перейдите на [https://vercel.com/](https://vercel.com/), войдите через GitHub и нажмите **Add New... → Project**.
3. Напротив репозитория `folio-cv` нажмите **Import**.
4. Раскройте секцию **Environment Variables** и по очереди добавьте пары `Name` / `Value`:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (`gemini-4-hydrogen`)
   - `GROQ_API_KEY`
   - `GROQ_BASE_URL` (`https://api.groq.com/openai/v1`)
   - `GROQ_MODEL` (`openai/gpt-oss-120b`)
   - `DATABASE_URL` (строка подключения из Neon)
   - `TRAINER_API_URL` (URL вашего развёрнутого тренажёра `SkillForge AI`)
   - `TRAINER_FALLBACK_BOT_USERNAME`
   - `NEXT_PUBLIC_APP_URL` (после первого деплоя обновите на выданный домен `https://...vercel.app`).
5. Нажмите **Deploy** и дождитесь завершения сборки.

---

## 10. Стратегия E2E-тестирования (Playwright)

Все сквозные сценарии проверяются в `tests/e2e/` после завершения реализации:
1. **`dashboard-and-responsive.spec.ts`:** загрузка дашборда, создание/переименование/дублирование/удаление проекта, сохранение в IndexedDB после перезагрузки страницы, адаптивная вёрстка на Desktop (`1280×800`), Tablet (`768×1024`) и Mobile (`390×844`), переключение темы Light/Dark.
2. **`resume-editor-and-templates.spec.ts`:** заполнение всех 6 шагов (включая загрузку фото), скрытие и Drag-and-Drop сортировка разделов, переключение всех 5 шаблонов A4 (`classic`, `minimal`, `corporate`, `creative`, `tech`), настройка палитры/фона/шрифта/отступов, inline-редактирование на листе, Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), проверка срабатывания пагинации A4 и кнопки «Уместить на 1 страницу».
3. **`ai-and-vacancy.spec.ts`:** проверка `/api/ai/status`, ручное переключение моделей `Gemini Hydrogen` и `Groq (openai/gpt-oss-120b)`, вызов AI-улучшения с появлением окна «До / После» и откатом одним Undo, анализ вакансии (`0–100%`, недостающие навыки, ATS-советы), включение визуальной подсветки совпадений `<mark data-vacancy-match>` прямо на листе A4, проверка интеграции кнопки «Передать в AI-тренажёр» и получения персональной ссылки.
4. **`portfolio-publish-and-export.spec.ts`:** переход в конструктор портфолио, переключение шаблонов сайта, проверка вьюпортов Desktop/Tablet/Mobile, публикация и открытие публичной страницы `/p/[slug]`, загрузка и валидация:
   - векторного PDF (проверка `%PDF-`, извлечения кириллического текста через `unpdf` и отсутствия пустых страниц),
   - редактируемого DOCX (проверка ZIP-структуры `word/document.xml` и кириллицы внутри XML),
   - автономного ZIP портфолио (проверка наличия `index.html`, `styles.css`, `script.js`, `resume.pdf`).
