import { http } from "@/lib/http/client";
import type {
  BulkCreateProductVariantsInput,
  CreateProductVariantInput,
  ProductVariant,
  UpdateProductVariantInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const productVariantsService = {
  list(
    productId: string,
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<{ items: ProductVariant[] }> {
    return http.get<{ items: ProductVariant[] }>(
      `/products/${encodeURIComponent(productId)}/variants`,
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
        signal,
      },
    );
  },

  create(
    productId: string,
    input: CreateProductVariantInput,
  ): Promise<ProductVariant> {
    return http.post<ProductVariant>(
      `/products/${encodeURIComponent(productId)}/variants`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  bulkCreate(
    productId: string,
    input: BulkCreateProductVariantsInput,
  ): Promise<{ items: ProductVariant[] }> {
    return http.post<{ items: ProductVariant[] }>(
      `/products/${encodeURIComponent(productId)}/variants/bulk`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  update(
    productId: string,
    variantId: string,
    input: UpdateProductVariantInput,
  ): Promise<ProductVariant> {
    return http.patch<ProductVariant>(
      `/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  remove(
    productId: string,
    variantId: string,
    tenantId?: string,
  ): Promise<void> {
    return http.delete<void>(
      `/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
      },
    );
  },
};
