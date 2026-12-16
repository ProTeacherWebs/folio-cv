"use client";

import Link from "next/link";
import { FileText, Sparkle } from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function AppHeader({
  rightSlot,
}: {
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--accent-primary)] transition-colors group-hover:border-[var(--accent-primary)]">
            <FileText size={18} weight="duotone" />
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              FolioCV
            </span>
            <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
              A4 · PORTFOLIO · AI
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] md:flex">
            <Sparkle size={14} weight="fill" className="text-[var(--accent-warm)]" />
            <span>Локальное хранилище · Без регистрации</span>
          </div>
          {rightSlot}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
