import { http } from "@/lib/http/client";
import type {
  CreateInventoryInput,
  InventoryItem,
  UpdateInventoryInput,
} from "@/types/api";

function inventoryPath(productId: string): string {
  return `/products/${encodeURIComponent(productId)}/inventory`;
}

export const inventoryService = {
  get(productId: string): Promise<InventoryItem> {
    return http.get<InventoryItem>(inventoryPath(productId));
  },

  create(
    productId: string,
    input: CreateInventoryInput,
  ): Promise<InventoryItem> {
    return http.post<InventoryItem>(inventoryPath(productId), { body: input });
  },

  update(
    productId: string,
    input: UpdateInventoryInput,
  ): Promise<InventoryItem> {
    return http.patch<InventoryItem>(inventoryPath(productId), { body: input });
  },

  remove(productId: string): Promise<void> {
    return http.delete<void>(inventoryPath(productId));
  },
};
