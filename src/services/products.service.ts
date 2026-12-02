import { http } from "@/lib/http/client";
import type {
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

  getById(id: string, signal?: AbortSignal): Promise<Product> {
    return http.get<Product>(`/products/${encodeURIComponent(id)}`, { signal });
  },

  create(input: CreateProductInput): Promise<Product> {
    const tenantId = input.tenantId?.trim() || undefined;

    return http.post<Product>("/products", {
      headers: tenantId ? { "x-tenant-id": tenantId } : undefined,
      body: input,
    });
  },

  update(id: string, input: UpdateProductInput): Promise<Product> {
    return http.patch<Product>(`/products/${encodeURIComponent(id)}`, {
      body: input,
    });
  },
};
