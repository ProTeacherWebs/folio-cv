# Журнал прогресса — FolioCV (PROGRESS.md)

## Шаг 1 — Завершён
**Выполнено:**
- Инициализирован проект Next.js 15 (App Router, React 19, TypeScript `strict: true`, Tailwind CSS v4), настроены `next.config.ts` (`serverExternalPackages: ['pdfkit']`), `eslint.config.mjs`, `.gitignore` и `.env.example`.
- Подключены локальные кириллические `.ttf` шрифты в `public/fonts/` (`GolosText`, `IBMPlexSans`, `JetBrainsMono`, `Lora`, `Manrope-Bold`, `Onest`, `PTSerif`). Примечание: удалённая загрузка `Manrope-Regular.ttf` и `JetBrainsMono-Bold.ttf` с GitHub не прошла, поэтому в `src/app/globals.css` регулярное начертание `ManropeResume` привязано к `GolosText-Regular.ttf`, а `JetBrainsMonoResume` использует `JetBrainsMono-Regular.ttf` (исключены 404 при загрузке шрифтов).
- Настроены дизайн-токены редакционно-инструментальной палитры Light/Dark с `@custom-variant dark`, шрифты `Onest` + `JetBrains Mono` через `next/font/google`, а также базовые `@media print` правила для A4.
- Описаны доменные типы (`src/types/folio.ts`), пресеты 5 шаблонов, 6 палитр, 3 тонов бумаги и 5 шрифтовых пар (`src/lib/resume/defaults.ts`), а также 3 демо-проекта (`src/lib/mock/sample-resumes.ts`, включая дочернюю версию под вакансию с анализом `78%` и подсветкой).
- Реализованы Zustand-store с Undo/Redo, единый рендерер всех 5 композиционно разных шаблонов A4 (`A4SheetRenderer.tsx`) с поддержкой визуальной подсветки совпадений вакансии, дашборд (`/`) с живыми мини-превью и трёхпанельный адаптивный редактор (`/editor/[id]`).
- Пройдены проверки `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`.
- Инициализирован Git и выполнена публикация в GitHub (`ProTeacherWebs/folio-cv`).
