import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import { Card } from "@/components/atoms/card";
import { cn } from "@/lib/ui/cn";
import { iconBoxStyles, type IconBoxTone } from "@/lib/ui/variants";

export type KpiTone = "primary" | "success" | "accent" | "danger";

const kpiIconTones: Record<KpiTone, IconBoxTone> = {
  primary: "primary",
  success: "success",
  accent: "accent",
  danger: "danger",
};

const dotClasses: Record<KpiTone, string> = {
  primary: "bg-primary",
  success: "bg-success",
  accent: "bg-accent",
  danger: "bg-danger",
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
      className="flex min-w-0 items-start justify-between gap-2.5 p-3.5 transition-colors duration-150 hover:border-primary-line sm:gap-4 sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 shrink-0 rounded-full",
              dotClasses[tone],
            )}
          />
          <p
            className={cn(
              "truncate text-[10px] font-semibold tracking-wider uppercase sm:text-[11px]",
              labelClasses[tone],
            )}
          >
            {label}
          </p>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5 sm:mt-2.5 sm:gap-2">
          <p
            className={cn(
              "truncate text-xl font-bold tracking-tight tabular-nums sm:text-3xl",
              valueClasses[tone],
            )}
          >
            {value}
          </p>
          {badge ? (
            <Badge
              variant="primary"
              size="sm"
              className="px-1.5 py-0.5 text-[10px] sm:text-[11px]"
            >
              {badge}
            </Badge>
          ) : null}
        </div>
      </div>

      <span
        aria-hidden="true"
        className={iconBoxStyles({
          tone: kpiIconTones[tone],
          size: "sm",
          className: "sm:h-10 sm:w-10",
        })}
      >
        {icon}
      </span>
    </Card>
  );
}
