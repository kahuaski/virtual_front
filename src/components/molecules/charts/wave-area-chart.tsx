import { useId } from "react";
import {
  buildSmoothAreaPath,
  buildSmoothLinePath,
  buildYAxisTicks,
  formatCurrencyCompact,
  formatCurrencyFull,
  type ChartPoint,
} from "@/lib/charts/chart-geometry";

export interface WaveSeriesPoint {
  label: string;
  fullLabel: string;
  value: number;
  ordersCount?: number;
}

export interface WaveAreaChartProps {
  series: WaveSeriesPoint[];
  currency?: string | null;
  ariaLabel?: string;
}

const VIEW_WIDTH = 640;
const VIEW_HEIGHT = 210;
const PAD_LEFT = 54;
const PAD_RIGHT = 14;
const PAD_TOP = 16;
const PAD_BOTTOM = 30;
const PLOT_WIDTH = VIEW_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_HEIGHT = VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM;
const BASELINE_Y = PAD_TOP + PLOT_HEIGHT;

export function WaveAreaChart({
  series,
  currency = "USD",
  ariaLabel = "Gráfico de evolución de ventas",
}: WaveAreaChartProps) {
  const gradientId = useId();

  const maxValue = Math.max(...series.map((entry) => entry.value), 0);
  const ticks = buildYAxisTicks(maxValue, 4);
  const yMax = ticks[ticks.length - 1] || 40;

  const points: ChartPoint[] = series.map((entry, index) => {
    const x =
      series.length <= 1
        ? PAD_LEFT + PLOT_WIDTH / 2
        : PAD_LEFT + (index / (series.length - 1)) * PLOT_WIDTH;
    const ratio = yMax > 0 ? Math.max(0, Math.min(1, entry.value / yMax)) : 0;
    const y = BASELINE_Y - ratio * PLOT_HEIGHT;
    return {
      x,
      y,
      value: entry.value,
      label: entry.label,
      fullLabel: entry.fullLabel,
    };
  });

  const areaPath = buildSmoothAreaPath(points, BASELINE_Y, PAD_TOP);
  const linePath = buildSmoothLinePath(points, BASELINE_Y, PAD_TOP);

  // Pick 5 evenly spaced x-axis labels + vertical gridlines (like "3 Oct, 9 Oct, 15 Oct, 21 Oct, 27 Oct")
  const xTickIndices = new Set<number>();
  if (points.length <= 7) {
    points.forEach((_, idx) => xTickIndices.add(idx));
  } else {
    const targetTicks = 5;
    for (let i = 0; i < targetTicks; i += 1) {
      const idx = Math.round((i * (points.length - 1)) / (targetTicks - 1));
      xTickIndices.add(idx);
    }
  }

  return (
    <div className="w-full min-w-0">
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
              stopOpacity="0.42"
            />
            <stop
              offset="85%"
              stopColor="var(--color-primary)"
              stopOpacity="0.09"
            />
            <stop
              offset="100%"
              stopColor="var(--color-primary)"
              stopOpacity="0.02"
            />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y labels */}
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
              />
              <text
                x={PAD_LEFT - 10}
                y={y + 4}
                textAnchor="end"
                fill="var(--color-muted)"
                fontSize="11"
                className="font-mono tabular-nums"
              >
                {tick === 0 ? "0" : formatCurrencyCompact(tick, currency)}
              </text>
            </g>
          );
        })}

        {/* Vertical axis spine + subtle vertical gridlines */}
        <line
          x1={PAD_LEFT}
          y1={PAD_TOP}
          x2={PAD_LEFT}
          y2={BASELINE_Y}
          stroke="var(--color-line)"
          strokeWidth="1.25"
        />
        {points.map((point, index) =>
          xTickIndices.has(index) ? (
            <g key={`x-${point.fullLabel}`}>
              {index > 0 ? (
                <line
                  x1={point.x}
                  y1={PAD_TOP}
                  x2={point.x}
                  y2={BASELINE_Y}
                  stroke="var(--color-line)"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
              ) : null}
              <text
                x={point.x}
                y={VIEW_HEIGHT - 8}
                textAnchor={
                  index === 0
                    ? "start"
                    : index === points.length - 1
                      ? "end"
                      : "middle"
                }
                fill="var(--color-muted)"
                fontSize="11"
                className="tabular-nums"
              >
                {point.label}
              </text>
            </g>
          ) : null,
        )}

        {/* Smooth filled area under wave */}
        {areaPath ? <path d={areaPath} fill={`url(#${gradientId})`} /> : null}

        {/* Smooth main wave curve */}
        {linePath ? (
          <path
            d={linePath}
            fill="none"
            stroke="var(--color-primary-strong)"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Interactive hover columns & dots (pure CSS + native SVG title, 0 JS) */}
        {points.map((point, index) => {
          const orders = series[index]?.ordersCount;
          return (
            <g key={point.fullLabel} className="group">
              <rect
                x={point.x - 8}
                y={PAD_TOP}
                width={16}
                height={PLOT_HEIGHT}
                fill="transparent"
              />
              <line
                x1={point.x}
                y1={PAD_TOP}
                x2={point.x}
                y2={BASELINE_Y}
                stroke="var(--color-primary-strong)"
                strokeOpacity="0.25"
                strokeWidth="1"
                className="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="4.5"
                fill="var(--color-primary)"
                stroke="var(--color-surface)"
                strokeWidth="2"
                className="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              />
              <title>
                {point.label} ({point.fullLabel}):{" "}
                {formatCurrencyFull(point.value, currency)}
                {orders !== undefined ? ` · ${orders} órdenes` : ""}
              </title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
