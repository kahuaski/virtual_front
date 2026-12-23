import type { ReactNode } from "react";
import { Card } from "@/components/atoms/card";
import {
  buildSparklineBars,
  type ComparisonDelta,
} from "@/lib/charts/chart-geometry";
import { cn } from "@/lib/ui/cn";

export type SparklineTone = "primary" | "accent" | "neutral";

export interface SparklineKpiCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  delta?: ComparisonDelta;
  comparisonCaption?: string;
  series: number[];
  tone?: SparklineTone;
}

const iconCircleClass: Record<SparklineTone, string> = {
  primary: "bg-primary-soft text-primary-strong border border-primary-line/70",
  accent: "bg-accent-soft text-accent-strong border border-accent-line/70",
  neutral: "bg-background text-foreground border border-line",
};

const barToneClass: Record<SparklineTone, string> = {
  primary: "bg-primary-strong",
  accent: "bg-accent",
  neutral: "bg-foreground/70",
};

export function SparklineKpiCard({
  label,
  value,
  icon,
  delta,
  comparisonCaption = "vs. periodo anterior",
  series,
  tone = "primary",
}: SparklineKpiCardProps) {
  const bars = buildSparklineBars(series, 10);

  return (
    <Card
      padding="md"
      className="flex min-w-0 items-center justify-between gap-4 transition-colors duration-150 hover:border-primary-line"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            iconCircleClass[tone],
          )}
        >
          {icon}
        </span>

        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-muted">{label}</p>
          <p className="mt-0.5 truncate text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-[26px]">
            {value}
          </p>
          {delta && delta.percent !== null ? (
            <p className="mt-1 flex flex-wrap items-center gap-1 text-[11px] tabular-nums">
              <span
                className={cn(
                  "font-bold",
                  delta.direction === "up"
                    ? "text-success"
                    : delta.direction === "down"
                      ? "text-danger"
                      : "text-muted",
                )}
              >
                {delta.direction === "up"
                  ? "↗"
                  : delta.direction === "down"
                    ? "↘"
                    : "→"}{" "}
                {delta.formatted}
              </span>
              <span className="text-muted">{comparisonCaption}</span>
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-muted">En el periodo actual</p>
          )}
        </div>
      </div>

      {/* Pure CSS pill-bar sparkline (0 JS, SSR-native) */}
      <div
        role="img"
        aria-label={`Tendencia diaria de ${label}`}
        className="flex h-12 shrink-0 items-end gap-1 pt-1"
      >
        {bars.map((bar, index) => {
          const isRecent = index >= Math.max(0, bars.length - 3);
          return (
            <span
              key={index}
              title={`${label}: ${bar.value}`}
              style={{ height: `${bar.heightPercent}%` }}
              className={cn(
                "w-1.5 rounded-full transition-transform duration-150 hover:scale-y-110",
                barToneClass[tone],
                isRecent ? "opacity-95" : "opacity-35",
              )}
            />
          );
        })}
      </div>
    </Card>
  );
}
