import { useId } from "react";
import {
  buildSmoothAreaPath,
  buildSmoothLinePath,
  buildYAxisTicks,
  formatCurrencyCompact,
  type ChartPoint,
} from "@/lib/charts/chart-geometry";

export interface ComparisonSeriesItem {
  label: string;
  fullLabel: string;
  value: number;
}

export interface ComparisonAreaChartProps {
  current: ComparisonSeriesItem[];
  previous?: ComparisonSeriesItem[];
  currency?: string | null;
  currentLabel?: string;
  previousLabel?: string;
  ariaLabel?: string;
}

const VIEW_WIDTH = 560;
const VIEW_HEIGHT = 216;
const PAD_LEFT = 54;
const PAD_RIGHT = 18;
const PAD_TOP = 28;
const PAD_BOTTOM = 30;
const PLOT_WIDTH = VIEW_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_HEIGHT = VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM;
const BASELINE_Y = PAD_TOP + PLOT_HEIGHT;

function mapSeriesToPoints(
  series: ComparisonSeriesItem[],
  yMax: number,
): ChartPoint[] {
  if (series.length === 0) {
    return [];
  }
  const safeMax = yMax > 0 ? yMax : 1;
  return series.map((entry, index) => {
    const x =
      series.length === 1
        ? PAD_LEFT + PLOT_WIDTH / 2
        : PAD_LEFT + (index / (series.length - 1)) * PLOT_WIDTH;
    const ratio = Math.max(0, Math.min(1, entry.value / safeMax));
    const y = BASELINE_Y - ratio * PLOT_HEIGHT;
    return {
      x,
      y,
      value: entry.value,
      label: entry.label,
      fullLabel: entry.fullLabel,
    };
  });
}

export function ComparisonAreaChart({
  current,
  previous = [],
  currency = "USD",
  currentLabel = "Periodo actual",
  previousLabel = "Periodo anterior",
  ariaLabel = "Gráfico de ventas netas comparativo",
}: ComparisonAreaChartProps) {
  const gradientId = useId();

  const maxValue = Math.max(
    ...current.map((entry) => entry.value),
    ...previous.map((entry) => entry.value),
    0,
  );
  const ticks = buildYAxisTicks(maxValue, 3);
  const yMax = ticks[ticks.length - 1] || 30;

  const currentPoints = mapSeriesToPoints(current, yMax);
  const previousPoints = mapSeriesToPoints(previous, yMax);

  const currentAreaPath = buildSmoothAreaPath(
    currentPoints,
    BASELINE_Y,
    PAD_TOP,
  );
  const currentLinePath = buildSmoothLinePath(
    currentPoints,
    BASELINE_Y,
    PAD_TOP,
  );
  const previousLinePath = buildSmoothLinePath(
    previousPoints,
    BASELINE_Y,
    PAD_TOP,
  );

  // Thin out x-axis & point value labels cleanly on longer ranges (15/30/90d)
  const labelStride =
    currentPoints.length <= 8
      ? 1
      : currentPoints.length <= 16
        ? 2
        : Math.ceil(currentPoints.length / 7);
  const showPointValues = currentPoints.length <= 10;

  return (
    <div className="w-full min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-primary-strong ring-2 ring-primary/50"
          />
          {currentLabel}
        </span>
        {previousPoints.length > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-4 border-t-2 border-dashed border-muted/70"
            />
            {previousLabel}
          </span>
        ) : null}
      </div>

      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="img"
        aria-label={ariaLabel}
        className="block h-auto w-full overflow-visible select-none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-primary)"
              stopOpacity="0.34"
            />
            <stop
              offset="100%"
              stopColor="var(--color-primary)"
              stopOpacity="0.02"
            />
          </linearGradient>
        </defs>

        {/* Horizontal Y-axis gridlines & labels */}
        {ticks.map((tick) => {
          const y = BASELINE_Y - (tick / yMax) * PLOT_HEIGHT;
          return (
            <g key={tick}>
              <line
                x1={PAD_LEFT}
                y1={y}
                x2={VIEW_WIDTH - PAD_RIGHT}
                y2={y}
                stroke="var(--color-line)"
                strokeWidth="1"
                strokeDasharray={tick === 0 ? undefined : "3 4"}
              />
              <text
                x={PAD_LEFT - 10}
                y={y + 4}
                textAnchor="end"
                fill="var(--color-muted)"
                fontSize="11"
                className="font-mono tabular-nums"
              >
                {formatCurrencyCompact(tick, currency)}
              </text>
            </g>
          );
        })}

        {/* Previous period dashed comparison line */}
        {previousLinePath ? (
          <path
            d={previousLinePath}
            fill="none"
            stroke="var(--color-muted)"
            strokeOpacity="0.55"
            strokeWidth="1.75"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        ) : null}

        {/* Current period smooth gradient area */}
        {currentAreaPath ? (
          <path d={currentAreaPath} fill={`url(#${gradientId})`} />
        ) : null}

        {/* Current period main line */}
        {currentLinePath ? (
          <path
            d={currentLinePath}
            fill="none"
            stroke="var(--color-primary-strong)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Data nodes + labels */}
        {currentPoints.map((point, index) => {
          const shouldRenderXLabel =
            index % labelStride === 0 || index === currentPoints.length - 1;
          const prevPoint = previousPoints[index];

          return (
            <g key={point.fullLabel} className="group">
              {/* Hover guide line */}
              <line
                x1={point.x}
                y1={PAD_TOP}
                x2={point.x}
                y2={BASELINE_Y}
                stroke="var(--color-primary-line)"
                strokeWidth="1"
                className="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              />

              {/* Accessible tooltip */}
              <title>
                {point.fullLabel}:{" "}
                {formatCurrencyCompact(point.value, currency)}
                {prevPoint
                  ? ` (${previousLabel}: ${formatCurrencyCompact(prevPoint.value, currency)})`
                  : ""}
              </title>

              {/* Value label above node */}
              {showPointValues ? (
                <text
                  x={point.x}
                  y={Math.max(12, point.y - 10)}
                  textAnchor="middle"
                  fill="var(--color-foreground)"
                  fontSize="11"
                  fontWeight="600"
                  className="tabular-nums"
                >
                  {Math.round(point.value)}
                </text>
              ) : null}

              {/* Point circle */}
              <circle
                cx={point.x}
                cy={point.y}
                r={showPointValues ? 4.25 : 3}
                fill="var(--color-primary)"
                stroke="var(--color-surface)"
                strokeWidth="2"
                className="[transform-origin:center] transition-transform duration-150 [transform-box:fill-box] group-hover:scale-125"
              />

              {/* X-axis label */}
              {shouldRenderXLabel ? (
                <text
                  x={point.x}
                  y={VIEW_HEIGHT - 8}
                  textAnchor="middle"
                  fill="var(--color-muted)"
                  fontSize="11"
                  className="tabular-nums"
                >
                  {point.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
