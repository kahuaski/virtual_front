import { Badge } from "@/components/atoms/badge";
import {
  HEATMAP_LEVEL_META,
  HEATMAP_TIME_SLOTS,
  type ActivityLevel,
  type LeveledHeatmapSlot,
  type LeveledHeatmapSummary,
} from "@/lib/charts/heatmap-levels";
import { cn } from "@/lib/ui/cn";

export interface ActivityHeatmapLevelsProps {
  summary: LeveledHeatmapSummary;
  rangeDays?: number;
  selectedSlotKey?: string | null;
  onSelectSlot?: (slot: LeveledHeatmapSlot) => void;
}

const BAR_LEVELS = [1, 2, 3, 4] as const;

const barColorByLevel: Record<ActivityLevel, string> = {
  0: "bg-line/70",
  1: "bg-primary-line",
  2: "bg-primary/75",
  3: "bg-primary",
  4: "bg-primary-strong",
};

const levelBadgeVariant: Record<
  ActivityLevel,
  "neutral" | "primary" | "accent" | "success"
> = {
  0: "neutral",
  1: "neutral",
  2: "primary",
  3: "accent",
  4: "success",
};

function LevelMeterBars({
  level,
  compact = false,
}: {
  level: ActivityLevel;
  compact?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-end gap-[2px]",
        compact ? "h-3.5" : "h-4",
      )}
    >
      {BAR_LEVELS.map((step) => {
        const active = level >= step;
        const heightPercent = step * 25;
        return (
          <span
            key={step}
            style={{ height: `${heightPercent}%` }}
            className={cn(
              "rounded-[2px] transition-colors duration-150",
              compact ? "w-1" : "w-1.5",
              active ? barColorByLevel[level] : "bg-line/65",
            )}
          />
        );
      })}
    </span>
  );
}

