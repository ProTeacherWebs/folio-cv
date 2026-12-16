"use client";

import * as React from "react";
import type {
  ResumeDocument,
  ResumeSectionType,
  ResumeThemeConfig,
  SectionConfig,
  VacancyHighlight,
} from "@/types/folio";
import { FONT_PAIRS } from "@/lib/resume/defaults";
import { cn } from "@/lib/utils";

interface A4SheetRendererProps {
  document: ResumeDocument;
  theme: ResumeThemeConfig;
  highlightMatches?: VacancyHighlight[];
  interactive?: boolean;
  className?: string;
}

function renderHighlightedText(
  text: string,
  highlights: VacancyHighlight[] | undefined,
  sectionType: ResumeSectionType,
  itemId?: string
): React.ReactNode {
  if (!highlights || highlights.length === 0 || !text) {
    return text;
  }

  const relevant = highlights.filter((h) => {
    if (h.sectionType !== sectionType) return false;
    if (itemId && h.itemId && h.itemId !== itemId) return false;
    return Boolean(h.matchedText.trim());
  });

  if (relevant.length === 0) return text;

  const lowerText = text.toLowerCase();
  const ranges: Array<{ start: number; end: number; ref: string }> = [];

  for (const h of relevant) {
    const needle = h.matchedText.trim().toLowerCase();
    let idx = lowerText.indexOf(needle);
    while (idx !== -1) {
      const end = idx + needle.length;
      const overlaps = ranges.some((r) => !(end <= r.start || idx >= r.end));
      if (!overlaps) {
        ranges.push({ start: idx, end, ref: h.requirementRef });
      }
      idx = lowerText.indexOf(needle, end);
    }
  }

  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((r, idx) => {
    if (r.start > cursor) {
      nodes.push(text.slice(cursor, r.start));
    }
    nodes.push(
      <mark
        key={`hl-${idx}-${r.start}`}
        data-vacancy-match="true"
        className="vacancy-highlight"
        title={`Совпадение с требованием: ${r.ref}`}
      >
        {text.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function AvatarBlock({
  document,
  accentColor,
  size = 76,
}: {
  document: ResumeDocument;
  accentColor: string;
  size?: number;
}) {
  const { photo, fullName } = document.personal;
  if (!photo.visible) return null;

  const radiusClass =
    photo.shape === "circle"
      ? "rounded-full"
      : photo.shape === "rounded"
        ? "rounded-xl"
        : "rounded-sm";

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  if (!photo.dataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderColor: `${accentColor}40`,
          backgroundColor: `${accentColor}12`,
          color: accentColor,
        }}
        className={cn(
          "flex shrink-0 items-center justify-center border font-bold tracking-tight select-none",
          radiusClass
        )}
      >
        <span style={{ fontSize: Math.round(size * 0.34) }}>{initials || "CV"}</span>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size, borderColor: `${accentColor}30` }}
      className={cn("shrink-0 overflow-hidden border", radiusClass)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.dataUrl}
        alt={fullName}
        className="h-full w-full object-cover"
        style={{
          transform: `scale(${photo.zoom}) translate(${photo.offsetX}px, ${photo.offsetY}px)`,
        }}
      />
    </div>
  );
}

function formatPeriod(start: string, end: string, isCurrent?: boolean): string {
  if (!start && !end && !isCurrent) return "";
  return `${start || "…"} — ${isCurrent ? "наст. время" : end || "…"}`;
}

export function A4SheetRenderer({
  document,
  theme,
  highlightMatches,
  className,
}: A4SheetRendererProps) {
  const fontPair = FONT_PAIRS.find((f) => f.id === theme.fontPairId) ?? FONT_PAIRS[0];
  const orderedSections = [...document.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const paddingPx = Math.round(theme.pagePaddingMm * 3.7795);
  const baseFontPx = theme.baseFontSizePt * 1.333;
  const { personal } = document;

  const workFormatLabel: Record<ResumeDocument["personal"]["workFormat"], string | null> = {
    office: "офис",
    hybrid: "гибрид",
    remote: "удалённо",
    any: null,
  };
  const workFmt = workFormatLabel[personal.workFormat];
  const locationParts = [
    personal.city,
    workFmt,
    personal.relocationReady ? "готов к релокации" : null,
  ].filter(Boolean);

  const contactItems = [
    locationParts.length > 0 ? locationParts.join(" · ") : null,
    personal.email || null,
    personal.phone || null,
    personal.website ? personal.website.replace(/^https?:\/\//, "") : null,
    ...personal.socials.map((s) => s.label || s.platform),
  ].filter((v): v is string => Boolean(v));

  const renderSectionContent = (
    section: SectionConfig,
    opts?: { compact?: boolean; inverseText?: boolean }
  ) => {
    const compact = opts?.compact ?? false;
    const inverseText = opts?.inverseText ?? false;
    const muted = inverseText ? "rgba(255,255,255,0.78)" : theme.mutedColor;
    const bodyText = inverseText ? "#FFFFFF" : theme.textColor;
    const accent = inverseText ? "#FFFFFF" : theme.accentColor;

    switch (section.type) {
      case "summary":
        if (!document.summary.trim()) return null;
        return (
          <p style={{ color: bodyText }}>
            {renderHighlightedText(document.summary, highlightMatches, "summary")}
          </p>
        );

      case "experience":
        if (document.experience.filter((e) => e.visible).length === 0) return null;
        return (
          <div className="space-y-3">
            {document.experience
              .filter((e) => e.visible)
              .map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <div className="font-bold" style={{ color: theme.primaryColor }}>
                      {exp.position}
                      <span className="font-normal" style={{ color: muted }}>
                        {" "}
                        · {exp.company}
                      </span>
                    </div>
                    <div
                      className="text-[0.86em] tabular-nums"
                      style={{ fontFamily: fontPair.monoFamily, color: muted }}
                    >
                      {formatPeriod(exp.startDate, exp.endDate, exp.isCurrent)}
                    </div>
                  </div>
                  {exp.location && (
                    <div className="text-[0.88em]" style={{ color: muted }}>
                      {exp.location}
                    </div>
                  )}
                  {(exp.responsibilities.length > 0 || exp.achievements.length > 0) && (
                    <ul className="list-disc space-y-0.5 pl-4" style={{ color: bodyText }}>
                      {exp.responsibilities.map((item, idx) => (
                        <li key={`r-${idx}`}>
                          {renderHighlightedText(item, highlightMatches, "experience", exp.id)}
                        </li>
                      ))}
                      {exp.achievements.map((item, idx) => (
                        <li key={`a-${idx}`} className="font-medium">
                          {renderHighlightedText(item, highlightMatches, "experience", exp.id)}
                        </li>
                      ))}
                    </ul>
                  )}
                  {exp.stack.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {exp.stack.map((tech, idx) => (
                        <span
                          key={`${tech}-${idx}`}
                          className="rounded px-1.5 py-0.5 text-[0.8em]"
                          style={{
                            fontFamily: fontPair.monoFamily,
                            backgroundColor: `${theme.accentColor}12`,
                            color: theme.primaryColor,
                          }}
                        >
                          {renderHighlightedText(tech, highlightMatches, "experience", exp.id)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        );

      case "education":
        if (document.education.filter((e) => e.visible).length === 0) return null;
        return (
          <div className="space-y-2">
            {document.education
              .filter((e) => e.visible)
              .map((edu) => (
                <div key={edu.id} className="space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold" style={{ color: bodyText }}>
                      {edu.institution}
                    </span>
                    <span
                      className="text-[0.84em] tabular-nums"
                      style={{ fontFamily: fontPair.monoFamily, color: muted }}
                    >
                      {formatPeriod(edu.startDate, edu.endDate)}
                    </span>
                  </div>
                  <div className="text-[0.92em]" style={{ color: muted }}>
                    {edu.degree} — {edu.field}
                  </div>
                  {edu.description && (
                    <div className="text-[0.88em]" style={{ color: muted }}>
                      {edu.description}
                    </div>
                  )}
                </div>
              ))}
          </div>
        );

      case "courses":
        if (document.courses.filter((c) => c.visible).length === 0) return null;
        return (
          <div className="space-y-1.5">
            {document.courses
              .filter((c) => c.visible)
              .map((crs) => (
                <div key={crs.id} className="flex items-baseline justify-between gap-2">
                  <div>
                    <span className="font-medium" style={{ color: bodyText }}>
                      {crs.title}
                    </span>
                    <span className="text-[0.9em]" style={{ color: muted }}>
                      {" "}
                      · {crs.provider}
                    </span>
                  </div>
                  <span
                    className="text-[0.84em] tabular-nums"
                    style={{ fontFamily: fontPair.monoFamily, color: muted }}
                  >
                    {crs.year}
                  </span>
                </div>
              ))}
          </div>
        );

      case "skills":
        if (document.skills.length === 0) return null;
        return (
          <div className="space-y-2">
            {document.skills.map((grp) => (
              <div key={grp.id} className="space-y-1">
                <div
                  className="text-[0.85em] font-semibold uppercase tracking-wide"
                  style={{ color: muted }}
                >
                  {grp.category}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {grp.items.map((sk) => (
                    <span
                      key={sk.id}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[0.86em]",
                        compact && "px-1.5 py-0.25"
                      )}
                      style={{
                        borderColor: inverseText
                          ? "rgba(255,255,255,0.28)"
                          : `${accent}35`,
                        backgroundColor: inverseText
                          ? "rgba(255,255,255,0.1)"
                          : `${accent}0D`,
                        color: bodyText,
                      }}
                    >
                      <span>{renderHighlightedText(sk.name, highlightMatches, "skills")}</span>
                      {theme.templateId === "creative" && typeof sk.level === "number" && (
                        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((dot) => (
                            <span
                              key={dot}
                              className="h-1 w-1 rounded-full"
                              style={{
                                backgroundColor:
                                  dot <= (sk.level ?? 0)
                                    ? inverseText
                                      ? "#FFFFFF"
                                      : accent
                                    : inverseText
                                      ? "rgba(255,255,255,0.28)"
                                      : `${accent}30`,
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case "languages":
        if (document.languages.length === 0) return null;
        return (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {document.languages.map((lang) => (
              <div key={lang.id} className="flex items-center gap-1.5 text-[0.92em]">
                <span className="font-medium" style={{ color: bodyText }}>
                  {lang.language}
                </span>
                <span
                  className="rounded px-1.5 py-0.25 text-[0.82em]"
                  style={{
                    fontFamily: fontPair.monoFamily,
                    backgroundColor: inverseText
                      ? "rgba(255,255,255,0.16)"
                      : `${accent}14`,
                    color: inverseText ? "#FFFFFF" : accent,
                  }}
                >
                  {lang.level}
                </span>
              </div>
            ))}
          </div>
        );

      case "projects":
        if (document.projects.filter((p) => p.visible).length === 0) return null;
        return (
          <div className="space-y-2">
            {document.projects
              .filter((p) => p.visible)
              .map((prj) => (
                <div key={prj.id} className="space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold" style={{ color: theme.primaryColor }}>
                      {prj.title}
                      {prj.role ? (
                        <span className="font-normal" style={{ color: muted }}>
                          {" "}
                          — {prj.role}
                        </span>
                      ) : null}
                    </span>
                    {prj.period && (
                      <span
                        className="text-[0.84em] tabular-nums"
                        style={{ fontFamily: fontPair.monoFamily, color: muted }}
                      >
                        {prj.period}
                      </span>
                    )}
                  </div>
                  <p className="text-[0.92em]" style={{ color: bodyText }}>
                    {renderHighlightedText(prj.description, highlightMatches, "projects", prj.id)}
                  </p>
                </div>
              ))}
          </div>
        );

      case "recommendations":
        if (document.recommendations.filter((r) => r.visible).length === 0) return null;
        return (
          <div className="space-y-2">
            {document.recommendations
              .filter((r) => r.visible)
              .map((rec) => (
                <blockquote
                  key={rec.id}
                  className="border-l-2 pl-3"
                  style={{ borderColor: theme.accentColor }}
                >
                  <p className="italic text-[0.92em]" style={{ color: bodyText }}>
                    «{rec.quote}»
                  </p>
                  <footer className="mt-0.5 text-[0.85em]" style={{ color: muted }}>
                    {rec.authorName} · {rec.authorRole}, {rec.company}
                  </footer>
                </blockquote>
              ))}
          </div>
        );

      case "custom":
        if (!section.customItems || section.customItems.length === 0) return null;
        return (
          <div className="space-y-2">
            {section.customItems.map((item) => (
              <div key={item.id} className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="font-semibold" style={{ color: bodyText }}>
                    {item.heading}
                    {item.subheading ? (
                      <span className="font-normal" style={{ color: muted }}>
                        {" "}
                        · {item.subheading}
                      </span>
                    ) : null}
                  </div>
                  {item.period && (
                    <span
                      className="text-[0.84em] tabular-nums"
                      style={{ fontFamily: fontPair.monoFamily, color: muted }}
                    >
                      {item.period}
                    </span>
                  )}
                </div>
                {item.description && (
                  <p className="text-[0.92em]" style={{ color: muted }}>
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        );
    }
  };

  const renderSectionHeading = (title: string, styleKind: "rule" | "caps" | "badge") => {
    if (styleKind === "rule") {
      return (
        <div
          className="mb-2 border-b pb-1 font-bold uppercase tracking-wider"
          style={{
            fontFamily: fontPair.headingFamily,
            fontSize: `${Math.round(baseFontPx * theme.headingScale)}px`,
            color: theme.primaryColor,
            borderColor: `${theme.accentColor}55`,
          }}
        >
          {title}
        </div>
      );
    }

    if (styleKind === "badge") {
      return (
        <div className="mb-2 flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-xs"
            style={{ backgroundColor: theme.accentColor }}
          />
          <span
            className="font-bold uppercase tracking-wider"
            style={{
              fontFamily: fontPair.monoFamily,
              fontSize: `${Math.round(baseFontPx * 0.98)}px`,
              color: theme.primaryColor,
            }}
          >
            {title}
          </span>
        </div>
      );
    }

    return (
      <div
        className="mb-1.5 font-bold uppercase tracking-widest"
        style={{
          fontFamily: fontPair.headingFamily,
          fontSize: `${Math.round(baseFontPx * 0.95)}px`,
          color: theme.accentColor,
        }}
      >
        {title}
      </div>
    );
  };

  const sheetBaseStyle: React.CSSProperties = {
    width: "794px",
    minHeight: "1123px",
    backgroundColor: theme.pageBackground,
    color: theme.textColor,
    fontFamily: fontPair.bodyFamily,
    fontSize: `${baseFontPx}px`,
    lineHeight: theme.lineHeight,
  };

  /* 1. КЛАССИЧЕСКИЙ: 1-колоночная редакционная вёрстка с антиквой и фото справа */
  if (theme.templateId === "classic") {
    return (
      <article
        className={cn("a4-print-sheet relative box-border text-left", className)}
        style={{ ...sheetBaseStyle, padding: `${paddingPx}px` }}
      >
        <header
          className="flex items-start justify-between gap-6 border-b-2 pb-4"
          style={{ borderColor: theme.primaryColor }}
        >
          <div className="space-y-1.5">
            <h1
              className="font-bold tracking-tight"
              style={{
                fontFamily: fontPair.headingFamily,
                fontSize: `${Math.round(baseFontPx * 2.15)}px`,
                lineHeight: 1.15,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName}
            </h1>
            <div
              className="font-semibold"
              style={{
                fontSize: `${Math.round(baseFontPx * 1.18)}px`,
                color: theme.accentColor,
              }}
            >
              {personal.targetRole}
            </div>
            <div
              className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[0.9em]"
              style={{ color: theme.mutedColor }}
            >
              {contactItems.map((c, idx) => (
                <span key={idx}>
                  {idx > 0 ? "· " : ""}
                  {c}
                </span>
              ))}
            </div>
          </div>
          <AvatarBlock document={document} accentColor={theme.accentColor} size={84} />
        </header>

        <div className="mt-4 flex flex-col" style={{ gap: `${theme.sectionGapPx}px` }}>
          {orderedSections.map((sec) => {
            const body = renderSectionContent(sec);
            if (!body) return null;
            return (
              <section key={sec.id}>
                {renderSectionHeading(sec.title, "rule")}
                {body}
              </section>
            );
          })}
        </div>
      </article>
    );
  }

  /* 2. МИНИМАЛИСТИЧНЫЙ: Швейцарская сетка 28/72 — заголовки секций в левой колонке */
  if (theme.templateId === "minimal") {
    return (
      <article
        className={cn("a4-print-sheet relative box-border text-left", className)}
        style={{ ...sheetBaseStyle, padding: `${paddingPx}px` }}
      >
        <header className="grid grid-cols-[28%_1fr] gap-6 border-b pb-5" style={{ borderColor: `${theme.textColor}18` }}>
          <div className="flex flex-col justify-between gap-3">
            <AvatarBlock document={document} accentColor={theme.accentColor} size={74} />
            <div className="space-y-0.5 text-[0.86em]" style={{ color: theme.mutedColor }}>
              {contactItems.map((c, idx) => (
                <div key={idx} className="truncate">
                  {c}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <h1
              className="font-bold tracking-tight"
              style={{
                fontFamily: fontPair.headingFamily,
                fontSize: `${Math.round(baseFontPx * 2.3)}px`,
                lineHeight: 1.1,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName}
            </h1>
            <div
              className="mt-1.5 font-medium"
              style={{
                fontSize: `${Math.round(baseFontPx * 1.15)}px`,
                color: theme.accentColor,
              }}
            >
              {personal.targetRole}
            </div>
          </div>
        </header>

        <div className="mt-5 flex flex-col" style={{ gap: `${theme.sectionGapPx + 2}px` }}>
          {orderedSections.map((sec) => {
            const body = renderSectionContent(sec);
            if (!body) return null;
            return (
              <section key={sec.id} className="grid grid-cols-[28%_1fr] gap-6">
                <div className="pt-0.5">
                  <span
                    className="text-[0.86em] font-bold uppercase tracking-widest"
                    style={{
                      fontFamily: fontPair.monoFamily,
                      color: theme.accentColor,
                    }}
                  >
                    {sec.title}
                  </span>
                </div>
                <div>{body}</div>
              </section>
            );
          })}
        </div>
      </article>
    );
  }

  /* 3. КОРПОРАТИВНЫЙ: Верхний акцентный баннер + правый сайдбар 35% */
  if (theme.templateId === "corporate") {
    const defaultMain: ResumeSectionType[] = ["summary", "experience", "projects", "recommendations", "custom"];
    const mainSections = orderedSections.filter((s) =>
      s.columnHint ? s.columnHint === "main" : defaultMain.includes(s.type)
    );
    const sideSections = orderedSections.filter((s) =>
      s.columnHint ? s.columnHint === "side" : !defaultMain.includes(s.type)
    );

    return (
      <article
        className={cn("a4-print-sheet relative box-border text-left", className)}
        style={sheetBaseStyle}
      >
        <header
          className="flex items-center justify-between gap-6 text-white"
          style={{
            backgroundColor: theme.primaryColor,
            padding: `${Math.max(24, paddingPx - 8)}px ${paddingPx}px`,
          }}
        >
          <div className="space-y-1">
            <div
              className="text-[0.82em] uppercase tracking-widest opacity-80"
              style={{ fontFamily: fontPair.monoFamily }}
            >
              {personal.grade ? `${personal.grade} · ` : ""}
              {personal.city}
            </div>
            <h1
              className="font-bold tracking-tight"
              style={{
                fontFamily: fontPair.headingFamily,
                fontSize: `${Math.round(baseFontPx * 2.1)}px`,
                lineHeight: 1.12,
              }}
            >
              {personal.fullName}
            </h1>
            <div className="text-[1.12em] font-medium opacity-95">{personal.targetRole}</div>
          </div>
          <AvatarBlock document={document} accentColor="#FFFFFF" size={82} />
        </header>
        <div className="h-1.5 w-full" style={{ backgroundColor: theme.accentColor }} />

        <div
          className="grid grid-cols-[1fr_34%] gap-7"
          style={{ padding: `${paddingPx}px` }}
        >
          <div className="flex flex-col" style={{ gap: `${theme.sectionGapPx}px` }}>
            {mainSections.map((sec) => {
              const body = renderSectionContent(sec);
              if (!body) return null;
              return (
                <section key={sec.id}>
                  {renderSectionHeading(sec.title, "rule")}
                  {body}
                </section>
              );
            })}
          </div>

          <aside
            className="flex flex-col border-l pl-5"
            style={{
              gap: `${theme.sectionGapPx}px`,
              borderColor: `${theme.textColor}16`,
            }}
          >
            <section>
              {renderSectionHeading("Контакты", "caps")}
              <div className="space-y-1 text-[0.9em]" style={{ color: theme.textColor }}>
                {contactItems.map((c, idx) => (
                  <div key={idx} className="break-words">
                    {c}
                  </div>
                ))}
              </div>
            </section>
            {sideSections.map((sec) => {
              const body = renderSectionContent(sec, { compact: true });
              if (!body) return null;
              return (
                <section key={sec.id}>
                  {renderSectionHeading(sec.title, "caps")}
                  {body}
                </section>
              );
            })}
          </aside>
        </div>
      </article>
    );
  }

  /* 4. КРЕАТИВНЫЙ: Полновысотная тонированная боковая панель 33% */
  if (theme.templateId === "creative") {
    const defaultSide: ResumeSectionType[] = ["skills", "languages", "education", "courses"];
    const sideSections = orderedSections.filter((s) =>
      s.columnHint ? s.columnHint === "side" : defaultSide.includes(s.type)
    );
    const mainSections = orderedSections.filter((s) =>
      s.columnHint ? s.columnHint === "main" : !defaultSide.includes(s.type)
    );

    return (
      <article
        className={cn("a4-print-sheet relative grid grid-cols-[33%_1fr] text-left", className)}
        style={sheetBaseStyle}
      >
        <aside
          className="flex flex-col text-white"
          style={{
            backgroundColor: theme.primaryColor,
            padding: `${paddingPx}px ${Math.round(paddingPx * 0.8)}px`,
            gap: `${theme.sectionGapPx}px`,
          }}
        >
          <div className="flex flex-col items-start gap-3">
            <AvatarBlock document={document} accentColor="#FFFFFF" size={92} />
            <div className="space-y-1 border-t border-white/20 pt-3 text-[0.88em] text-white/90 w-full">
              {contactItems.map((c, idx) => (
                <div key={idx} className="break-words">
                  {c}
                </div>
              ))}
            </div>
          </div>

          {sideSections.map((sec) => {
            const body = renderSectionContent(sec, { compact: true, inverseText: true });
            if (!body) return null;
            return (
              <section key={sec.id}>
                <div
                  className="mb-2 border-b border-white/25 pb-1 text-[0.92em] font-bold uppercase tracking-wider text-white"
                  style={{ fontFamily: fontPair.headingFamily }}
                >
                  {sec.title}
                </div>
                {body}
              </section>
            );
          })}
        </aside>

        <main
          className="flex flex-col"
          style={{ padding: `${paddingPx}px`, gap: `${theme.sectionGapPx}px` }}
        >
          <header className="border-b-2 pb-4" style={{ borderColor: theme.accentColor }}>
            <h1
              className="font-bold tracking-tight"
              style={{
                fontFamily: fontPair.headingFamily,
                fontSize: `${Math.round(baseFontPx * 2.4)}px`,
                lineHeight: 1.08,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName}
            </h1>
            <div
              className="mt-1.5 font-semibold"
              style={{
                fontSize: `${Math.round(baseFontPx * 1.18)}px`,
                color: theme.accentColor,
              }}
            >
              {personal.targetRole}
            </div>
          </header>

          {mainSections.map((sec) => {
            const body = renderSectionContent(sec);
            if (!body) return null;
            return (
              <section key={sec.id}>
                {renderSectionHeading(sec.title, "caps")}
                {body}
              </section>
            );
          })}
        </main>
      </article>
    );
  }

  /* 5. ТЕХНОЛОГИЧНЫЙ: Модульная инженерная сетка с моноширинными метаданными */
  return (
    <article
      className={cn("a4-print-sheet relative box-border text-left", className)}
      style={{ ...sheetBaseStyle, padding: `${paddingPx}px` }}
    >
      <header
        className="flex items-center justify-between gap-5 rounded-lg border p-4"
        style={{
          borderColor: `${theme.accentColor}38`,
          backgroundColor: `${theme.accentColor}08`,
        }}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className="font-bold tracking-tight"
              style={{
                fontFamily: fontPair.headingFamily,
                fontSize: `${Math.round(baseFontPx * 2.05)}px`,
                lineHeight: 1.12,
                color: theme.primaryColor,
              }}
            >
              {personal.fullName}
            </h1>
            {personal.grade && (
              <span
                className="rounded px-2 py-0.5 text-[0.78em] font-semibold text-white"
                style={{
                  fontFamily: fontPair.monoFamily,
                  backgroundColor: theme.accentColor,
                }}
              >
                {personal.grade}
              </span>
            )}
          </div>
          <div
            className="font-semibold"
            style={{
              fontFamily: fontPair.monoFamily,
              fontSize: `${Math.round(baseFontPx * 1.05)}px`,
              color: theme.accentColor,
            }}
          >
            {personal.targetRole}
          </div>
          <div
            className="flex flex-wrap gap-x-3 gap-y-0.5 pt-1 text-[0.84em]"
            style={{ fontFamily: fontPair.monoFamily, color: theme.mutedColor }}
          >
            {contactItems.map((c, idx) => (
              <span key={idx}>{c}</span>
            ))}
          </div>
        </div>
        <AvatarBlock document={document} accentColor={theme.accentColor} size={74} />
      </header>

      <div className="mt-4 flex flex-col" style={{ gap: `${theme.sectionGapPx}px` }}>
        {orderedSections.map((sec) => {
          const body = renderSectionContent(sec);
          if (!body) return null;
          return (
            <section
              key={sec.id}
              className="border-t pt-2.5"
              style={{ borderColor: `${theme.textColor}12` }}
            >
              {renderSectionHeading(sec.title, "badge")}
              {body}
            </section>
          );
        })}
      </div>
    </article>
  );
}
