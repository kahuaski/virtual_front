"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  BarChartIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  CreditCardIcon,
  PackageIcon,
  RefreshIcon,
  SparklesIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { Select } from "@/components/atoms/select";
import { ComparisonAreaChart } from "@/components/molecules/charts/comparison-area-chart";
import { DonutBreakdownChart } from "@/components/molecules/charts/donut-breakdown-chart";
import { OrdersFulfillmentCard } from "@/components/molecules/charts/orders-fulfillment-card";
import { SparklineKpiCard } from "@/components/molecules/charts/sparkline-kpi-card";
import { KpiCard } from "@/components/molecules/kpi-card";
import { StateCard } from "@/components/molecules/state-card";
import {
  DAY_OF_WEEK_LABELS,
  formatChannelLabel,
  useAnalyticsWorkspace,
  type AnalyticsRangeDays,
} from "@/hooks/analytics/use-analytics-workspace";
import {
  formatCurrencyCompact,
  formatCurrencyFull,
} from "@/lib/charts/chart-geometry";
import { cn } from "@/lib/ui/cn";

const HOURS = Array.from({ length: 24 }, (_, index) => index);

const DONUT_PALETTE = [
  "#3f6212",
  "#a1d94e",
  "#1b1e19",
  "#f59e0b",
  "#737373",
  "#15803d",
];

function getHeatmapCellTone(intensity: number): string {
  if (intensity <= 0) {
    return "bg-background border-line/60";
  }
  if (intensity < 25) {
    return "bg-primary-soft border-primary-line/70";
  }
  if (intensity < 55) {
    return "bg-primary/45 border-primary/50";
  }
  if (intensity < 80) {
    return "bg-primary border-primary";
  }
  return "bg-primary-strong border-primary-strong";
}

function getPeriodComparisonLabel(days: AnalyticsRangeDays): string {
  if (days === 7) {
    return "semana anterior";
  }
  return `${days} días anteriores`;
}

