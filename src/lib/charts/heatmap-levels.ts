import type {
  AnalyticsHeatmapCell,
  AnalyticsHeatmapResponse,
} from "@/types/api";

export type ActivityLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapTimeSlotDef {
  slotIndex: number;
  startHour: number;
  endHour: number;
  shortLabel: string;
  rangeLabel: string;
  periodName: string;
}

export interface LeveledHeatmapSlot {
  key: string;
  dayOfWeek: number;
  dayLabel: string;
  slotIndex: number;
  rangeLabel: string;
  periodName: string;
  visits: number;
  productViews: number;
  ordersCount: number;
  maxIntensity: number;
  level: ActivityLevel;
  containsPeak: boolean;
  peakHourInSlot: number;
}

export interface LeveledHeatmapDayRow {
  dayOfWeek: number;
  dayLabel: string;
  totalVisits: number;
  totalOrders: number;
  displayVolume: number;
  daySharePercent: number;
  slots: LeveledHeatmapSlot[];
}

export interface LevelDistributionItem {
  level: ActivityLevel;
  label: string;
  description: string;
  slotsCount: number;
  sharePercent: number;
}

export interface LeveledHeatmapSummary {
  rows: LeveledHeatmapDayRow[];
  levelDistribution: LevelDistributionItem[];
  volumeMetric: "visits" | "orders";
  totalVisits: number;
  totalProductViews: number;
  totalOrders: number;
  peakLabel: string;
  peakSlotKey: string | null;
  strongestDayLabel: string | null;
}

export const HEATMAP_DAY_LABELS = [
  "Dom",
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
] as const;

export const HEATMAP_TIME_SLOTS: HeatmapTimeSlotDef[] = [
  {
    slotIndex: 0,
    startHour: 0,
    endHour: 3,
    shortLabel: "00h",
    rangeLabel: "00:00–03:00",
    periodName: "Madrugada",
  },
  {
    slotIndex: 1,
    startHour: 3,
    endHour: 6,
    shortLabel: "03h",
    rangeLabel: "03:00–06:00",
    periodName: "Amanecer",
  },
  {
    slotIndex: 2,
    startHour: 6,
    endHour: 9,
    shortLabel: "06h",
    rangeLabel: "06:00–09:00",
    periodName: "Mañana temprana",
  },
  {
    slotIndex: 3,
    startHour: 9,
    endHour: 12,
    shortLabel: "09h",
    rangeLabel: "09:00–12:00",
    periodName: "Media mañana",
  },
  {
    slotIndex: 4,
    startHour: 12,
    endHour: 15,
    shortLabel: "12h",
    rangeLabel: "12:00–15:00",
    periodName: "Mediodía",
  },
  {
    slotIndex: 5,
    startHour: 15,
    endHour: 18,
    shortLabel: "15h",
    rangeLabel: "15:00–18:00",
    periodName: "Tarde",
  },
  {
    slotIndex: 6,
    startHour: 18,
    endHour: 21,
    shortLabel: "18h",
    rangeLabel: "18:00–21:00",
    periodName: "Noche pico",
  },
  {
    slotIndex: 7,
    startHour: 21,
    endHour: 24,
    shortLabel: "21h",
    rangeLabel: "21:00–24:00",
    periodName: "Noche tardía",
  },
];

export const HEATMAP_LEVEL_META: Record<
  ActivityLevel,
  { label: string; shortLabel: string; description: string }
> = {
  0: {
    label: "Nivel 0 · Sin movimiento",
    shortLabel: "N0",
    description: "Sin visitas ni órdenes en esta franja",
  },
  1: {
    label: "Nivel 1 · Baja",
    shortLabel: "N1",
    description: "Actividad ocasional (1%–24% del pico)",
  },
  2: {
    label: "Nivel 2 · Media",
    shortLabel: "N2",
    description: "Flujo constante (25%–54% del pico)",
  },
  3: {
    label: "Nivel 3 · Alta",
    shortLabel: "N3",
    description: "Alta intención de compra (55%–79% del pico)",
  },
  4: {
    label: "Nivel 4 · Pico máximo",
    shortLabel: "N4",
    description: "Franja ideal para ofertas y pauta (80%–100%)",
  },
};

export function resolveActivityLevel(intensity: number): ActivityLevel {
  if (!Number.isFinite(intensity) || intensity <= 0) {
    return 0;
  }
  if (intensity < 25) {
    return 1;
  }
  if (intensity < 55) {
    return 2;
  }
  if (intensity < 80) {
    return 3;
  }
  return 4;
}

