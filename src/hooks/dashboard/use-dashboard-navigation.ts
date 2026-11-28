"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  dashboardNavItems,
  getAuthorizedNavItems,
  isNavLinkActive,
} from "@/lib/navigation/dashboard-navigation";

export function useDashboardNavigation() {
  const { user, status, permissions, hasPermission } = useAuth();
  const pathname = usePathname();

  const items = useMemo(
    () =>
      getAuthorizedNavItems(dashboardNavItems, hasPermission).map((item) => ({
        ...item,
        active: isNavLinkActive(pathname, item.href),
      })),
    [hasPermission, pathname],
  );

  const userInitial = (user?.email ?? "Llmatiba").charAt(0).toUpperCase();

  return {
    items,
    user,
    status,
    permissions,
    userInitial,
  };
}
