import type { SalesReportItem } from "@/types/api";

export interface ChartPoint {
  x: number;
  y: number;
  value: number;
  label: string;
  fullLabel: string;
}

export interface DailySeriesBucket {
  isoDate: string;
  shortLabel: string;
  netRevenue: number;
  ordersCount: number;
  unitsSold: number;
  averageTicket: number;
}

export interface ComparisonDelta {
  percent: number | null;
  direction: "up" | "down" | "flat";
  formatted: string;
}

export interface DonutSegmentInput {
  id: string;
  label: string;
  value: number;
  color: string;
}

export interface DonutSegmentArc extends DonutSegmentInput {
  sharePercent: number;
  dashLength: number;
  dashOffset: number;
}

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function toUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatShortBucketDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return SHORT_DATE_FORMATTER.format(parsed).replace(".", "");
}

export function buildDailySeries(
  fromDate: Date,
  days: number,
  items: SalesReportItem[],
): DailySeriesBucket[] {
  const safeDays = Math.max(1, Math.min(90, Math.floor(days)));
  const byDay = new Map<string, SalesReportItem>();
  for (const item of items) {
    byDay.set(item.bucket.slice(0, 10), item);
  }

  const startUtc = new Date(
    Date.UTC(
      fromDate.getUTCFullYear(),
      fromDate.getUTCMonth(),
      fromDate.getUTCDate(),
    ),
  );

  const result: DailySeriesBucket[] = [];
  for (let offset = 0; offset < safeDays; offset += 1) {
    const day = new Date(startUtc.getTime() + offset * 86_400_000);
    const isoDate = toUtcDateKey(day);
    const found = byDay.get(isoDate);
    const netRevenue = found ? Number(found.netRevenue) || 0 : 0;
    const ordersCount = found ? found.ordersCount : 0;
    const unitsSold = found ? found.unitsSold : 0;
    const averageTicket = ordersCount > 0 ? netRevenue / ordersCount : 0;

    result.push({
      isoDate,
      shortLabel: formatShortBucketDate(isoDate),
      netRevenue,
      ordersCount,
      unitsSold,
      averageTicket,
    });
  }

  return result;
}

export function computePeriodDelta(
  currentValue: number,
  previousValue: number | null,
): ComparisonDelta {
  if (previousValue === null || !Number.isFinite(previousValue)) {
    return { percent: null, direction: "flat", formatted: "—" };
  }

  if (previousValue === 0) {
    if (currentValue === 0) {
      return { percent: 0, direction: "flat", formatted: "0.0%" };
    }
    return { percent: 100, direction: "up", formatted: "100%" };
  }

  const rawPercent =
    ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
  const rounded = Math.round(rawPercent * 10) / 10;

  if (Math.abs(rounded) < 0.05) {
    return { percent: 0, direction: "flat", formatted: "0.0%" };
  }

  return {
    percent: rounded,
    direction: rounded > 0 ? "up" : "down",
    formatted: `${Math.abs(rounded).toFixed(1)}%`,
  };
}

export function computeNiceYAxisMax(maxValue: number, steps = 3): number {
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    return steps * 10;
  }

  const rawStep = maxValue / steps;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const fraction = rawStep / magnitude;

  let niceFraction: number;
  if (fraction <= 1) {
    niceFraction = 1;
  } else if (fraction <= 2) {
    niceFraction = 2;
  } else if (fraction <= 2.5) {
    niceFraction = 2.5;
  } else if (fraction <= 5) {
    niceFraction = 5;
  } else {
    niceFraction = 10;
  }

  return niceFraction * magnitude * steps;
}

export function buildYAxisTicks(maxValue: number, steps = 3): number[] {
  const niceMax = computeNiceYAxisMax(maxValue, steps);
  const stepValue = niceMax / steps;
  return Array.from(
    { length: steps + 1 },
    (_, index) => Math.round(index * stepValue * 100) / 100,
  );
}

/**
 * Generates a smooth monotone-like cubic Bezier SVG path through points
 * using Catmull-Rom tangents clamped to avoid vertical overshoot below baseline.
 */
export function buildSmoothLinePath(
  points: Pick<ChartPoint, "x" | "y">[],
  baselineY: number,
  topY: number,
): string {
  if (points.length === 0) {
    return "";
  }
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  }

  const clampY = (value: number) => Math.max(topY, Math.min(baselineY, value));

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return path;
}

export function buildSmoothAreaPath(
  points: Pick<ChartPoint, "x" | "y">[],
  baselineY: number,
  topY: number,
): string {
  if (points.length === 0) {
    return "";
  }
  const line = buildSmoothLinePath(points, baselineY, topY);
  const first = points[0];
  const last = points[points.length - 1];
  return `${line} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
}

export function buildSparklineBars(
  values: number[],
  maxBars = 12,
): Array<{ heightPercent: number; value: number }> {
  if (values.length === 0) {
    return [];
  }

  let sampled = values;
  if (values.length > maxBars) {
    const bucketSize = values.length / maxBars;
    sampled = Array.from({ length: maxBars }, (_, idx) => {
      const start = Math.floor(idx * bucketSize);
      const end = Math.max(start + 1, Math.floor((idx + 1) * bucketSize));
      const slice = values.slice(start, end);
      return slice.reduce((acc, item) => acc + item, 0);
    });
  }

  const maxVal = Math.max(...sampled, 0);
  return sampled.map((value) => ({
    value,
    heightPercent:
      maxVal <= 0
        ? 14
        : Math.max(14, Math.min(100, Math.round((value / maxVal) * 100))),
  }));
}

export function computeDonutArcs(
  segments: DonutSegmentInput[],
  radius: number,
): DonutSegmentArc[] {
  const positive = segments.filter((seg) => seg.value > 0);
  const total = positive.reduce((sum, seg) => sum + seg.value, 0);
  if (total <= 0) {
    return [];
  }

  const circumference = 2 * Math.PI * radius;
  let consumed = 0;

  return positive.map((seg) => {
    const share = seg.value / total;
    const dashLength = share * circumference;
    const arc: DonutSegmentArc = {
      ...seg,
      sharePercent: Math.round(share * 1000) / 10,
      dashLength,
      dashOffset: -consumed,
    };
    consumed += dashLength;
    return arc;
  });
}

export function formatCurrencyCompact(
  amount: number,
  currency: string | null | undefined,
): string {
  const symbol = !currency || currency === "USD" ? "$" : `${currency} `;
  if (Math.abs(amount) >= 10_000) {
    return `${symbol}${(amount / 1_000).toFixed(1)}k`;
  }
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return `${symbol}${amount.toLocaleString("es-EC", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  })}`;
}

export function formatCurrencyFull(
  amount: number,
  currency: string | null | undefined,
): string {
  const symbol = !currency || currency === "USD" ? "$" : `${currency} `;
  return `${symbol}${amount.toLocaleString("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
