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

## Шаг 2 — Завершён
**Выполнено:**
- Установлена `dexie` и настроена схема IndexedDB (`projects`, `snapshots`, `aiLogs`) в `src/lib/db/client-dexie.ts` с одноразовым сидингом демо-проектов и каскадным удалением; UI-настройки (`llmPreference`, `highlightVacancy`, `previewZoom`) сохраняются в `localStorage` (`src/lib/db/ui-prefs.ts`).
- Расширен `src/store/editor-store.ts`: добавлены гидратация из Dexie, дебаунсированное автосохранение (`450 мс`) с `flushProjectPersist` при смене проекта и `beforeunload`, сохранение операций Undo/Redo, атомарный `applyAtomicUpdate`, управление версиями под вакансии и историей снимков.
- Реализована модалка `CreateTailoredModal.tsx` и подключён дашборд (`DashboardView.tsx`, `ProjectCard.tsx`) с отображением числа дочерних версий и созданием версии под вакансию.
- Создана панель `SnapshotsDrawer.tsx` (переключение версий под вакансии, создание ручных снимков, предпросмотр A4 снимка в модалке, восстановление в 1 клик с защитным автоснимком и откатом через `Ctrl+Z`, удаление снимков).
- Пройдены `npm.cmd run lint`, `npx.cmd tsc --noEmit` и `npm.cmd run build`, изменения зафиксированы коммитом.

## Шаг 3 — Завершён
**Выполнено:**
- Создан переиспользуемый компонент `SortableCardList.tsx` на `@dnd-kit` (`PointerSensor` с порогом 6px + `KeyboardSensor`) и утилита сжатия изображений `image-utils.ts`.
- Реализован диалог кадрирования фото `PhotoCropModal.tsx` с перетаскиванием области, зумом, выбором формы (`круг` / `скруглённый` / `прямоугольник`) и экспортом готового 360×360 JPEG на `<canvas>`.
- Реализован полноценный 6-шаговый мастер `StepWizard.tsx` (личные данные, город, формат работы, релокация, соцсети, должность/summary, опыт работы с обязанностями/достижениями/стеком, образование, курсы, навыки по категориям с уровнем 1–5, языки CEFR, проекты с обложками и рекомендации) с DnD-сортировкой карточек.
- Создан компонент `SectionSortableList.tsx` на `@dnd-kit`: сортировка разделов, inline-переименование, переключение колонок в 2-колоночных шаблонах, скрытие без потери данных, добавление/редактирование пользовательских разделов и возврат удалённых стандартных.
- Обновлён `A4SheetRenderer.tsx` (поддержка `columnHint`, формата работы, индикаторов уровня навыков в `creative` и полей пользовательских секций).
- Пройдены `npm.cmd run lint`, `npx.cmd tsc --noEmit` и `npm.cmd run build`, изменения зафиксированы коммитом.
