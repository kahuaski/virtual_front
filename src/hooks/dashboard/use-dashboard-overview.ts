"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getStockHealth } from "@/components/molecules/stock-bar";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  buildDailySeries,
  formatCurrencyFull,
} from "@/lib/charts/chart-geometry";
import {
  buildLeveledHeatmap,
  type LeveledHeatmapSummary,
} from "@/lib/charts/heatmap-levels";
import { reportUnexpectedError } from "@/lib/ui/alerts";
import { productsService } from "@/services/products.service";
import { reportsService } from "@/services/reports.service";
import { tenantsService } from "@/services/tenants.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type {
  AnalyticsHeatmapResponse,
  Permission,
  Product,
  Role,
  SalesReportResponse,
  Tenant,
} from "@/types/api";

export type DashboardAnalyticsRangeDays = 7 | 30 | 90;

export interface DashboardQuickLink {
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  icon:
    | "catalog"
    | "banners"
    | "inventory"
    | "orders"
    | "payments"
    | "analytics"
    | "reports"
    | "users"
    | "roles";
  requiredPermission?: Permission;
  allowedRoles?: Role[];
}

export interface CatalogSnapshot {
  loading: boolean;
  error: string | null;
  total: number;
  items: Product[];
  criticalCount: number;
}

export interface DashboardHeatmapState {
  loading: boolean;
  error: string | null;
  summary: LeveledHeatmapSummary | null;
}

export interface DashboardSalesWaveSummary {
  currency: string;
  totalNetRevenue: number;
  totalOrdersCount: number;
  series: Array<{
    label: string;
    fullLabel: string;
    value: number;
    ordersCount: number;
  }>;
  bestDayFormatted: string | null;
  bestDayRevenue: number;
  narrative: string;
}

export interface DashboardSalesWaveState {
  loading: boolean;
  summary: DashboardSalesWaveSummary | null;
}

