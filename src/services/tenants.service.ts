import { http } from "@/lib/http/client";
import type {
  CreateTenantInput,
  ListTenantsParams,
  Paginated,
  Tenant,
} from "@/types/api";

export const tenantsService = {
  list(params: ListTenantsParams = {}): Promise<Paginated<Tenant>> {
    return http.get<Paginated<Tenant>>("/tenants", { params });
  },

  create(input: CreateTenantInput): Promise<Tenant> {
    return http.post<Tenant>("/tenants", { body: input });
  },
};
