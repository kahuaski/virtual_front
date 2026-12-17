import { http } from "@/lib/http/client";
import type {
  CatalogSyncSource,
  CreateCatalogSyncSourceInput,
  CreateTenantApiKeyInput,
  CreateTenantApiKeyResponse,
  RunCatalogSyncInput,
  RunCatalogSyncResponse,
  TenantApiKey,
  UpdateCatalogSyncSourceInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const integrationsService = {
  listCatalogSources(
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<{ items: CatalogSyncSource[] }> {
    return http.get<{ items: CatalogSyncSource[] }>(
      "/integrations/catalog-sources",
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
        signal,
      },
    );
  },

  createCatalogSource(
    input: CreateCatalogSyncSourceInput,
  ): Promise<CatalogSyncSource> {
    return http.post<CatalogSyncSource>("/integrations/catalog-sources", {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  updateCatalogSource(
    id: string,
    input: UpdateCatalogSyncSourceInput,
  ): Promise<CatalogSyncSource> {
    return http.patch<CatalogSyncSource>(
      `/integrations/catalog-sources/${encodeURIComponent(id)}`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  removeCatalogSource(id: string, tenantId?: string): Promise<void> {
    return http.delete<void>(
      `/integrations/catalog-sources/${encodeURIComponent(id)}`,
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
      },
    );
  },

  runCatalogSync(
    id: string,
    input: RunCatalogSyncInput = {},
  ): Promise<RunCatalogSyncResponse> {
    return http.post<RunCatalogSyncResponse>(
      `/integrations/catalog-sources/${encodeURIComponent(id)}/sync`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  listApiKeys(
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<{ items: TenantApiKey[] }> {
    return http.get<{ items: TenantApiKey[] }>("/integrations/api-keys", {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeaders(tenantId),
      signal,
    });
  },

  createApiKey(
    input: CreateTenantApiKeyInput,
  ): Promise<CreateTenantApiKeyResponse> {
    return http.post<CreateTenantApiKeyResponse>("/integrations/api-keys", {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  revokeApiKey(id: string, tenantId?: string): Promise<void> {
    return http.delete<void>(
      `/integrations/api-keys/${encodeURIComponent(id)}`,
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
      },
    );
  },
};