export function ActivityHeatmapLevels({
  summary,
  rangeDays = 30,
  selectedSlotKey,
  onSelectSlot,
}: ActivityHeatmapLevelsProps) {
  const allSlots = summary.rows.flatMap((row) => row.slots);
  const inspectedSlot =
    allSlots.find((slot) => slot.key === selectedSlotKey) ??
    allSlots.find((slot) => slot.key === summary.peakSlotKey) ??
    null;

  return (
    <div className="space-y-3.5">
      {/* Quick reading strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-ui border border-line bg-background/50 px-2.5 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
            Horario pico
          </p>
          <p className="mt-0.5 text-sm font-bold text-primary-strong tabular-nums">
            {summary.peakLabel}
          </p>
        </div>
        <div className="rounded-ui border border-line bg-background/50 px-2.5 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
            Día más activo
          </p>
          <p className="mt-0.5 text-sm font-bold text-foreground">
            {summary.strongestDayLabel ?? "Sin datos"}
          </p>
        </div>
        <div className="rounded-ui border border-line bg-background/50 px-2.5 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
            Visitas ({rangeDays}d)
          </p>
          <p className="mt-0.5 text-sm font-bold text-foreground tabular-nums">
            {summary.totalVisits}
          </p>
        </div>
        <div className="rounded-ui border border-line bg-background/50 px-2.5 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
            Órdenes ({rangeDays}d)
          </p>
          <p className="mt-0.5 text-sm font-bold text-foreground tabular-nums">
            {summary.totalOrders}
          </p>
        </div>
      </div>

      {/* Leveled matrix: 7 days x 8 three-hour slots */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[480px] space-y-1.5">
          <div className="grid grid-cols-[38px_repeat(8,minmax(0,1fr))_64px] items-center gap-1 text-center font-mono text-[10px] font-semibold text-muted">
            <span className="text-left">Día</span>
            {HEATMAP_TIME_SLOTS.map((slot) => (
              <span key={slot.slotIndex} title={slot.rangeLabel}>
                {slot.shortLabel}
              </span>
            ))}
            <span className="text-right">
              {summary.volumeMetric === "orders" ? "Órd." : "Vis."}
            </span>
          </div>

          {summary.rows.map((row) => (
            <div
              key={row.dayOfWeek}
              className="grid grid-cols-[38px_repeat(8,minmax(0,1fr))_64px] items-center gap-1"
            >
              <span className="text-xs font-semibold text-foreground">
                {row.dayLabel}
              </span>

              {row.slots.map((slot) => {
                const isSelected = inspectedSlot?.key === slot.key;
                const levelMeta = HEATMAP_LEVEL_META[slot.level];

                return (
                  <button
                    key={slot.key}
                    type="button"
                    onMouseEnter={() => onSelectSlot?.(slot)}
                    onFocus={() => onSelectSlot?.(slot)}
                    onClick={() => onSelectSlot?.(slot)}
                    title={`${slot.dayLabel} ${slot.rangeLabel} (${levelMeta.label}) — ${slot.visits} visitas, ${slot.ordersCount} órdenes`}
                    aria-label={`${slot.dayLabel} ${slot.rangeLabel} — ${levelMeta.label}, ${slot.visits} visitas, ${slot.ordersCount} órdenes`}
                    className={cn(
                      "flex h-8 w-full items-center justify-center gap-1 rounded-ui border px-1 transition-[transform,border-color,background-color] duration-150 hover:scale-[1.04] focus-visible:scale-[1.04]",
                      slot.level === 0
                        ? "border-line/70 bg-background/45"
                        : slot.level === 1
                          ? "border-primary-line/70 bg-primary-soft/50"
                          : slot.level === 2
                            ? "border-primary-line bg-primary-soft/90"
                            : slot.level === 3
                              ? "border-primary/70 bg-primary/25"
                              : "border-primary-strong/60 bg-primary/40",
                      slot.containsPeak && "ring-2 ring-primary-strong/80",
                      isSelected && "ring-2 ring-foreground/80",
                    )}
                  >
                    <LevelMeterBars level={slot.level} />
                    <span className="hidden font-mono text-[10px] font-bold text-foreground/80 xl:inline">
                      {levelMeta.shortLabel}
                    </span>
                  </button>
                );
              })}

              <div className="flex items-center justify-end gap-1.5 tabular-nums">
                <div className="h-2 w-8 overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-primary-strong"
                    style={{ width: `${row.daySharePercent}%` }}
                  />
                </div>
                <span className="w-5 text-right font-mono text-[11px] font-semibold text-muted">
                  {row.displayVolume}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected slot readout + How to read levels legend */}
      <div className="space-y-2.5 border-t border-line pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-ui border border-line bg-background/50 px-3 py-2 text-xs tabular-nums">
          {inspectedSlot ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={levelBadgeVariant[inspectedSlot.level]}
                  size="sm"
                >
                  {HEATMAP_LEVEL_META[inspectedSlot.level].label}
                </Badge>
                <span className="font-semibold text-foreground">
                  {inspectedSlot.dayLabel} · {inspectedSlot.rangeLabel} (
                  {inspectedSlot.periodName})
                </span>
              </div>
              <span className="text-muted">
                <strong className="text-foreground">
                  {inspectedSlot.visits}
                </strong>{" "}
                visitas ·{" "}
                <strong className="text-foreground">
                  {inspectedSlot.productViews}
                </strong>{" "}
                vistas prod. ·{" "}
                <strong className="text-foreground">
                  {inspectedSlot.ordersCount}
                </strong>{" "}
                órdenes
              </span>
            </>
          ) : (
            <span className="text-muted">
              Pasa el cursor o selecciona una franja para ver su nivel exacto.
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <span className="font-semibold text-foreground">
            Cómo leer los niveles:
          </span>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <span
                key={level}
                title={HEATMAP_LEVEL_META[level].description}
                className="inline-flex items-center gap-1"
              >
                <LevelMeterBars level={level} compact />
                <span>
                  <strong className="text-foreground">
                    {HEATMAP_LEVEL_META[level].shortLabel}
                  </strong>{" "}
                  {level === 0
                    ? "Sin mov."
                    : level === 1
                      ? "Baja"
                      : level === 2
                        ? "Media"
                        : level === 3
                          ? "Alta"
                          : "Pico"}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
