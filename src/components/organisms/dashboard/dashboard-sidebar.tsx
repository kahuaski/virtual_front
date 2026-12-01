"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  LayoutGridIcon,
  LogOutIcon,
  PackageIcon,
  ShieldIcon,
} from "@/components/atoms/icons";
import { NavLink } from "@/components/molecules/nav-link";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import {
  dashboardNavSectionLabels,
  type DashboardNavIcon,
} from "@/lib/navigation/dashboard-navigation";

const navIcons: Record<DashboardNavIcon, React.ReactNode> = {
  dashboard: <LayoutGridIcon className="h-4 w-4" />,
  catalog: <PackageIcon className="h-4 w-4" />,
};

export function DashboardSidebar() {
  const { items, user, permissions, userInitial, signingOut, handleSignOut } =
    useDashboardNavigation();

  const tenantTitle = user?.tenantId ?? "Alcance Global";
  const tenantCode = user?.tenantId
    ? `Tenant · ${user.tenantId.slice(0, 8)}`
    : "Multi-tenant";

  return (
    <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:flex lg:flex-col">
      <div className="border-b border-line p-4">
        <Card padding="none" className="p-3.5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ui bg-primary text-sm font-bold text-primary-foreground"
            >
              {userInitial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {tenantTitle}
              </p>
              <p className="truncate text-xs text-muted">{tenantCode}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
            <Badge variant="success" className="px-2 py-0.5 text-[11px]">
              {user?.role ?? "ADMIN"}
            </Badge>
            <span className="text-[11px] font-medium text-primary-strong">
              {permissions.length} permisos
            </span>
          </div>
        </Card>
      </div>

      <div className="flex flex-1 flex-col gap-6 p-4">
        <div>
          <p className="px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
            {dashboardNavSectionLabels.operations}
          </p>
          <nav
            aria-label="Navegación principal del panel"
            className="mt-2 flex flex-col gap-1.5"
          >
            {items.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                active={item.active}
                variant="solid"
                icon={navIcons[item.icon]}
              />
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-line pt-4">
          <p className="px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
            {dashboardNavSectionLabels.administration}
          </p>
          <div className="mt-3 rounded-ui border border-line bg-surface p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground">
              <ShieldIcon className="h-3.5 w-3.5 text-primary" />
              <span className="truncate">{user?.email ?? "—"}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted">{user?.role ?? "—"}</p>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              className="mt-3"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              <LogOutIcon className="h-3.5 w-3.5" />
              {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
