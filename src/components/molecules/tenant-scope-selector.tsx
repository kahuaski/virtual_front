"use client";

import { useEffect, useState } from "react";
import { BuildingIcon } from "@/components/atoms/icons";
import { Select } from "@/components/atoms/select";
import { tenantsService } from "@/services/tenants.service";
import { useTenantContextStore } from "@/store/tenant-context-store";
import type { Role, Tenant } from "@/types/api";

interface TenantScopeSelectorProps {
  userRole?: Role | null;
}

export function TenantScopeSelector({ userRole }: TenantScopeSelectorProps) {
  const isSuperAdmin = userRole === "SUPER_ADMIN";
  const selectedTenantId = useTenantContextStore(
    (state) => state.selectedTenantId,
  );
  const setSelectedTenantId = useTenantContextStore(
    (state) => state.setSelectedTenantId,
  );
  const [tenants, setTenants] = useState<Tenant[]>([]);

  useEffect(() => {
    if (!isSuperAdmin || typeof tenantsService.list !== "function") {
      return;
    }

    const controller = new AbortController();

    tenantsService
      .list({ isActive: true, limit: 100 }, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted && response?.items) {
          setTenants(response.items);
        }
      })
      .catch(() => {
        // Non-blocking: workspaces still have their local selector
      });

    return () => controller.abort();
  }, [isSuperAdmin]);

  if (!isSuperAdmin || tenants.length === 0) {
    return null;
  }

  return (
    <div className="hidden items-center gap-1.5 md:flex">
      <BuildingIcon className="h-3.5 w-3.5 shrink-0 text-primary-strong" />
      <Select
        tone="default"
        controlSize="sm"
        aria-label="Empresa activa global"
        value={selectedTenantId}
        onChange={(event) => setSelectedTenantId(event.target.value)}
        className="h-8 w-44 text-xs"
      >
        <option value="">Todas las empresas</option>
        {tenants.map((tenant) => (
          <option key={tenant.id} value={tenant.id}>
            {tenant.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