const BEST_DAY_FORMATTER = new Intl.DateTimeFormat("es-EC", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const quickLinksConfig: DashboardQuickLink[] = [
  {
    href: "/catalog",
    eyebrow: "Productos",
    title: "Lista de productos",
    description:
      "Consulta la lista de productos, ofertas activas y disponibilidad.",
    icon: "catalog",
    requiredPermission: "catalog:read",
  },
  {
    href: "/banners",
    eyebrow: "Promociones",
    title: "Banners de tienda",
    description:
      "Publica banners programados, ordena posiciones y controla campañas vigentes.",
    icon: "banners",
    requiredPermission: "catalog:read",
  },
  {
    href: "/inventory",
    eyebrow: "Inventario",
    title: "Stock, Kardex y UNIQUE",
    description:
      "Registra movimientos, límites min/max y unidades físicas seriadas.",
    icon: "inventory",
    requiredPermission: "catalog:read",
  },
  {
    href: "/orders",
    eyebrow: "Ventas",
    title: "Órdenes y estados",
    description:
      "Gestiona órdenes PENDING, PAID, COMPLETED y notas de venta emitidas.",
    icon: "orders",
    requiredPermission: "sales:read",
  },
  {
    href: "/payments",
    eyebrow: "Tesorería",
    title: "Pagos y transferencias",
    description:
      "Aprueba o rechaza comprobantes bancarios y configura WhatsApp y cuentas de la empresa.",
    icon: "payments",
    requiredPermission: "sales:read",
  },
  {
    href: "/analytics",
    eyebrow: "Analítica",
    title: "Embudo y redes sociales",
    description:
      "Visualiza conversión, tráfico por Instagram/TikTok, rotación de productos y horarios pico.",
    icon: "analytics",
    requiredPermission: "reports:read",
  },
  {
    href: "/reports",
    eyebrow: "Reportes",
    title: "Reportes operativos",
    description:
      "Consulta ingresos netos, valoración de stock y Kardex consolidado por empresa.",
    icon: "reports",
    requiredPermission: "reports:read",
  },
  {
    href: "/users",
    eyebrow: "Equipo",
    title: "Usuarios y accesos",
    description:
      "Crea cuentas para tu empresa, lista usuarios activos y reasigna roles.",
    icon: "users",
    requiredPermission: "users:read",
  },
  {
    href: "/roles",
    eyebrow: "Seguridad",
    title: "Roles y permisos",
    description:
      "Define roles personalizados por empresa y configura sus permisos de acceso.",
    icon: "roles",
    allowedRoles: ["SUPER_ADMIN", "TENANT_ADMIN"],
  },
];

function getDisplayName(email?: string): string {
  if (!email) {
    return "Administrador";
  }

  const localPart = email.split("@")[0]?.trim();
  if (!localPart) {
    return "Administrador";
  }

  return localPart.charAt(0).toUpperCase() + localPart.slice(1);
}

function resolveTimezoneOffsetMinutes(): number {
  const offset = -new Date().getTimezoneOffset();
  if (offset < -720 || offset > 840) {
    return -300;
  }
  return offset;
}

function formatBestDay(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return BEST_DAY_FORMATTER.format(parsed).replaceAll(".", "");
}

export function useDashboardOverview() {
  const { user, permissions, status, hasPermission, refreshSession } =
    useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const productsSyncVersion = useRealtimeResourceVersion("products");
  const reportsSyncVersion = useRealtimeResourceVersion("reports");
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canReadCatalog =
    status === "authenticated" && hasPermission("catalog:read");
  const canReadReports =
    status === "authenticated" && hasPermission("reports:read");

  const [catalogState, setCatalogState] = useState<{
    loading: boolean;
    error: string | null;
    total: number;
    items: Product[];
  }>({
    loading: false,
    error: null,
    total: 0,
    items: [],
  });

  const [analyticsRangeDays, setAnalyticsRangeDays] =
    useState<DashboardAnalyticsRangeDays>(30);
  const [heatmapTenants, setHeatmapTenants] = useState<Tenant[]>([]);
  const [selectedHeatmapTenantId, setSelectedHeatmapTenantId] = useState(
    user?.tenantId ?? "",
  );
  const [heatmapData, setHeatmapData] =
    useState<AnalyticsHeatmapResponse | null>(null);
  const [salesData, setSalesData] = useState<SalesReportResponse | null>(null);
  const [analyticsWindow, setAnalyticsWindow] = useState<{
    fromDate: Date;
    days: DashboardAnalyticsRangeDays;
  } | null>(null);
  const [analyticsLoadedKey, setAnalyticsLoadedKey] = useState<string | null>(
    null,
  );
  const [heatmapError, setHeatmapError] = useState<string | null>(null);
  const [selectedHeatmapSlotKey, setSelectedHeatmapSlotKey] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!canReadCatalog) {
      return;
    }

    const controller = new AbortController();

    productsService
      .list({ page: 1, limit: 5 }, controller.signal)
      .then((response) => {
        setCatalogState({
          loading: false,
          error: null,
          total: response.total,
          items: response.items,
        });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }

        reportUnexpectedError(caught);
        setCatalogState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudo cargar el resumen de productos.",
        }));
      });

    return () => {
      controller.abort();
    };
  }, [canReadCatalog, productsSyncVersion]);

  useEffect(() => {
    if (!canReadReports || !isSuperAdmin) {
      return;
    }
    if (typeof tenantsService.list !== "function") {
      return;
    }

    let active = true;
    tenantsService
      .list({ isActive: true, limit: 50 })
      .then((response) => {
        if (!active) {
          return;
        }
        setHeatmapTenants(response.items);
        if (response.items.length > 0) {
          setSelectedHeatmapTenantId(
            (current) => current || response.items[0].id,
          );
        }
      })
      .catch(() => {
        // Keep dashboard usable even if tenant list fails
      });

    return () => {
      active = false;
    };
  }, [canReadReports, isSuperAdmin]);

  const effectiveHeatmapTenantId = isSuperAdmin
    ? selectedHeatmapTenantId || undefined
    : undefined;
  const waitingForHeatmapTenant = isSuperAdmin && !selectedHeatmapTenantId;
  const analyticsRequestKey =
    canReadReports && !waitingForHeatmapTenant
      ? `${effectiveHeatmapTenantId ?? "local"}:${analyticsRangeDays}:${reportsSyncVersion}`
      : null;

  useEffect(() => {
    if (!analyticsRequestKey) {
      return;
    }

    const controller = new AbortController();
    const toDate = new Date();
    const fromDate = new Date(
      toDate.getTime() - (analyticsRangeDays - 1) * 86_400_000,
    );

    const heatmapPromise =
      typeof reportsService.analyticsActivityHeatmap === "function"
        ? reportsService
            .analyticsActivityHeatmap(
              {
                tenantId: effectiveHeatmapTenantId,
                from: fromDate.toISOString(),
                to: toDate.toISOString(),
                timezoneOffsetMinutes: resolveTimezoneOffsetMinutes(),
              },
              controller.signal,
            )
            .then((data) => ({ ok: true as const, data }))
            .catch((caught: unknown) => {
              if (caught instanceof Error && caught.name === "AbortError") {
                throw caught;
              }
              return { ok: false as const, data: null };
            })
        : Promise.resolve({ ok: true as const, data: null });

    const salesPromise =
      typeof reportsService.sales === "function"
        ? reportsService
            .sales(
              {
                tenantId: effectiveHeatmapTenantId,
                from: fromDate.toISOString(),
                to: toDate.toISOString(),
                groupBy: "day",
                limit: 100,
              },
              controller.signal,
            )
            .catch((caught: unknown) => {
              if (caught instanceof Error && caught.name === "AbortError") {
                throw caught;
              }
              return null;
            })
        : Promise.resolve(null);

    Promise.all([heatmapPromise, salesPromise])
      .then(([heatmapResult, salesRes]) => {
        if (controller.signal.aborted) {
          return;
        }
        setHeatmapData(heatmapResult.data);
        setHeatmapError(
          heatmapResult.ok
            ? null
            : "No se pudo cargar el mapa de calor de actividad.",
        );
        setSalesData(salesRes);
        setAnalyticsWindow({ fromDate, days: analyticsRangeDays });
        setSelectedHeatmapSlotKey(null);
        setAnalyticsLoadedKey(analyticsRequestKey);
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        if (!controller.signal.aborted) {
          setHeatmapError("No se pudo cargar la analítica de resumen.");
          setAnalyticsLoadedKey(analyticsRequestKey);
        }
      });

    return () => {
      controller.abort();
    };
  }, [analyticsRangeDays, analyticsRequestKey, effectiveHeatmapTenantId]);

  const catalogSnapshot = useMemo<CatalogSnapshot>(() => {
    const criticalCount = catalogState.items.filter((product) => {
      const health = getStockHealth(
        product.inventory ? product.inventory.stock : null,
      );
      return health === "low" || health === "out";
    }).length;

    return {
      loading: canReadCatalog && catalogState.loading,
      error: canReadCatalog ? catalogState.error : null,
      total: canReadCatalog ? catalogState.total : 0,
      items: canReadCatalog ? catalogState.items : [],
      criticalCount: canReadCatalog ? criticalCount : 0,
    };
  }, [canReadCatalog, catalogState]);

  const analyticsLoading =
    Boolean(analyticsRequestKey) && analyticsLoadedKey !== analyticsRequestKey;

  const heatmapSummary = useMemo(
    () => (heatmapData ? buildLeveledHeatmap(heatmapData) : null),
    [heatmapData],
  );

  const heatmapState = useMemo<DashboardHeatmapState>(
    () => ({
      loading: analyticsLoading,
      error: canReadReports ? heatmapError : null,
      summary: canReadReports ? heatmapSummary : null,
    }),
    [analyticsLoading, canReadReports, heatmapError, heatmapSummary],
  );

  const salesWaveState = useMemo<DashboardSalesWaveState>(() => {
    if (!canReadReports || !analyticsWindow) {
      return { loading: analyticsLoading, summary: null };
    }

    const currency = salesData?.summary.currency ?? "USD";
    const daily = buildDailySeries(
      analyticsWindow.fromDate,
      analyticsWindow.days,
      salesData?.items ?? [],
    );
    const totalNetRevenue = Number(salesData?.summary.netRevenue ?? "0");
    const totalOrdersCount = salesData?.summary.ordersCount ?? 0;

    let bestDay = daily[0] ?? null;
    for (const entry of daily) {
      if (!bestDay || entry.netRevenue > bestDay.netRevenue) {
        bestDay = entry;
      }
    }

    const hasBestDay = bestDay && bestDay.netRevenue > 0;
    const bestDayFormatted = hasBestDay ? formatBestDay(bestDay.isoDate) : null;
    const bestDayRevenue = hasBestDay ? bestDay.netRevenue : 0;

    const totalFormatted = formatCurrencyFull(totalNetRevenue, currency);
    const narrative = hasBestDay
      ? `${totalFormatted} en ventas durante ${analyticsWindow.days} días (${totalOrdersCount} órdenes). El mejor día fue ${bestDayFormatted}, con ${formatCurrencyFull(bestDayRevenue, currency)}.`
      : totalOrdersCount > 0
        ? `${totalFormatted} en ventas durante ${analyticsWindow.days} días (${totalOrdersCount} órdenes registradas).`
        : `Sin ventas confirmadas en los últimos ${analyticsWindow.days} días.`;

    return {
      loading: analyticsLoading,
      summary: {
        currency,
        totalNetRevenue,
        totalOrdersCount,
        series: daily.map((entry) => ({
          label: entry.shortLabel,
          fullLabel: entry.isoDate,
          value: entry.netRevenue,
          ordersCount: entry.ordersCount,
        })),
        bestDayFormatted,
        bestDayRevenue,
        narrative,
      },
    };
  }, [analyticsLoading, analyticsWindow, canReadReports, salesData]);

  const userRole = user?.role ?? null;

  const quickLinks = useMemo(
    () =>
      quickLinksConfig.filter((item) => {
        if (
          item.allowedRoles &&
          (!userRole || !item.allowedRoles.includes(userRole))
        ) {
          return false;
        }

        if (
          item.requiredPermission &&
          !hasPermission(item.requiredPermission)
        ) {
          return false;
        }

        return true;
      }),
    [hasPermission, userRole],
  );

  const handleRefreshSession = useCallback(async () => {
    setRefreshing(true);

    try {
      await refreshSession();
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setRefreshing(false);
    }
  }, [refreshSession]);

  return {
    user,
    isSuperAdmin,
    displayName: getDisplayName(user?.email),
    permissions,
    status,
    canReadCatalog,
    canReadReports,
    catalogSnapshot,
    analyticsRangeDays,
    setAnalyticsRangeDays,
    salesWaveState,
    heatmapState,
    heatmapTenants,
    selectedHeatmapTenantId,
    setSelectedHeatmapTenantId,
    waitingForHeatmapTenant,
    selectedHeatmapSlotKey,
    setSelectedHeatmapSlotKey,
    quickLinks,
    refreshing,
    handleRefreshSession,
  };
}
