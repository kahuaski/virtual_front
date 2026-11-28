import type { Permission } from "@/types/api";

export interface DashboardNavItem {
  href: string;
  label: string;
  requiredPermission?: Permission;
}

export const dashboardNavItems: DashboardNavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  {
    href: "/catalog",
    label: "Catálogo",
    requiredPermission: "catalog:read",
  },
];

export function getAuthorizedNavItems(
  items: DashboardNavItem[],
  hasPermission: (permission: Permission) => boolean,
): DashboardNavItem[] {
  return items.filter(
    (item) =>
      !item.requiredPermission || hasPermission(item.requiredPermission),
  );
}

export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
