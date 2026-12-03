import { http } from "@/lib/http/client";
import type {
  CreateProductUnitInput,
  ListProductUnitsParams,
  Paginated,
  ProductUnit,
  TransitionProductUnitStatusInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

function unitsPath(productId: string): string {
  return `/products/${encodeURIComponent(productId)}/units`;
}

export const productUnitsService = {
  list(
    productId: string,
    params: ListProductUnitsParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<ProductUnit>> {
    return http.get<Paginated<ProductUnit>>(unitsPath(productId), {
      params,
      headers: tenantHeaders(params.tenantId),
      signal,
    });
  },

  create(
    productId: string,
    input: CreateProductUnitInput,
  ): Promise<ProductUnit> {
    return http.post<ProductUnit>(unitsPath(productId), {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  transitionStatus(
    productId: string,
    unitId: string,
    input: TransitionProductUnitStatusInput,
  ): Promise<ProductUnit> {
    return http.patch<ProductUnit>(
      `${unitsPath(productId)}/${encodeURIComponent(unitId)}/status`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },
};
