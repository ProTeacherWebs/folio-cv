import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "accent" | "warm" | "success";
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
    neutral:
      "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
    accent:
      "bg-blue-500/10 text-[var(--accent-primary)] border-blue-500/25",
    warm:
      "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)] border-amber-500/30",
    success:
      "bg-teal-500/10 text-[var(--accent-success)] border-teal-500/25",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
