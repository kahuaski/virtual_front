import { parseApiError } from "@/lib/http/api-error";
import {
  getApiBaseUrl,
  getHttpAccessToken,
  http,
  refreshHttpAccessToken,
} from "@/lib/http/client";
import type {
  CreateOrderShipmentInput,
  JetbyConfig,
  JetbyTestResponse,
  JetbyTrackingResponse,
  OrderShipment,
  UpsertJetbyConfigInput,
} from "@/types/api";

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

function tenantParams(tenantId?: string): { tenantId: string } | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { tenantId: normalized } : undefined;
}

function orderShipmentBase(orderId: string): string {
  return `/orders/${encodeURIComponent(orderId)}/shipment`;
}

export const shippingService = {
  getJetbyConfig(
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<JetbyConfig> {
    return http.get<JetbyConfig>("/integrations/jetby/config", {
      params: tenantParams(tenantId),
      headers: tenantHeader(tenantId),
      signal,
    });
  },

  saveJetbyConfig(input: UpsertJetbyConfigInput): Promise<JetbyConfig> {
    return http.patch<JetbyConfig>("/integrations/jetby/config", {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  testJetbyConnection(tenantId?: string): Promise<JetbyTestResponse> {
    return http.post<JetbyTestResponse>("/integrations/jetby/test", {
      params: tenantParams(tenantId),
      headers: tenantHeader(tenantId),
    });
  },

  getOrderShipment(
    orderId: string,
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<OrderShipment> {
    return http.get<OrderShipment>(orderShipmentBase(orderId), {
      params: tenantParams(tenantId),
      headers: tenantHeader(tenantId),
      signal,
      silent: true,
    });
  },

  createOrderShipment(
    orderId: string,
    input: CreateOrderShipmentInput = {},
  ): Promise<OrderShipment> {
    return http.post<OrderShipment>(`${orderShipmentBase(orderId)}/jetby`, {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  syncOrderShipment(
    orderId: string,
    tenantId?: string,
  ): Promise<OrderShipment> {
    return http.post<OrderShipment>(`${orderShipmentBase(orderId)}/sync`, {
      params: tenantParams(tenantId),
      headers: tenantHeader(tenantId),
    });
  },

  getOrderTracking(
    orderId: string,
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<JetbyTrackingResponse> {
    return http.get<JetbyTrackingResponse>(
      `${orderShipmentBase(orderId)}/tracking`,
      {
        params: tenantParams(tenantId),
        headers: tenantHeader(tenantId),
        signal,
      },
    );
  },

  async downloadOrderLabel(orderId: string, tenantId?: string): Promise<Blob> {
    const url = new URL(
      `${getApiBaseUrl()}${orderShipmentBase(orderId)}/label`,
    );
    const normalizedTenant = tenantId?.trim();
    if (normalizedTenant) {
      url.searchParams.set("tenantId", normalizedTenant);
    }

    const execute = (token: string | null) => {
      const headers = new Headers();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      if (normalizedTenant) {
        headers.set("x-tenant-id", normalizedTenant);
      }
      return fetch(url.toString(), {
        method: "GET",
        headers,
        credentials: "include",
        cache: "no-store",
      });
    };

    let response = await execute(getHttpAccessToken());
    if (response.status === 401) {
      const refreshed = await refreshHttpAccessToken();
      if (refreshed) {
        response = await execute(refreshed);
      }
    }

    if (!response.ok) {
      throw await parseApiError(response);
    }

    return response.blob();
  },
};
