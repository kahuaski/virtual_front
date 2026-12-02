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
  MenuIcon,
  PackageIcon,
  RefreshIcon,
  ShieldIcon,
  UsersIcon,
  XIcon,
} from "@/components/atoms/icons";
import { NavLink } from "@/components/molecules/nav-link";
import { authStatusLabels } from "@/components/molecules/status-badge";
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

export function DashboardNavbar() {
  const {
    items,
    user,
    status,
    permissions,
    userInitial,
    signingOut,
    mobileMenuOpen,
    closeMobileMenu,
    toggleMobileMenu,
    handleSignOut,
  } = useDashboardNavigation();

  const tenantTitle = user?.tenantId ?? "Alcance Global";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-xs">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 lg:hidden"
              onClick={toggleMobileMenu}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-admin-drawer"
            >
              {mobileMenuOpen ? (
                <XIcon className="h-4 w-4" />
              ) : (
                <MenuIcon className="h-4 w-4" />
              )}
            </Button>

            <Link
              href="/dashboard"
              aria-label="Ir al dashboard"
              className="flex min-w-0 items-center gap-2 rounded-ui transition-opacity duration-150 hover:opacity-85 lg:hidden"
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
              <span className="truncate font-display text-xl text-foreground">
                Llmatiba
              </span>
            </Link>
            <Badge
              variant="primary"
              size="sm"
              className="hidden shrink-0 font-medium sm:inline-flex lg:hidden"
            >
              Admin
            </Badge>

            <div className="hidden items-center gap-2 lg:flex">
              <div className="flex items-center gap-2 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-medium text-foreground">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-success"
                />
                <span>API /api/v0</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted">
                <RefreshIcon className="h-3.5 w-3.5 text-primary" />
                <span>{authStatusLabels[status]}</span>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2.5">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.email ?? "Sesión"}
              </p>
              <p className="text-xs text-muted">{user?.role ?? "Admin"}</p>
            </div>
            <span
              aria-hidden="true"
              className={iconBoxStyles({
                tone: "primary",
                size: "md",
                className: "text-sm font-bold text-primary-strong",
              })}
            >
              {userInitial}
            </span>
          </div>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div
          id="mobile-admin-drawer"
          className="fixed inset-0 z-40 flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Cerrar menú lateral"
            onClick={closeMobileMenu}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-[1px]"
          />

          <div className="relative z-10 flex h-dvh w-72 max-w-[85vw] flex-col border-r border-line bg-surface shadow-low">
            <div className="flex items-center justify-between bg-foreground px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 text-primary-foreground">
              <div className="flex items-center gap-2">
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
                <span className="font-display text-lg text-primary-foreground">
                  Llmatiba
                </span>
              </div>
              <Button
                variant="inverse"
                size="icon"
                onClick={closeMobileMenu}
                aria-label="Cerrar menú"
              >
                <XIcon className="h-4 w-4" />
              </Button>
            </div>

            <div className="border-b border-line p-4">
              <div
                className={surfacePanelStyles({
                  tone: "tinted",
                  className: "flex items-center gap-3 p-3",
                })}
              >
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
                  <p className="truncate text-xs text-muted">
                    {user?.role ?? "Admin"} · {permissions.length} permisos
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div>
                <p className="px-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
                  {dashboardNavSectionLabels.operations}
                </p>
                <nav
                  aria-label="Navegación principal móvil"
                  className="mt-2 flex flex-col gap-1"
                >
                  {items.map((item) => (
                    <div key={item.href} onClick={closeMobileMenu}>
                      <NavLink
                        href={item.href}
                        label={item.label}
                        active={item.active}
                        variant="solid"
                        icon={navIcons[item.icon]}
                      />
                    </div>
                  ))}
                </nav>
              </div>

              <div className="mt-auto border-t border-line pt-4">
                <div className="rounded-ui border border-line bg-surface p-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                    <ShieldIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{user?.email ?? "—"}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted">
                    Estado: {authStatusLabels[status]}
                  </p>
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
          </div>
        </div>
      ) : null}
    </>
  );
}
