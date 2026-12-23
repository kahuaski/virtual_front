"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  buildDailySeries,
  computePeriodDelta,
  type ComparisonDelta,
  type DailySeriesBucket,
} from "@/lib/charts/chart-geometry";
import { reportUnexpectedError } from "@/lib/ui/alerts";
import { reportsService } from "@/services/reports.service";
import { tenantsService } from "@/services/tenants.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type {
  AnalyticsAcquisitionResponse,
  AnalyticsFunnelResponse,
  AnalyticsHeatmapCell,
  AnalyticsHeatmapResponse,
  AnalyticsProductRotationResponse,
  SalesReportResponse,
  Tenant,
} from "@/types/api";

export type AnalyticsRangeDays = 7 | 15 | 30 | 90;

export const DAY_OF_WEEK_LABELS = [
  "Dom",
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
] as const;

const CHANNEL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  google: "Google",
  direct: "Directo",
  directo: "Directo",
  organic: "Orgánico",
  email: "Email",
};

export function formatChannelLabel(source: string): string {
  const normalized = source.trim().toLowerCase();
  if (!normalized) {
    return "Directo";
  }
  return (
    CHANNEL_LABELS[normalized] ??
    source.charAt(0).toUpperCase() + source.slice(1)
  );
}

export function formatPeakSlot(
  dayOfWeek: number | null,
  hour: number | null,
): string {
  if (dayOfWeek === null || hour === null) {
    return "Sin pico aún";
  }

  const dayLabel = DAY_OF_WEEK_LABELS[dayOfWeek] ?? `Día ${dayOfWeek}`;
  const hourLabel = `${String(hour).padStart(2, "0")}:00`;
  return `${dayLabel} · ${hourLabel}`;
}

function resolveTimezoneOffsetMinutes(): number {
  const offset = -new Date().getTimezoneOffset();
  if (offset < -720 || offset > 840) {
    return -300;
  }
  return offset;
}

export interface AnalyticsSalesComparison {
  currency: string;
  currentNetRevenue: number;
  previousNetRevenue: number | null;
  netRevenueDelta: ComparisonDelta;
  currentOrdersCount: number;
  ordersDelta: ComparisonDelta;
  currentUnitsSold: number;
  unitsSoldDelta: ComparisonDelta;
  currentAverageTicket: number;
  averageTicketDelta: ComparisonDelta;
  pendingOrdersCount: number;
  pendingAmount: string;
  cancelledOrdersCount: number;
  currentDailySeries: DailySeriesBucket[];
  previousDailySeries: DailySeriesBucket[];
}

