import type { Permission } from "@/types/api";

export type DashboardNavSection = "operations" | "administration";
export type DashboardNavIcon = "dashboard" | "catalog";

export interface DashboardNavItem {
  href: string;
  label: string;
  section: DashboardNavSection;
  icon: DashboardNavIcon;
  requiredPermission?: Permission;
}

export const dashboardNavSectionLabels: Record<DashboardNavSection, string> = {
  operations: "Operaciones comerciales",
  administration: "Administración",
};

export const dashboardNavItems: DashboardNavItem[] = [
  {
    href: "/dashboard",
    label: "Visión General",
    section: "operations",
    icon: "dashboard",
  },
  {
    href: "/catalog",
    label: "Catálogo y Stock",
    section: "operations",
    icon: "catalog",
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
