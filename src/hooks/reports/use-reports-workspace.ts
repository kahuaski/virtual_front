"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportUnexpectedError, showGlobalSuccess } from "@/lib/ui/alerts";
import { reportsService } from "@/services/reports.service";
import { tenantsService } from "@/services/tenants.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type {
  InventoryMovementReason,
  InventoryMovementsReportResponse,
  InventoryReportResponse,
  PromotionsInsightsResponse,
  SalesReportGroupBy,
  SalesReportResponse,
  Tenant,
} from "@/types/api";

export type ReportsTab = "sales" | "inventory" | "movements" | "promotions";

const PAGE_LIMIT = 15;

export function useReportsWorkspace() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [activeTab, setActiveTab] = useState<ReportsTab>("sales");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [tenantsLoaded, setTenantsLoaded] = useState(false);

  const [salesGroupBy, setSalesGroupBy] = useState<SalesReportGroupBy>("day");
  const [movementReasonFilter, setMovementReasonFilter] = useState<
    "ALL" | InventoryMovementReason
  >("ALL");
  const [insightsDays, setInsightsDays] = useState<number>(30);
  const [notifyingInsights, setNotifyingInsights] = useState(false);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const reportsSyncVersion = useRealtimeResourceVersion("reports");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [salesReport, setSalesReport] = useState<SalesReportResponse | null>(
    null,
  );
  const [inventoryReport, setInventoryReport] =
    useState<InventoryReportResponse | null>(null);
  const [movementsReport, setMovementsReport] =
    useState<InventoryMovementsReportResponse | null>(null);
  const [promotionsInsights, setPromotionsInsights] =
    useState<PromotionsInsightsResponse | null>(null);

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

  useEffect(() => {
    if (waitingForSuperAdminTenant) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        if (activeTab === "sales") {
          const data = await reportsService.sales(
            {
              page,
              limit: PAGE_LIMIT,
              groupBy: salesGroupBy,
              tenantId: effectiveTenantId,
            },
            controller.signal,
          );
          if (active) {
            setSalesReport(data);
          }
        } else if (activeTab === "inventory") {
          const data = await reportsService.inventory(
            {
              page,
              limit: PAGE_LIMIT,
              tenantId: effectiveTenantId,
            },
            controller.signal,
          );
          if (active) {
            setInventoryReport(data);
          }
        } else if (activeTab === "movements") {
          const data = await reportsService.inventoryMovements(
            {
              page,
              limit: PAGE_LIMIT,
              reason:
                movementReasonFilter === "ALL"
                  ? undefined
                  : movementReasonFilter,
              tenantId: effectiveTenantId,
            },
            controller.signal,
          );
          if (active) {
            setMovementsReport(data);
          }
        } else {
          const data = await reportsService.promotionsInsights(
            {
              days: insightsDays,
              tenantId: effectiveTenantId,
            },
            controller.signal,
          );
          if (active) {
            setPromotionsInsights(data);
          }
        }
      } catch (caught: unknown) {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        if (active) {
          setError("No se pudo cargar el reporte solicitado.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    activeTab,
    effectiveTenantId,
    insightsDays,
    movementReasonFilter,
    page,
    reloadKey,
    reportsSyncVersion,
    salesGroupBy,
    waitingForSuperAdminTenant,
  ]);

  const handleNotifyPromotionsInsights = useCallback(async () => {
    if (waitingForSuperAdminTenant) {
      return;
    }

    setNotifyingInsights(true);
    try {
      const result = await reportsService.notifyPromotionsInsights({
        days: insightsDays,
        tenantId: effectiveTenantId,
      });

      if (result.notified) {
        showGlobalSuccess(
          `Alerta SSE enviada: ${result.stagnantWithoutOfferCount} estancado(s) sin oferta y ${result.bestSellersNotFeaturedCount} más vendido(s) sin destacar.`,
          "Oportunidades notificadas",
        );
      } else {
        showGlobalSuccess(
          "No hay oportunidades pendientes por notificar en este periodo.",
          "Sin alertas nuevas",
        );
      }
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setNotifyingInsights(false);
    }
  }, [effectiveTenantId, insightsDays, waitingForSuperAdminTenant]);

  const changeTab = useCallback((tab: ReportsTab) => {
    setActiveTab(tab);
    setPage(1);
    setError(null);
  }, []);

  const currentTotal =
    activeTab === "sales"
      ? (salesReport?.total ?? 0)
      : activeTab === "inventory"
        ? (inventoryReport?.stockItems.total ?? 0)
        : (movementsReport?.total ?? 0);

  const totalPages = Math.max(1, Math.ceil(currentTotal / PAGE_LIMIT));

  return {
    isSuperAdmin,
    tenants,
    tenantsLoaded,
    selectedTenantId,
    setSelectedTenantId: (tenantId: string) => {
      setSelectedTenantId(tenantId);
      setPage(1);
    },
    waitingForSuperAdminTenant,
    activeTab,
    changeTab,
    salesGroupBy,
    setSalesGroupBy: (next: SalesReportGroupBy) => {
      setSalesGroupBy(next);
      setPage(1);
    },
    movementReasonFilter,
    setMovementReasonFilter: (next: "ALL" | InventoryMovementReason) => {
      setMovementReasonFilter(next);
      setPage(1);
    },
    loading,
    error,
    salesReport,
    inventoryReport,
    movementsReport,
    promotionsInsights,
    insightsDays,
    setInsightsDays,
    notifyingInsights,
    handleNotifyPromotionsInsights,
    page,
    totalPages,
    refresh: () => setReloadKey((prev) => prev + 1),
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
