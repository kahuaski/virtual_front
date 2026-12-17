import { http } from "@/lib/http/client";
import type {
  AnalyticsAcquisitionResponse,
  AnalyticsFunnelResponse,
  AnalyticsHeatmapParams,
  AnalyticsHeatmapResponse,
  AnalyticsProductRotationParams,
  AnalyticsProductRotationResponse,
  AnalyticsRangeParams,
  InventoryMovementsReportParams,
  InventoryMovementsReportResponse,
  InventoryReportParams,
  InventoryReportResponse,
  NotifyPromotionsInsightsResponse,
  PromotionsInsightsParams,
  PromotionsInsightsResponse,
  SalesReportParams,
  SalesReportResponse,
} from "@/types/api";

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const reportsService = {
  sales(
    params: SalesReportParams = {},
    signal?: AbortSignal,
  ): Promise<SalesReportResponse> {
    return http.get<SalesReportResponse>("/reports/sales", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  inventory(
    params: InventoryReportParams = {},
    signal?: AbortSignal,
  ): Promise<InventoryReportResponse> {
    return http.get<InventoryReportResponse>("/reports/inventory", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  inventoryMovements(
    params: InventoryMovementsReportParams = {},
    signal?: AbortSignal,
  ): Promise<InventoryMovementsReportResponse> {
    return http.get<InventoryMovementsReportResponse>(
      "/reports/inventory-movements",
      {
        params,
        headers: tenantHeader(params.tenantId),
        signal,
      },
    );
  },

  promotionsInsights(
    params: PromotionsInsightsParams = {},
    signal?: AbortSignal,
  ): Promise<PromotionsInsightsResponse> {
    return http.get<PromotionsInsightsResponse>(
      "/reports/promotions-insights",
      {
        params,
        headers: tenantHeader(params.tenantId),
        signal,
      },
    );
  },

  notifyPromotionsInsights(
    params: PromotionsInsightsParams = {},
  ): Promise<NotifyPromotionsInsightsResponse> {
    return http.post<NotifyPromotionsInsightsResponse>(
      "/reports/promotions-insights/notify",
      {
        params,
        headers: tenantHeader(params.tenantId),
      },
    );
  },

  analyticsFunnel(
    params: AnalyticsRangeParams = {},
    signal?: AbortSignal,
  ): Promise<AnalyticsFunnelResponse> {
    return http.get<AnalyticsFunnelResponse>("/reports/analytics/funnel", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  analyticsAcquisition(
    params: AnalyticsRangeParams = {},
    signal?: AbortSignal,
  ): Promise<AnalyticsAcquisitionResponse> {
    return http.get<AnalyticsAcquisitionResponse>(
      "/reports/analytics/acquisition",
      {
        params,
        headers: tenantHeader(params.tenantId),
        signal,
      },
    );
  },

  analyticsProductRotation(
    params: AnalyticsProductRotationParams = {},
    signal?: AbortSignal,
  ): Promise<AnalyticsProductRotationResponse> {
    return http.get<AnalyticsProductRotationResponse>(
      "/reports/analytics/product-rotation",
      {
        params,
        headers: tenantHeader(params.tenantId),
        signal,
      },
    );
  },

  analyticsActivityHeatmap(
    params: AnalyticsHeatmapParams = {},
    signal?: AbortSignal,
  ): Promise<AnalyticsHeatmapResponse> {
    return http.get<AnalyticsHeatmapResponse>(
      "/reports/analytics/activity-heatmap",
      {
        params,
        headers: tenantHeader(params.tenantId),
        signal,
      },
    );
  },
};
