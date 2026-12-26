import type { Permission, Role } from "@/types/api";

export type DashboardNavSection = "operations" | "administration";
export type DashboardNavIcon =
  | "dashboard"
  | "catalog"
  | "categories"
  | "integrations"
  | "banners"
  | "inventory"
  | "orders"
  | "payments"
  | "sale-notes"
  | "analytics"
  | "reports"
  | "audit"
  | "tenants"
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
    href: "/categories",
    label: "Categorías",
    section: "operations",
    icon: "categories",
    requiredPermission: "catalog:read",
  },
  {
    href: "/integrations",
    label: "Carga e Integraciones",
    section: "operations",
    icon: "integrations",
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
    href: "/sale-notes",
    label: "Notas de Venta",
    section: "operations",
    icon: "sale-notes",
    requiredPermission: "billing:read",
  },
  {
    href: "/analytics",
    label: "Analítica",
    section: "administration",
    icon: "analytics",
    requiredPermission: "reports:read",
  },
  {
    href: "/reports",
    label: "Reportes",
    section: "administration",
    icon: "reports",
    requiredPermission: "reports:read",
  },
  {
    href: "/audit",
    label: "Auditoría",
    section: "administration",
    icon: "audit",
    requiredPermission: "reports:read",
  },
  {
    href: "/tenants",
    label: "Empresas",
    section: "administration",
    icon: "tenants",
    allowedRoles: ["SUPER_ADMIN"],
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