export function buildLeveledHeatmap(
  heatmap: AnalyticsHeatmapResponse,
): LeveledHeatmapSummary {
  const cellMap = new Map<string, AnalyticsHeatmapCell>();
  for (const cell of heatmap.cells) {
    cellMap.set(`${cell.dayOfWeek}-${cell.hour}`, cell);
  }

  const levelCounts: Record<ActivityLevel, number> = {
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  };

  const volumeMetric: "visits" | "orders" =
    heatmap.totalVisits === 0 && heatmap.totalOrders > 0 ? "orders" : "visits";

  let peakSlotKey: string | null = null;
  let maxDayScore = 0;
  let maxDayDisplayVolume = 0;
  let strongestDayLabel: string | null = null;

  const rawRows = HEATMAP_DAY_LABELS.map((dayLabel, dayOfWeek) => {
    let dayVisits = 0;
    let dayProductViews = 0;
    let dayOrders = 0;
    let dayIntensitySum = 0;

    const slots: LeveledHeatmapSlot[] = HEATMAP_TIME_SLOTS.map((slotDef) => {
      let visits = 0;
      let productViews = 0;
      let ordersCount = 0;
      let maxIntensity = 0;
      let peakHourInSlot = slotDef.startHour;
      let containsPeak = false;

      for (let hour = slotDef.startHour; hour < slotDef.endHour; hour += 1) {
        const cell = cellMap.get(`${dayOfWeek}-${hour}`);
        if (cell) {
          visits += cell.visits;
          productViews += cell.productViews;
          ordersCount += cell.ordersCount;
          dayIntensitySum += cell.intensity;
          if (cell.intensity >= maxIntensity && cell.intensity > 0) {
            maxIntensity = cell.intensity;
            peakHourInSlot = hour;
          }
        }
        if (heatmap.peakDayOfWeek === dayOfWeek && heatmap.peakHour === hour) {
          containsPeak = true;
        }
      }

      dayVisits += visits;
      dayProductViews += productViews;
      dayOrders += ordersCount;

      const level = resolveActivityLevel(maxIntensity);
      levelCounts[level] += 1;

      const key = `${dayOfWeek}-${slotDef.slotIndex}`;
      if (containsPeak) {
        peakSlotKey = key;
      }

      return {
        key,
        dayOfWeek,
        dayLabel,
        slotIndex: slotDef.slotIndex,
        rangeLabel: slotDef.rangeLabel,
        periodName: slotDef.periodName,
        visits,
        productViews,
        ordersCount,
        maxIntensity,
        level,
        containsPeak,
        peakHourInSlot,
      };
    });

    const displayVolume = volumeMetric === "orders" ? dayOrders : dayVisits;
    const weightedScore =
      dayVisits + dayProductViews + dayOrders * 5 + dayIntensitySum * 0.01;

    if (displayVolume > maxDayDisplayVolume) {
      maxDayDisplayVolume = displayVolume;
    }

    if (weightedScore > maxDayScore) {
      maxDayScore = weightedScore;
      strongestDayLabel = dayLabel;
    }

    return {
      dayOfWeek,
      dayLabel,
      totalVisits: dayVisits,
      totalOrders: dayOrders,
      displayVolume,
      slots,
    };
  });

  const rows: LeveledHeatmapDayRow[] = rawRows.map((row) => ({
    ...row,
    daySharePercent:
      maxDayDisplayVolume > 0
        ? Math.max(
            row.displayVolume > 0 ? 10 : 0,
            Math.round((row.displayVolume / maxDayDisplayVolume) * 100),
          )
        : 0,
  }));

  const totalSlots = HEATMAP_DAY_LABELS.length * HEATMAP_TIME_SLOTS.length;
  const levelDistribution: LevelDistributionItem[] = (
    [0, 1, 2, 3, 4] as const
  ).map((level) => ({
    level,
    label: HEATMAP_LEVEL_META[level].label,
    description: HEATMAP_LEVEL_META[level].description,
    slotsCount: levelCounts[level],
    sharePercent: Math.round((levelCounts[level] / totalSlots) * 100),
  }));

  const peakLabel =
    heatmap.peakDayOfWeek !== null && heatmap.peakHour !== null
      ? `${HEATMAP_DAY_LABELS[heatmap.peakDayOfWeek]} · ${String(heatmap.peakHour).padStart(2, "0")}:00`
      : "Sin pico aún";

  return {
    rows,
    levelDistribution,
    volumeMetric,
    totalVisits: heatmap.totalVisits,
    totalProductViews: heatmap.totalProductViews,
    totalOrders: heatmap.totalOrders,
    peakLabel,
    peakSlotKey,
    strongestDayLabel,
  };
}
