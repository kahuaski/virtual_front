"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getStockHealth } from "@/components/molecules/stock-bar";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportUnexpectedError } from "@/lib/ui/alerts";
import { productsService } from "@/services/products.service";
import type { Permission, Product, Role } from "@/types/api";

export interface DashboardQuickLink {
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: "catalog" | "inventory" | "orders" | "reports" | "users" | "roles";
  requiredPermission?: Permission;
  allowedRoles?: Role[];
}

export interface CatalogSnapshot {
  loading: boolean;
  error: string | null;
  total: number;
  items: Product[];
  criticalCount: number;
}

const quickLinksConfig: DashboardQuickLink[] = [
  {
    href: "/catalog",
    eyebrow: "Catálogo",
    title: "Productos y precios",
    description:
      "Consulta el catálogo, ofertas efectivas y disponibilidad calculados por la API.",
    icon: "catalog",
    requiredPermission: "catalog:read",
  },
  {
    href: "/inventory",
    eyebrow: "Inventario",
    title: "Stock y Kardex",
    description:
      "Registra entradas, salidas, límites min/max y revisa el historial de movimientos.",
    icon: "inventory",
    requiredPermission: "catalog:read",
  },
  {
    href: "/orders",
    eyebrow: "Ventas",
    title: "Órdenes y estados",
    description:
      "Gestiona órdenes PENDING, PAID, COMPLETED y notas de venta emitidas.",
    icon: "orders",
    requiredPermission: "sales:read",
  },
  {
    href: "/reports",
    eyebrow: "Analítica",
    title: "Reportes operativos",
    description:
      "Consulta ingresos netos, valoración de stock y Kardex consolidado por tenant.",
    icon: "reports",
    requiredPermission: "reports:read",
  },
  {
    href: "/users",
    eyebrow: "Equipo",
    title: "Usuarios y accesos",
    description:
      "Crea cuentas para tu tenant, lista usuarios activos y reasigna roles asignados.",
    icon: "users",
    requiredPermission: "users:read",
  },
  {
    href: "/roles",
    eyebrow: "Seguridad RBAC",
    title: "Roles y permisos",
    description:
      "Define roles personalizados por tenant y configura su matriz granular de permisos.",
    icon: "roles",
    allowedRoles: ["SUPER_ADMIN", "TENANT_ADMIN"],
  },
];

function getDisplayName(email?: string): string {
  if (!email) {
    return "Administrador";
  }

  const localPart = email.split("@")[0]?.trim();
  if (!localPart) {
    return "Administrador";
  }

  return localPart.charAt(0).toUpperCase() + localPart.slice(1);
}

export function useDashboardOverview() {
  const { user, permissions, status, hasPermission, refreshSession } =
    useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const canReadCatalog =
    status === "authenticated" && hasPermission("catalog:read");

  const [catalogState, setCatalogState] = useState<{
    loading: boolean;
    error: string | null;
    total: number;
    items: Product[];
  }>({
    loading: false,
    error: null,
    total: 0,
    items: [],
  });

  useEffect(() => {
    if (!canReadCatalog) {
      return;
    }

    const controller = new AbortController();

    productsService
      .list({ page: 1, limit: 5 }, controller.signal)
      .then((response) => {
        setCatalogState({
          loading: false,
          error: null,
          total: response.total,
          items: response.items,
        });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }

        reportUnexpectedError(caught);
        setCatalogState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudo cargar el resumen del catálogo.",
        }));
      });

    return () => {
      controller.abort();
    };
  }, [canReadCatalog]);

  const catalogSnapshot = useMemo<CatalogSnapshot>(() => {
    const criticalCount = catalogState.items.filter((product) => {
      const health = getStockHealth(
        product.inventory ? product.inventory.stock : null,
      );
      return health === "low" || health === "out";
    }).length;

    return {
      loading: canReadCatalog && catalogState.loading,
      error: canReadCatalog ? catalogState.error : null,
      total: canReadCatalog ? catalogState.total : 0,
      items: canReadCatalog ? catalogState.items : [],
      criticalCount: canReadCatalog ? criticalCount : 0,
    };
  }, [canReadCatalog, catalogState]);

  const userRole = user?.role ?? null;

  const quickLinks = useMemo(
    () =>
      quickLinksConfig.filter((item) => {
        if (
          item.allowedRoles &&
          (!userRole || !item.allowedRoles.includes(userRole))
        ) {
          return false;
        }

        if (
          item.requiredPermission &&
          !hasPermission(item.requiredPermission)
        ) {
          return false;
        }

        return true;
      }),
    [hasPermission, userRole],
  );

  const handleRefreshSession = useCallback(async () => {
    setRefreshing(true);

    try {
      await refreshSession();
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setRefreshing(false);
    }
  }, [refreshSession]);

  return {
    user,
    displayName: getDisplayName(user?.email),
    permissions,
    status,
    canReadCatalog,
    catalogSnapshot,
    quickLinks,
    refreshing,
    handleRefreshSession,
  };
}
