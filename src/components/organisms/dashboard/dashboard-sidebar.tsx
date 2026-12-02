"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import {
  ArrowUpDownIcon,
  BarChartIcon,
  ClipboardListIcon,
  KeyIcon,
  LayoutGridIcon,
  LogOutIcon,
  PackageIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { NavLink } from "@/components/molecules/nav-link";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import {
  dashboardNavSectionLabels,
  type DashboardNavIcon,
} from "@/lib/navigation/dashboard-navigation";
import { iconBoxStyles, surfacePanelStyles } from "@/lib/ui/variants";

const navIcons: Record<DashboardNavIcon, React.ReactNode> = {
  dashboard: <LayoutGridIcon className="h-4 w-4" />,
  catalog: <PackageIcon className="h-4 w-4" />,
  inventory: <ArrowUpDownIcon className="h-4 w-4" />,
  orders: <ClipboardListIcon className="h-4 w-4" />,
  reports: <BarChartIcon className="h-4 w-4" />,
  users: <UsersIcon className="h-4 w-4" />,
  roles: <KeyIcon className="h-4 w-4" />,
};

export function DashboardSidebar() {
  const { items, user, permissions, userInitial, signingOut, handleSignOut } =
    useDashboardNavigation();

  const operationItems = items.filter((item) => item.section === "operations");
  const adminItems = items.filter((item) => item.section === "administration");
  const tenantTitle = user?.tenantId ?? "Alcance Global";
  const tenantCode = user?.tenantId
    ? `Tenant · ${user.tenantId.slice(0, 8)}`
    : "Multi-tenant";

  return (
    <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:flex lg:flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Link
          href="/dashboard"
          aria-label="Ir al dashboard"
          className="flex min-w-0 items-center gap-2.5 rounded-ui transition-opacity duration-150 hover:opacity-85"
        >
          <span
            aria-hidden="true"
            className={iconBoxStyles({
              tone: "solid-primary",
              size: "sm",
              className: "text-xs font-bold",
            })}
          >
            LL
          </span>
          <span className="truncate font-display text-xl tracking-tight text-foreground">
            Llmatiba
          </span>
        </Link>
        <Badge variant="primary" size="sm">
          Admin
        </Badge>
      </div>

      <div className="border-b border-line p-4">
        <div
          className={surfacePanelStyles({ tone: "tinted", className: "p-3.5" })}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={iconBoxStyles({
                tone: "solid-primary",
                size: "md",
                className: "text-xs font-bold",
              })}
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

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-primary-line/60 pt-2.5">
            <Badge variant="success" size="sm">
              {user?.role ?? "ADMIN"}
            </Badge>
            <span className="text-[11px] font-semibold text-primary-strong tabular-nums">
              {permissions.length} permisos
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4">
        <nav
          aria-label="Navegación principal del panel"
          className="flex flex-col gap-6"
        >
          <div>
            <p className="px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
              {dashboardNavSectionLabels.operations}
            </p>
            <div className="mt-2.5 flex flex-col gap-1">
              {operationItems.map((item) => (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={item.active}
                  variant="solid"
                  icon={navIcons[item.icon]}
                />
              ))}
            </div>
          </div>

          {adminItems.length > 0 ? (
            <div>
              <p className="px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
                {dashboardNavSectionLabels.administration}
              </p>
              <div className="mt-2.5 flex flex-col gap-1">
                {adminItems.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={item.active}
                    variant="solid"
                    icon={navIcons[item.icon]}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </nav>

        <div className="mt-auto border-t border-line pt-4">
          <div className="rounded-ui border border-line bg-surface p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground">
              <ShieldIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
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
