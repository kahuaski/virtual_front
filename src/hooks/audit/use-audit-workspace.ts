"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportUnexpectedError } from "@/lib/ui/alerts";
import { auditService } from "@/services/audit.service";
import { tenantsService } from "@/services/tenants.service";
import { useTenantContextStore } from "@/store/tenant-context-store";
import type {
  AuditAction,
  AuditChannel,
  AuditLog,
  AuditSummary,
  Tenant,
} from "@/types/api";

const PAGE_LIMIT = 20;

export const auditActionLabels: Record<AuditAction, string> = {
  LOGIN_SUCCESS: "Inicio de sesión",
  LOGIN_FAILED: "Login fallido",
  LOGOUT: "Cierre de sesión",
  TOKEN_REFRESH: "Refresh token",
  RESOURCE_CREATED: "Recurso creado",
  RESOURCE_UPDATED: "Recurso actualizado",
  RESOURCE_DELETED: "Recurso eliminado",
  PAYMENT_ACTION: "Acción de pago",
  SHIPPING_ACTION: "Acción de envío",
  OTHER: "Otra acción",
};

export const auditChannelLabels: Record<AuditChannel, string> = {
  ADMIN_WEB: "Panel Admin",
  STOREFRONT_WEB: "Tienda Web",
  MOBILE_APP: "App Móvil",
  API_CLIENT: "API Externa",
  UNKNOWN: "Desconocido",
};

export function useAuditWorkspace() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const selectedTenantId = useTenantContextStore(
    (state) => state.selectedTenantId,
  );
  const setGlobalTenantId = useTenantContextStore(
    (state) => state.setSelectedTenantId,
  );
  const [actionFilter, setActionFilter] = useState<"ALL" | AuditAction>("ALL");
  const [channelFilter, setChannelFilter] = useState<"ALL" | AuditChannel>(
    "ALL",
  );
  const [successFilter, setSuccessFilter] = useState<"ALL" | "true" | "false">(
    "ALL",
  );
  const [search, setSearch] = useState("");
  const [days, setDays] = useState(30);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [logsState, setLogsState] = useState<{
    items: AuditLog[];
    total: number;
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  });

  const [summary, setSummary] = useState<AuditSummary | null>(null);

  useEffect(() => {
    if (!isSuperAdmin) {
      return;
    }

    let active = true;
    tenantsService
      .list({ isActive: true, limit: 100 })
      .then((response) => {
        if (active) {
          setTenants(response.items);
        }
      })
      .catch((caught: unknown) => {
        reportUnexpectedError(caught);
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const effectiveTenantId =
    isSuperAdmin && selectedTenantId ? selectedTenantId : undefined;

  useEffect(() => {
    const controller = new AbortController();

    auditService
      .list(
        {
          tenantId: effectiveTenantId,
          action: actionFilter === "ALL" ? undefined : actionFilter,
          channel: channelFilter === "ALL" ? undefined : channelFilter,
          success:
            successFilter === "ALL"
              ? undefined
              : successFilter === "true"
                ? true
                : false,
          search: search.trim() || undefined,
          page,
          limit: PAGE_LIMIT,
        },
        controller.signal,
      )
      .then((response) => {
        setLogsState({
          items: response.items,
          total: response.total,
          loading: false,
          error: null,
        });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setLogsState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudo cargar la bitácora de auditoría.",
        }));
      });

    return () => controller.abort();
  }, [
    actionFilter,
    channelFilter,
    effectiveTenantId,
    page,
    reloadKey,
    search,
    successFilter,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    auditService
      .summary({ tenantId: effectiveTenantId, days }, controller.signal)
      .then((response) => {
        setSummary(response);
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
      });

    return () => controller.abort();
  }, [days, effectiveTenantId, reloadKey]);

  const refresh = useCallback(() => {
    setLogsState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((prev) => prev + 1);
  }, []);

  const totalPages = Math.max(1, Math.ceil(logsState.total / PAGE_LIMIT));

  return {
    isSuperAdmin,
    tenants,
    selectedTenantId,
    setSelectedTenantId: (next: string) => {
      setGlobalTenantId(next);
      setPage(1);
    },
    actionFilter,
    setActionFilter: (next: "ALL" | AuditAction) => {
      setActionFilter(next);
      setPage(1);
    },
    channelFilter,
    setChannelFilter: (next: "ALL" | AuditChannel) => {
      setChannelFilter(next);
      setPage(1);
    },
    successFilter,
    setSuccessFilter: (next: "ALL" | "true" | "false") => {
      setSuccessFilter(next);
      setPage(1);
    },
    search,
    setSearch: (next: string) => {
      setSearch(next);
      setPage(1);
    },
    days,
    setDays,
    items: logsState.items,
    total: logsState.total,
    loading: logsState.loading,
    error: logsState.error,
    summary,
    page,
    totalPages,
    refresh,
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
