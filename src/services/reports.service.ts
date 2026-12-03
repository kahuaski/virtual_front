import { http } from "@/lib/http/client";
import type {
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
};
