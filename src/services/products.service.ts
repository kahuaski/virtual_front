import { http } from "@/lib/http/client";
import type {
  BulkUpsertProductsInput,
  BulkUpsertProductsReport,
  CreateProductInput,
  ListProductsParams,
  Paginated,
  Product,
  UpdateProductInput,
} from "@/types/api";

export const productsService = {
  list(
    params: ListProductsParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<Product>> {
    const tenantId = params.tenantId?.trim() || undefined;

    return http.get<Paginated<Product>>("/products", {
      params,
      headers: tenantId ? { "x-tenant-id": tenantId } : undefined,
      signal,
    });
  },

  getById(
    id: string,
    signal?: AbortSignal,
    tenantId?: string,
  ): Promise<Product> {
    const normalizedTenant = tenantId?.trim() || undefined;
    return http.get<Product>(`/products/${encodeURIComponent(id)}`, {
      ...(normalizedTenant
        ? {
            params: { tenantId: normalizedTenant },
            headers: { "x-tenant-id": normalizedTenant },
          }
        : {}),
      signal,
    });
  },

  create(input: CreateProductInput): Promise<Product> {
    const tenantId = input.tenantId?.trim() || undefined;

    return http.post<Product>("/products", {
      headers: tenantId ? { "x-tenant-id": tenantId } : undefined,
      body: input,
    });
  },

  update(id: string, input: UpdateProductInput): Promise<Product> {
    const tenantId = input.tenantId?.trim() || undefined;

    return http.patch<Product>(`/products/${encodeURIComponent(id)}`, {
      ...(tenantId ? { headers: { "x-tenant-id": tenantId } } : {}),
      body: input,
    });
  },

  bulkUpsert(
    input: BulkUpsertProductsInput,
  ): Promise<BulkUpsertProductsReport> {
    const tenantId = input.tenantId?.trim() || undefined;

    return http.post<BulkUpsertProductsReport>("/products/bulk", {
      headers: tenantId ? { "x-tenant-id": tenantId } : undefined,
      body: input,
    });
  },
};