export function AnalyticsWorkspace() {
  const {
    isSuperAdmin,
    tenants,
    tenantsLoaded,
    selectedTenantId,
    setSelectedTenantId,
    waitingForSuperAdminTenant,
    rangeDays,
    setRangeDays,
    comparePrevious,
    setComparePrevious,
    loading,
    error,
    funnel,
    acquisition,
    rotation,
    heatmap,
    salesComparison,
    heatmapLookup,
    activeCell,
    setActiveCell,
    peakSlotLabel,
    refresh,
  } = useAnalyticsWorkspace();

  const comparisonLabel = getPeriodComparisonLabel(rangeDays);
  const currentSeries = salesComparison.currentDailySeries.map((day) => ({
    label: day.shortLabel,
    fullLabel: day.isoDate,
    value: day.netRevenue,
  }));
  const previousSeries = salesComparison.previousDailySeries.map((day) => ({
    label: day.shortLabel,
    fullLabel: day.isoDate,
    value: day.netRevenue,
  }));

  const donutSegments = (acquisition?.channels ?? []).map((channel, index) => ({
    id: channel.source,
    label: formatChannelLabel(channel.source),
    value: channel.uniqueSessions,
    color: DONUT_PALETTE[index % DONUT_PALETTE.length],
  }));

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Analítica de Tienda
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Evolución de ventas, cumplimiento de órdenes, embudo de conversión,
            canales UTM y horarios pico con gráficos ligeros SSR en SVG y CSS.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Empresa para analítica"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-52"
            >
              <option value="">
                {tenantsLoaded
                  ? "Selecciona una empresa"
                  : "Cargando empresas…"}
              </option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.slug})
                </option>
              ))}
            </Select>
          ) : null}

          <Select
            tone="default"
            controlSize="sm"
            aria-label="Periodo de analítica"
            value={String(rangeDays)}
            onChange={(event) =>
              setRangeDays(Number(event.target.value) as AnalyticsRangeDays)
            }
            className="w-full sm:w-40"
          >
            <option value="7">Últimos 7 días</option>
            <option value="15">Últimos 15 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
          </Select>

          <Select
            tone="default"
            controlSize="sm"
            aria-label="Comparativa de periodo"
            value={comparePrevious ? "previous" : "none"}
            onChange={(event) =>
              setComparePrevious(event.target.value === "previous")
            }
            className="w-full sm:w-52"
          >
            <option value="previous">Comparar {comparisonLabel}</option>
            <option value="none">Sin comparación</option>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading || waitingForSuperAdminTenant}
            className="w-full sm:w-auto"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      </div>

      {waitingForSuperAdminTenant ? (
        <StateCard
          tone="primary"
          title="Selecciona una empresa"
          message="Elige una empresa arriba para consultar su evolución de ventas, embudo de conversión, canales UTM y mapa de calor."
        />
      ) : loading ? (
        <StateCard
          tone="primary"
          title="Cargando analítica"
          message="Calculando tendencias de ventas, embudo de conversión, canales y horarios pico…"
          role="status"
        />
      ) : error ? (
        <StateCard
          tone="danger"
          title="Error en analítica"
          message={error}
          role="alert"
        />
      ) : (
        <div className="space-y-5 sm:space-y-6">
          {/* Row 1: Hero Net Sales Area Comparison Chart + Orders Fulfillment */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card padding="md" className="lg:col-span-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                <div className="space-y-4 md:col-span-4">
                  <div>
                    <h2 className="font-display text-xl text-foreground sm:text-2xl">
                      Ventas netas
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      Ingresos consolidados del periodo.
                    </p>
                  </div>

                  <p className="text-3xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-4xl">
                    {formatCurrencyCompact(
                      salesComparison.currentNetRevenue,
                      salesComparison.currency,
                    )}
                  </p>

                  {comparePrevious &&
                  salesComparison.previousNetRevenue !== null ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <Badge
                        variant={
                          salesComparison.netRevenueDelta.direction === "down"
                            ? "danger"
                            : "success"
                        }
                        size="sm"
                      >
                        {salesComparison.netRevenueDelta.direction === "up"
                          ? "↗"
                          : salesComparison.netRevenueDelta.direction === "down"
                            ? "↘"
                            : "→"}{" "}
                        {salesComparison.netRevenueDelta.formatted}
                      </Badge>
                      <span className="text-muted">
                        vs.{" "}
                        <strong className="font-semibold text-foreground">
                          {formatCurrencyCompact(
                            salesComparison.previousNetRevenue,
                            salesComparison.currency,
                          )}
                        </strong>{" "}
                        {comparisonLabel}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-muted">
                      Total neto de los últimos {rangeDays} días.
                    </p>
                  )}
                </div>

                <div className="min-w-0 md:col-span-8">
                  <ComparisonAreaChart
                    current={currentSeries}
                    previous={comparePrevious ? previousSeries : []}
                    currency={salesComparison.currency}
                    currentLabel={
                      rangeDays === 7
                        ? "Esta semana"
                        : `Últimos ${rangeDays} días`
                    }
                    previousLabel={
                      rangeDays === 7
                        ? "Semana anterior"
                        : `${rangeDays}d anteriores`
                    }
                  />
                </div>
              </div>
            </Card>

            <div className="lg:col-span-4">
              <OrdersFulfillmentCard
                pendingCount={salesComparison.pendingOrdersCount}
                processedCount={salesComparison.currentOrdersCount}
                cancelledCount={salesComparison.cancelledOrdersCount}
                pendingAmountLabel={
                  Number(salesComparison.pendingAmount) > 0
                    ? formatCurrencyFull(
                        Number(salesComparison.pendingAmount),
                        salesComparison.currency,
                      )
                    : undefined
                }
              />
            </div>
          </div>

          {/* Row 2: 3 Sparkline KPI Cards (Orders, Items Sold, Average Order Value) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <SparklineKpiCard
              label="Órdenes"
              value={salesComparison.currentOrdersCount}
              icon={<ClipboardListIcon className="h-5 w-5" />}
              delta={comparePrevious ? salesComparison.ordersDelta : undefined}
              comparisonCaption={`vs. ${comparisonLabel}`}
              series={salesComparison.currentDailySeries.map(
                (day) => day.ordersCount,
              )}
              tone="primary"
            />
            <SparklineKpiCard
              label="Unidades vendidas"
              value={salesComparison.currentUnitsSold}
              icon={<PackageIcon className="h-5 w-5" />}
              delta={
                comparePrevious ? salesComparison.unitsSoldDelta : undefined
              }
              comparisonCaption={`vs. ${comparisonLabel}`}
              series={salesComparison.currentDailySeries.map(
                (day) => day.unitsSold,
              )}
              tone="neutral"
            />
            <SparklineKpiCard
              label="Ticket promedio"
              value={formatCurrencyFull(
                salesComparison.currentAverageTicket,
                salesComparison.currency,
              )}
              icon={<CreditCardIcon className="h-5 w-5" />}
              delta={
                comparePrevious ? salesComparison.averageTicketDelta : undefined
              }
              comparisonCaption={`vs. ${comparisonLabel}`}
              series={salesComparison.currentDailySeries.map(
                (day) => day.averageTicket,
              )}
              tone="accent"
            />
          </div>

          {/* Row 3: Storefront Behavior KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <KpiCard
              label="Conversión general"
              value={`${(funnel?.overallConversionPercent ?? 0).toFixed(1)}%`}
              tone="primary"
              icon={<SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Sesiones únicas"
              value={acquisition?.totalSessions ?? 0}
              tone="success"
              icon={<UsersIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Ingresos atribuidos"
              value={`${acquisition?.totalRevenue ?? "0.00"} ${acquisition?.currency ?? ""}`.trim()}
              tone="primary"
              icon={<BarChartIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Horario pico"
              value={peakSlotLabel}
              tone="accent"
              icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
          </div>

          {/* Row 4: Conversion Funnel + Social / UTM Acquisition with SSR Donut */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card padding="md" className="space-y-4 lg:col-span-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-xl text-foreground sm:text-2xl">
                    Embudo de conversión
                  </h2>
                  <p className="text-xs text-muted">
                    Recorrido de sesiones desde la visita inicial hasta el pago
                    aprobado.
                  </p>
                </div>
                <Badge variant="primary" size="sm">
                  {(funnel?.overallConversionPercent ?? 0).toFixed(1)}% global
                </Badge>
              </div>

              {!funnel || funnel.steps.length === 0 ? (
                <p className="py-4 text-xs text-muted">
                  Aún no hay eventos registrados para construir el embudo en
                  este periodo.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {funnel.steps.map((step, index) => {
                    const widthPercent = Math.min(
                      100,
                      Math.max(
                        step.uniqueSessions > 0 ? 6 : 0,
                        step.conversionFromStartPercent,
                      ),
                    );

                    return (
                      <div key={step.step} className="space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-ui bg-background font-mono text-[10px] font-bold text-foreground">
                              {index + 1}
                            </span>
                            <span className="font-semibold text-foreground">
                              {step.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 tabular-nums">
                            <span className="font-bold text-foreground">
                              {step.uniqueSessions} sesiones
                            </span>
                            <span className="text-[11px] text-muted">
                              ({step.eventsCount} ev.)
                            </span>
                            <Badge variant="primary" size="sm">
                              {step.conversionFromStartPercent.toFixed(1)}%
                            </Badge>
                          </div>
                        </div>

                        <div className="h-3 w-full overflow-hidden rounded-full bg-background">
                          <div
                            className="h-full rounded-full bg-primary transition-[width] duration-300 ease-[var(--ease-out-ui)]"
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>

                        {index > 0 ? (
                          <p className="text-right text-[11px] text-muted tabular-nums">
                            Paso previo:{" "}
                            <span className="font-semibold text-primary-strong">
                              {step.conversionFromPreviousPercent.toFixed(1)}%
                            </span>
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card padding="md" className="space-y-4 lg:col-span-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-xl text-foreground sm:text-2xl">
                    Canales y redes sociales
                  </h2>
                  <p className="text-xs text-muted">
                    Origen de visitas, carritos y ventas atribuidas mediante
                    parámetros UTM.
                  </p>
                </div>
                <Badge variant="neutral" size="sm">
                  {acquisition?.totalOrders ?? 0} órdenes
                </Badge>
              </div>

              {!acquisition || acquisition.channels.length === 0 ? (
                <p className="py-4 text-xs text-muted">
                  Sin datos de adquisición por fuente en el rango seleccionado.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-ui border border-line bg-background/40 p-3.5">
                    <DonutBreakdownChart
                      segments={donutSegments}
                      centerValue={acquisition.totalSessions}
                      centerLabel="Sesiones"
                      ariaLabel="Distribución de sesiones por canal"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {acquisition.channels.map((channel) => {
                      const sessionShare =
                        acquisition.totalSessions > 0
                          ? Math.round(
                              (channel.uniqueSessions /
                                acquisition.totalSessions) *
                                100,
                            )
                          : 0;

                      return (
                        <div
                          key={channel.source}
                          className="rounded-ui border border-line bg-surface p-3.5 transition-colors hover:border-primary-line"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-foreground">
                                {formatChannelLabel(channel.source)}
                              </span>
                              <Badge variant="neutral" size="sm">
                                {sessionShare}% tráfico
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 tabular-nums">
                              <span className="text-sm font-bold text-primary-strong">
                                {channel.revenue} {acquisition.currency ?? ""}
                              </span>
                              <Badge
                                variant={
                                  channel.conversionRatePercent >= 3
                                    ? "success"
                                    : "primary"
                                }
                                size="sm"
                              >
                                {channel.conversionRatePercent.toFixed(1)}%
                                conv.
                              </Badge>
                            </div>
                          </div>

                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{
                                width: `${Math.max(channel.uniqueSessions > 0 ? 4 : 0, sessionShare)}%`,
                              }}
                            />
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted tabular-nums">
                            <span>{channel.uniqueSessions} sesiones</span>
                            <span>{channel.productClicks} clics</span>
                            <span>{channel.addToCarts} carritos</span>
                            <span>
                              {channel.paidOrdersCount}/{channel.ordersCount}{" "}
                              pagadas
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Row 5: 7x24 Activity Heatmap */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-xl text-foreground sm:text-2xl">
                  Mapa de calor de actividad (7 días × 24 horas)
                </h2>
                <p className="text-xs text-muted">
                  Concentración horaria de visitas, vistas de productos y
                  órdenes. Pasa el cursor o selecciona una celda para ver el
                  detalle.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                <Badge variant="primary" size="sm">
                  Pico: {peakSlotLabel}
                </Badge>
                <span className="text-muted">
                  {heatmap?.totalVisits ?? 0} visitas ·{" "}
                  {heatmap?.totalOrders ?? 0} órdenes
                </span>
              </div>
            </div>

            {!heatmap ? (
              <p className="text-xs text-muted">
                Sin datos de actividad horaria para este periodo.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto pb-1">
                  <div className="min-w-[680px] space-y-1.5">
                    <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 text-center font-mono text-[10px] text-muted">
                      <span />
                      {HOURS.map((hour) => (
                        <span key={hour}>
                          {hour % 3 === 0 ? String(hour).padStart(2, "0") : ""}
                        </span>
                      ))}
                    </div>

                    {DAY_OF_WEEK_LABELS.map((dayLabel, dayIndex) => (
                      <div
                        key={dayLabel}
                        className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] items-center gap-1"
                      >
                        <span className="text-[11px] font-semibold text-muted">
                          {dayLabel}
                        </span>
                        {HOURS.map((hour) => {
                          const cell = heatmapLookup.get(
                            `${dayIndex}-${hour}`,
                          ) ?? {
                            dayOfWeek: dayIndex,
                            hour,
                            visits: 0,
                            productViews: 0,
                            ordersCount: 0,
                            intensity: 0,
                          };
                          const isPeak =
                            heatmap.peakDayOfWeek === dayIndex &&
                            heatmap.peakHour === hour;
                          const isSelected =
                            activeCell?.dayOfWeek === dayIndex &&
                            activeCell?.hour === hour;

                          return (
                            <button
                              key={hour}
                              type="button"
                              onMouseEnter={() => setActiveCell(cell)}
                              onFocus={() => setActiveCell(cell)}
                              onClick={() => setActiveCell(cell)}
                              aria-label={`${dayLabel} ${String(hour).padStart(2, "0")}:00 — ${cell.visits} visitas, ${cell.ordersCount} órdenes`}
                              className={cn(
                                "h-6 w-full rounded-[4px] border transition-transform duration-150 hover:scale-110 focus-visible:scale-110",
                                getHeatmapCellTone(cell.intensity),
                                isPeak && "ring-2 ring-foreground/70",
                                isSelected && "ring-2 ring-primary-strong",
                              )}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs">
                  <div className="text-muted tabular-nums">
                    {activeCell ? (
                      <span>
                        <strong className="text-foreground">
                          {DAY_OF_WEEK_LABELS[activeCell.dayOfWeek]}{" "}
                          {String(activeCell.hour).padStart(2, "0")}:00
                        </strong>
                        {" · "}
                        {activeCell.visits} visitas · {activeCell.productViews}{" "}
                        vistas de producto · {activeCell.ordersCount} órdenes
                      </span>
                    ) : (
                      <span>
                        Selecciona una franja horaria para inspeccionar su
                        detalle.
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-muted">
                    <span>Menor</span>
                    {[0, 20, 45, 70, 95].map((level) => (
                      <span
                        key={level}
                        aria-hidden="true"
                        className={cn(
                          "h-3 w-3 rounded-[3px] border",
                          getHeatmapCellTone(level),
                        )}
                      />
                    ))}
                    <span>Mayor</span>
                  </div>
                </div>
              </>
            )}
          </Card>

          {/* Row 6: Product Rotation Table */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="font-display text-xl text-foreground sm:text-2xl">
                  Rotación e interés por producto
                </h2>
                <p className="text-xs text-muted">
                  Relación entre vistas, clics, carrito, ventas y días estimados
                  de stock en los últimos {rotation?.periodDays ?? rangeDays}{" "}
                  días.
                </p>
              </div>
              <Badge variant="neutral" size="sm">
                {rotation?.items.length ?? 0} productos
              </Badge>
            </div>

            {!rotation || rotation.items.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted">
                No hay datos de rotación de productos en este periodo.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-primary-soft/30 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3">Producto</th>
                      <th className="px-4 py-3 text-right">Vistas</th>
                      <th className="px-4 py-3 text-right">Clics / CTR</th>
                      <th className="px-4 py-3 text-right">Carrito</th>
                      <th className="px-4 py-3 text-right">Vendidos</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3 text-right">Rotación</th>
                      <th className="px-4 py-3 text-right">Días stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line tabular-nums">
                    {rotation.items.map((item) => {
                      const lowRunway =
                        item.estimatedDaysOfStock !== null &&
                        item.estimatedDaysOfStock <= 7;

                      return (
                        <tr
                          key={item.productId}
                          className="transition-colors duration-150 hover:bg-primary-soft/25"
                        >
                          <td className="px-4 py-3">
                            <p className="font-semibold text-foreground">
                              {item.name}
                            </p>
                            <p className="font-mono text-[11px] text-muted">
                              {item.slug} ·{" "}
                              {item.viewToPurchaseRatePercent.toFixed(1)}%
                              compra
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right text-muted">
                            {item.views}
                          </td>
                          <td className="px-4 py-3 text-right text-muted">
                            {item.clicks}{" "}
                            <span className="text-[11px] text-primary-strong">
                              ({item.ctrPercent.toFixed(1)}%)
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-muted">
                            {item.addToCarts}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-foreground">
                            {item.unitsSold}
                          </td>
                          <td className="px-4 py-3 text-right text-muted">
                            {item.currentStock}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-primary-strong">
                            {item.rotationIndex.toFixed(2)}x
                          </td>
                          <td className="px-4 py-3 text-right">
                            {item.estimatedDaysOfStock === null ? (
                              <span className="text-xs text-muted">—</span>
                            ) : (
                              <Badge
                                variant={lowRunway ? "danger" : "success"}
                                size="sm"
                              >
                                {item.estimatedDaysOfStock} d
                              </Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </section>
  );
}
