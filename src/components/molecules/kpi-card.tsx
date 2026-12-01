import type { ReactNode } from "react";
import { Card } from "@/components/atoms/card";

export type KpiTone = "primary" | "success" | "accent" | "danger";

const iconBoxClasses: Record<KpiTone, string> = {
  primary: "border-primary-line bg-primary-soft text-primary",
  success: "border-success/30 bg-surface text-success",
  accent: "border-accent-line bg-accent-soft text-accent-strong",
  danger: "border-danger/30 bg-surface text-danger",
};

const valueClasses: Record<KpiTone, string> = {
  primary: "text-foreground",
  success: "text-foreground",
  accent: "text-foreground",
  danger: "text-danger",
};

const labelClasses: Record<KpiTone, string> = {
  primary: "text-muted",
  success: "text-muted",
  accent: "text-muted",
  danger: "text-danger",
};

export interface KpiCardProps {
  label: string;
  value: ReactNode;
  badge?: string;
  tone?: KpiTone;
  icon: ReactNode;
}

export function KpiCard({
  label,
  value,
  badge,
  tone = "primary",
  icon,
}: KpiCardProps) {
  return (
    <Card
      padding="none"
      className="flex min-w-0 items-center justify-between gap-2.5 p-3.5 sm:gap-4 sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-[10px] font-semibold tracking-wider uppercase sm:text-[11px] ${labelClasses[tone]}`}
        >
          {label}
        </p>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <p
            className={`truncate text-lg font-bold tracking-tight sm:text-2xl ${valueClasses[tone]}`}
          >
            {value}
          </p>
          {badge ? (
            <span className="shrink-0 rounded-ui border border-primary-line bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary-strong sm:text-[11px]">
              {badge}
            </span>
          ) : null}
        </div>
      </div>

      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-ui border sm:h-10 sm:w-10 ${iconBoxClasses[tone]}`}
      >
        {icon}
      </span>
    </Card>
  );
}