export function useAnalyticsWorkspace() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState(
    user?.tenantId ?? "",
  );
  const [tenantsLoaded, setTenantsLoaded] = useState(!isSuperAdmin);
  const [rangeDays, setRangeDays] = useState<AnalyticsRangeDays>(7);
  const [comparePrevious, setComparePrevious] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const reportsSyncVersion = useRealtimeResourceVersion("reports");

  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [funnel, setFunnel] = useState<AnalyticsFunnelResponse | null>(null);
  const [acquisition, setAcquisition] =
    useState<AnalyticsAcquisitionResponse | null>(null);
  const [rotation, setRotation] =
    useState<AnalyticsProductRotationResponse | null>(null);
  const [heatmap, setHeatmap] = useState<AnalyticsHeatmapResponse | null>(null);
  const [currentSales, setCurrentSales] = useState<SalesReportResponse | null>(
    null,
  );
  const [previousSales, setPreviousSales] =
    useState<SalesReportResponse | null>(null);
  const [rangeWindow, setRangeWindow] = useState<{
    currentFrom: Date;
    previousFrom: Date;
    days: AnalyticsRangeDays;
  } | null>(null);
  const [activeCell, setActiveCell] = useState<AnalyticsHeatmapCell | null>(
    null,
  );

  useEffect(() => {
    if (!isSuperAdmin) {
      return;
    }

    let active = true;
    tenantsService
      .list({ isActive: true, limit: 100 })
      .then((response) => {
        if (!active) {
          return;
        }
        setTenants(response.items);
        if (response.items.length > 0) {
          setSelectedTenantId((current) => current || response.items[0].id);
        }
      })
      .catch((caught: unknown) => {
        reportUnexpectedError(caught);
      })
      .finally(() => {
        if (active) {
          setTenantsLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const effectiveTenantId = isSuperAdmin
    ? selectedTenantId || undefined
    : undefined;
  const waitingForSuperAdminTenant = isSuperAdmin && !selectedTenantId;

  const requestKey = waitingForSuperAdminTenant
    ? null
    : `${effectiveTenantId ?? "local"}:${rangeDays}:${comparePrevious ? "cmp" : "nocmp"}:${reloadKey}`;

  useEffect(() => {
    if (!requestKey) {
      return;
    }

    const controller = new AbortController();
    const toDate = new Date();
    const fromDate = new Date(toDate.getTime() - (rangeDays - 1) * 86_400_000);
    const prevToDate = new Date(fromDate.getTime() - 1);
    const prevFromDate = new Date(fromDate.getTime() - rangeDays * 86_400_000);

    const rangeParams = {
      tenantId: effectiveTenantId,
      from: fromDate.toISOString(),
      to: toDate.toISOString(),
    };
    const timezoneOffsetMinutes = resolveTimezoneOffsetMinutes();

    const safeSalesCall = (fromIso: string, toIso: string) =>
      typeof reportsService.sales === "function"
        ? reportsService
            .sales(
              {
                tenantId: effectiveTenantId,
                from: fromIso,
                to: toIso,
                groupBy: "day",
                limit: 100,
              },
              controller.signal,
            )
            .catch(() => null)
        : Promise.resolve(null);

    Promise.all([
      reportsService.analyticsFunnel(rangeParams, controller.signal),
      reportsService.analyticsAcquisition(rangeParams, controller.signal),
      reportsService.analyticsProductRotation(
        { ...rangeParams, limit: 20 },
        controller.signal,
      ),
      reportsService.analyticsActivityHeatmap(
        { ...rangeParams, timezoneOffsetMinutes },
        controller.signal,
      ),
      safeSalesCall(fromDate.toISOString(), toDate.toISOString()),
      comparePrevious
        ? safeSalesCall(prevFromDate.toISOString(), prevToDate.toISOString())
        : Promise.resolve(null),
    ])
      .then(
        ([
          funnelRes,
          acquisitionRes,
          rotationRes,
          heatmapRes,
          currentSalesRes,
          previousSalesRes,
        ]) => {
          if (controller.signal.aborted) {
            return;
          }
          setFunnel(funnelRes);
          setAcquisition(acquisitionRes);
          setRotation(rotationRes);
          setHeatmap(heatmapRes);
          setCurrentSales(currentSalesRes);
          setPreviousSales(previousSalesRes);
          setRangeWindow({
            currentFrom: fromDate,
            previousFrom: prevFromDate,
            days: rangeDays,
          });
          setActiveCell(null);
          setError(null);
          setLoadedKey(requestKey);
        },
      )
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        if (!controller.signal.aborted) {
          setError("No se pudieron cargar las métricas de analítica.");
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [
    comparePrevious,
    effectiveTenantId,
    rangeDays,
    reportsSyncVersion,
    requestKey,
  ]);

  const loading = Boolean(requestKey) && loadedKey !== requestKey;

  const salesComparison = useMemo<AnalyticsSalesComparison>(() => {
    const currency =
      currentSales?.summary.currency ?? acquisition?.currency ?? "USD";
    const currentNetRevenue = Number(
      currentSales?.summary.netRevenue ?? acquisition?.totalRevenue ?? "0",
    );
    const previousNetRevenue =
      comparePrevious && previousSales
        ? Number(previousSales.summary.netRevenue)
        : null;

    const currentOrdersCount =
      currentSales?.summary.ordersCount ?? acquisition?.totalOrders ?? 0;
    const previousOrdersCount =
      comparePrevious && previousSales
        ? previousSales.summary.ordersCount
        : null;

    const currentUnitsSold = currentSales?.summary.unitsSold ?? 0;
    const previousUnitsSold =
      comparePrevious && previousSales ? previousSales.summary.unitsSold : null;

    const currentAverageTicket = Number(
      currentSales?.summary.averageTicket ??
        (currentOrdersCount > 0
          ? (currentNetRevenue / currentOrdersCount).toFixed(2)
          : "0"),
    );
    const previousAverageTicket =
      comparePrevious && previousSales
        ? Number(previousSales.summary.averageTicket)
        : null;

    const currentDailySeries = rangeWindow
      ? buildDailySeries(
          rangeWindow.currentFrom,
          rangeWindow.days,
          currentSales?.items ?? [],
        )
      : [];
    const previousDailySeries =
      comparePrevious && previousSales && rangeWindow
        ? buildDailySeries(
            rangeWindow.previousFrom,
            rangeWindow.days,
            previousSales.items,
          )
        : [];

    return {
      currency,
      currentNetRevenue,
      previousNetRevenue,
      netRevenueDelta: computePeriodDelta(
        currentNetRevenue,
        previousNetRevenue,
      ),
      currentOrdersCount,
      ordersDelta: computePeriodDelta(currentOrdersCount, previousOrdersCount),
      currentUnitsSold,
      unitsSoldDelta: computePeriodDelta(currentUnitsSold, previousUnitsSold),
      currentAverageTicket,
      averageTicketDelta: computePeriodDelta(
        currentAverageTicket,
        previousAverageTicket,
      ),
      pendingOrdersCount: currentSales?.summary.pendingOrdersCount ?? 0,
      pendingAmount: currentSales?.summary.pendingAmount ?? "0.00",
      cancelledOrdersCount: currentSales?.summary.cancelledOrdersCount ?? 0,
      currentDailySeries,
      previousDailySeries,
    };
  }, [
    acquisition?.currency,
    acquisition?.totalOrders,
    acquisition?.totalRevenue,
    comparePrevious,
    currentSales,
    previousSales,
    rangeWindow,
  ]);

  const heatmapLookup = useMemo(() => {
    const map = new Map<string, AnalyticsHeatmapCell>();
    if (!heatmap) {
      return map;
    }
    for (const cell of heatmap.cells) {
      map.set(`${cell.dayOfWeek}-${cell.hour}`, cell);
    }
    return map;
  }, [heatmap]);

  const peakSlotLabel = useMemo(
    () =>
      formatPeakSlot(heatmap?.peakDayOfWeek ?? null, heatmap?.peakHour ?? null),
    [heatmap?.peakDayOfWeek, heatmap?.peakHour],
  );

  const refresh = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return {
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
  };
}
