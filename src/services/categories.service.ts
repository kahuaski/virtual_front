import { http } from "@/lib/http/client";
import type {
  Category,
  CreateCategoryInput,
  ListCategoriesParams,
  UpdateCategoryInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const categoriesService = {
  list(
    params: ListCategoriesParams = {},
    signal?: AbortSignal,
  ): Promise<{ items: Category[] }> {
    return http.get<{ items: Category[] }>("/categories", {
      params,
      headers: tenantHeaders(params.tenantId),
      signal,
    });
  },

  create(input: CreateCategoryInput): Promise<Category> {
    return http.post<Category>("/categories", {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  update(id: string, input: UpdateCategoryInput): Promise<Category> {
    return http.patch<Category>(`/categories/${encodeURIComponent(id)}`, {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  remove(id: string, tenantId?: string): Promise<void> {
    return http.delete<void>(`/categories/${encodeURIComponent(id)}`, {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeaders(tenantId),
    });
  },
};
