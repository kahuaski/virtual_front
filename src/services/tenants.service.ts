import { http } from "@/lib/http/client";
import type {
  CreateTenantInput,
  ListTenantsParams,
  Paginated,
  Tenant,
  TenantPaymentSettings,
  UpdateTenantPaymentSettingsInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const tenantsService = {
  list(params: ListTenantsParams = {}): Promise<Paginated<Tenant>> {
    return http.get<Paginated<Tenant>>("/tenants", { params });
  },

  create(input: CreateTenantInput): Promise<Tenant> {
    return http.post<Tenant>("/tenants", { body: input });
  },

  getPaymentSettings(
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<TenantPaymentSettings> {
    return http.get<TenantPaymentSettings>(
      "/tenants/current/payment-settings",
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
        signal,
      },
    );
  },

  updatePaymentSettings(
    input: UpdateTenantPaymentSettingsInput,
  ): Promise<TenantPaymentSettings> {
    return http.patch<TenantPaymentSettings>(
      "/tenants/current/payment-settings",
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },
};
