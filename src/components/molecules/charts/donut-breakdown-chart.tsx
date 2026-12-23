import {
  computeDonutArcs,
  type DonutSegmentInput,
} from "@/lib/charts/chart-geometry";

export interface DonutBreakdownChartProps {
  segments: DonutSegmentInput[];
  centerValue: string | number;
  centerLabel: string;
  ariaLabel?: string;
}

const SIZE = 148;
const CENTER = SIZE / 2;
const RADIUS = 54;
const STROKE_WIDTH = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutBreakdownChart({
  segments,
  centerValue,
  centerLabel,
  ariaLabel = "Distribución por canal",
}: DonutBreakdownChartProps) {
  const arcs = computeDonutArcs(segments, RADIUS);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div className="relative h-[148px] w-[148px] shrink-0">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={ariaLabel}
          className="h-full w-full -rotate-90"
        >
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="var(--color-background)"
            strokeWidth={STROKE_WIDTH}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.id}
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke={arc.color}
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${arc.dashLength.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`}
              strokeDashoffset={arc.dashOffset.toFixed(2)}
              className="transition-opacity duration-150 hover:opacity-80"
            >
              <title>
                {arc.label}: {arc.value} ({arc.sharePercent.toFixed(1)}%)
              </title>
            </circle>
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
          <span className="text-xl font-extrabold text-foreground">
            {centerValue}
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
            {centerLabel}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-1.5 text-xs tabular-nums">
        {arcs.map((arc) => (
          <li
            key={arc.id}
            className="flex items-center justify-between gap-2 rounded-ui px-2 py-1 hover:bg-background/80"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: arc.color }}
              />
              <span className="truncate font-medium text-foreground">
                {arc.label}
              </span>
            </div>
            <span className="shrink-0 font-semibold text-muted">
              {arc.sharePercent.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
