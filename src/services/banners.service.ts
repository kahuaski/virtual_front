import { http } from "@/lib/http/client";
import type {
  Banner,
  CreateBannerInput,
  ListBannersParams,
  Paginated,
  UpdateBannerInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const bannersService = {
  list(
    params: ListBannersParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<Banner>> {
    return http.get<Paginated<Banner>>("/banners", {
      params,
      headers: tenantHeaders(params.tenantId),
      signal,
    });
  },

  getById(
    id: string,
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<Banner> {
    return http.get<Banner>(`/banners/${encodeURIComponent(id)}`, {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeaders(tenantId),
      signal,
    });
  },

  create(input: CreateBannerInput): Promise<Banner> {
    return http.post<Banner>("/banners", {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  update(id: string, input: UpdateBannerInput): Promise<Banner> {
    return http.patch<Banner>(`/banners/${encodeURIComponent(id)}`, {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  remove(id: string, tenantId?: string): Promise<void> {
    return http.delete<void>(`/banners/${encodeURIComponent(id)}`, {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeaders(tenantId),
    });
  },
};
