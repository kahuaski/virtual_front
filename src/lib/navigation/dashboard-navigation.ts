import type { Permission, Role } from "@/types/api";

export type DashboardNavSection = "operations" | "administration";
export type DashboardNavIcon =
  | "dashboard"
  | "catalog"
  | "banners"
  | "inventory"
  | "orders"
  | "payments"
  | "reports"
  | "users"
  | "roles";

export interface DashboardNavItem {
  href: string;
  label: string;
  section: DashboardNavSection;
  icon: DashboardNavIcon;
  requiredPermission?: Permission;
  allowedRoles?: Role[];
}

export const dashboardNavSectionLabels: Record<DashboardNavSection, string> = {
  operations: "Operaciones comerciales",
  administration: "Analítica y administración",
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
    label: "Productos",
    section: "operations",
    icon: "catalog",
    requiredPermission: "catalog:read",
  },
  {
    href: "/banners",
    label: "Banners",
    section: "operations",
    icon: "banners",
    requiredPermission: "catalog:read",
  },
  {
    href: "/inventory",
    label: "Inventario y Stock",
    section: "operations",
    icon: "inventory",
    requiredPermission: "catalog:read",
  },
  {
    href: "/orders",
    label: "Órdenes y Ventas",
    section: "operations",
    icon: "orders",
    requiredPermission: "sales:read",
  },
  {
    href: "/payments",
    label: "Pagos y Cobros",
    section: "operations",
    icon: "payments",
    requiredPermission: "sales:read",
  },
  {
    href: "/reports",
    label: "Reportes",
    section: "administration",
    icon: "reports",
    requiredPermission: "reports:read",
  },
  {
    href: "/users",
    label: "Usuarios",
    section: "administration",
    icon: "users",
    requiredPermission: "users:read",
  },
  {
    href: "/roles",
    label: "Roles y Permisos",
    section: "administration",
    icon: "roles",
    allowedRoles: ["SUPER_ADMIN", "TENANT_ADMIN"],
  },
];

export function getAuthorizedNavItems(
  items: DashboardNavItem[],
  hasPermission: (permission: Permission) => boolean,
  userRole?: Role | null,
): DashboardNavItem[] {
  return items.filter((item) => {
    if (
      item.allowedRoles &&
      (!userRole || !item.allowedRoles.includes(userRole))
    ) {
      return false;
    }

    if (item.requiredPermission && !hasPermission(item.requiredPermission)) {
      return false;
    }

    return true;
  });
}

export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
