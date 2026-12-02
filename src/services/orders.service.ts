import { http } from "@/lib/http/client";
import type {
  CreateOrderInput,
  ListOrdersParams,
  Order,
  Paginated,
  TransitionOrderStatusInput,
} from "@/types/api";

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const ordersService = {
  list(
    params: ListOrdersParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<Order>> {
    return http.get<Paginated<Order>>("/orders", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  getById(id: string, tenantId?: string, signal?: AbortSignal): Promise<Order> {
    return http.get<Order>(`/orders/${encodeURIComponent(id)}`, {
      headers: tenantHeader(tenantId),
      signal,
    });
  },

  create(input: CreateOrderInput): Promise<Order> {
    return http.post<Order>("/orders", {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  transitionStatus(
    id: string,
    input: TransitionOrderStatusInput,
  ): Promise<Order> {
    return http.patch<Order>(`/orders/${encodeURIComponent(id)}/status`, {
      headers: tenantHeader(input.tenantId),
      body: { status: input.status },
    });
  },
};
