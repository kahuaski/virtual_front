"use client";

import { useMemo } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import type { Permission } from "@/types/api";

export interface DashboardQuickLink {
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  requiredPermission?: Permission;
}

const quickLinksConfig: DashboardQuickLink[] = [
  {
    href: "/catalog",
    eyebrow: "Catálogo",
    title: "Productos y precios",
    description:
      "Consulta el catálogo protegido con datos calculados por la API.",
    requiredPermission: "catalog:read",
  },
];

export function useDashboardOverview() {
  const { user, permissions, status, hasPermission } = useAuth();

  const quickLinks = useMemo(
    () =>
      quickLinksConfig.filter(
        (item) =>
          !item.requiredPermission || hasPermission(item.requiredPermission),
      ),
    [hasPermission],
  );

  return {
    user,
    permissions,
    status,
    quickLinks,
  };
}
