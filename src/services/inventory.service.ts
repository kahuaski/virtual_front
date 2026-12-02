import { http } from "@/lib/http/client";
import type {
  CreateInventoryInput,
  CreateInventoryMovementInput,
  InventoryItem,
  InventoryMovement,
  ListInventoryMovementsParams,
  Paginated,
  RecordInventoryMovementResponse,
  UpdateInventoryInput,
} from "@/types/api";

function inventoryPath(productId: string): string {
  return `/products/${encodeURIComponent(productId)}/inventory`;
}

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const inventoryService = {
  get(productId: string, tenantId?: string): Promise<InventoryItem> {
    return http.get<InventoryItem>(inventoryPath(productId), {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeader(tenantId),
    });
  },

  create(
    productId: string,
    input: CreateInventoryInput,
  ): Promise<InventoryItem> {
    return http.post<InventoryItem>(inventoryPath(productId), {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  update(
    productId: string,
    input: UpdateInventoryInput,
  ): Promise<InventoryItem> {
    return http.patch<InventoryItem>(inventoryPath(productId), {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  remove(productId: string, tenantId?: string): Promise<void> {
    return http.delete<void>(inventoryPath(productId), {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeader(tenantId),
    });
  },

  listMovements(
    productId: string,
    params: ListInventoryMovementsParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<InventoryMovement>> {
    return http.get<Paginated<InventoryMovement>>(
      `${inventoryPath(productId)}/movements`,
      {
        params,
        headers: tenantHeader(params.tenantId),
        signal,
      },
    );
  },

  recordMovement(
    productId: string,
    input: CreateInventoryMovementInput,
  ): Promise<RecordInventoryMovementResponse> {
    return http.post<RecordInventoryMovementResponse>(
      `${inventoryPath(productId)}/movements`,
      {
        headers: tenantHeader(input.tenantId),
        body: input,
      },
    );
  },
};
