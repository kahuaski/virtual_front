"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import {
  ArrowUpDownIcon,
  BarChartIcon,
  ClipboardListIcon,
  CreditCardIcon,
  ImageIcon,
  KeyIcon,
  LayoutGridIcon,
  LogOutIcon,
  MenuIcon,
  PackageIcon,
  ShieldIcon,
  TagIcon,
  TrendingUpIcon,
  UploadIcon,
  UsersIcon,
  XIcon,
} from "@/components/atoms/icons";
import { NavLink } from "@/components/molecules/nav-link";
import { NotificationsBell } from "@/components/organisms/notifications/notifications-bell";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import {
  dashboardNavSectionLabels,
  type DashboardNavIcon,
} from "@/lib/navigation/dashboard-navigation";
import { iconBoxStyles } from "@/lib/ui/variants";

const navIcons: Record<DashboardNavIcon, React.ReactNode> = {
  dashboard: <LayoutGridIcon className="h-4 w-4" />,
  catalog: <PackageIcon className="h-4 w-4" />,
  categories: <TagIcon className="h-4 w-4" />,
  integrations: <UploadIcon className="h-4 w-4" />,
  banners: <ImageIcon className="h-4 w-4" />,
  inventory: <ArrowUpDownIcon className="h-4 w-4" />,
  orders: <ClipboardListIcon className="h-4 w-4" />,
  payments: <CreditCardIcon className="h-4 w-4" />,
  analytics: <TrendingUpIcon className="h-4 w-4" />,
  reports: <BarChartIcon className="h-4 w-4" />,
  users: <UsersIcon className="h-4 w-4" />,
  roles: <KeyIcon className="h-4 w-4" />,
};

export function DashboardNavbar() {
  const {
    items,
    user,
    userInitial,
    signingOut,
    mobileMenuOpen,
    closeMobileMenu,
    toggleMobileMenu,
    handleSignOut,
  } = useDashboardNavigation();

  const activeItem = items.find((item) => item.active);

  return (
    <>
      <header className="z-30 shrink-0 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur-xs">
        <div className="mx-auto flex h-14 w-full max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-4 lg:px-5">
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

            {activeItem ? (
              <div className="hidden items-center gap-2 lg:flex">
                <span className="text-sm font-semibold text-foreground">
                  {activeItem.label}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 items-center gap-2.5">
            <NotificationsBell />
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
            <div className="flex items-center justify-between bg-foreground px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 text-ink-foreground">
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
                <span className="font-display text-lg text-ink-foreground">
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
                    <ShieldIcon className="h-3.5 w-3.5 shrink-0 text-primary-strong" />
                    <span className="truncate">{user?.email ?? "—"}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted">
                    {user?.role ?? "—"}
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
