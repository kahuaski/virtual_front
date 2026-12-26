import { http } from "@/lib/http/client";
import type {
  CreateTenantInput,
  ListTenantsParams,
  Paginated,
  Tenant,
  TenantPaymentSettings,
  TenantShippingAddress,
  UpdateTenantInput,
  UpdateTenantPaymentSettingsInput,
  UpdateTenantShippingAddressInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const tenantsService = {
  list(params: ListTenantsParams = {}, signal?: AbortSignal): Promise<Paginated<Tenant>> {
    return http.get<Paginated<Tenant>>("/tenants", { params, signal });
  },

  getById(id: string, signal?: AbortSignal): Promise<Tenant> {
    return http.get<Tenant>(`/tenants/${encodeURIComponent(id)}`, { signal });
  },

  create(input: CreateTenantInput): Promise<Tenant> {
    return http.post<Tenant>("/tenants", { body: input });
  },

  update(id: string, input: UpdateTenantInput): Promise<Tenant> {
    return http.patch<Tenant>(`/tenants/${encodeURIComponent(id)}`, {
      body: input,
    });
  },

  remove(id: string): Promise<void> {
    return http.delete<void>(`/tenants/${encodeURIComponent(id)}`);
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

  getShippingAddress(
    tenantId?: string,
    signal?: AbortSignal,
  ): Promise<TenantShippingAddress> {
    return http.get<TenantShippingAddress>(
      "/tenants/current/shipping-address",
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
        signal,
      },
    );
  },

  updateShippingAddress(
    input: UpdateTenantShippingAddressInput,
  ): Promise<TenantShippingAddress> {
    return http.patch<TenantShippingAddress>(
      "/tenants/current/shipping-address",
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },
};
