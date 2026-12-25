"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { BrandMark } from "@/components/atoms/brand-mark";
import { Button } from "@/components/atoms/button";
import {
  ArrowUpDownIcon,
  BarChartIcon,
  BuildingIcon,
  ClipboardListIcon,
  CreditCardIcon,
  FileTextIcon,
  ImageIcon,
  KeyIcon,
  LayoutGridIcon,
  LogOutIcon,
  PackageIcon,
  ShieldIcon,
  TagIcon,
  TrendingUpIcon,
  UploadIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { NavLink } from "@/components/molecules/nav-link";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import { BRAND } from "@/lib/branding";
import {
  dashboardNavSectionLabels,
  type DashboardNavIcon,
} from "@/lib/navigation/dashboard-navigation";

const navIcons: Record<DashboardNavIcon, React.ReactNode> = {
  dashboard: <LayoutGridIcon className="h-4 w-4" />,
  catalog: <PackageIcon className="h-4 w-4" />,
  categories: <TagIcon className="h-4 w-4" />,
  integrations: <UploadIcon className="h-4 w-4" />,
  banners: <ImageIcon className="h-4 w-4" />,
  inventory: <ArrowUpDownIcon className="h-4 w-4" />,
  orders: <ClipboardListIcon className="h-4 w-4" />,
  payments: <CreditCardIcon className="h-4 w-4" />,
  "sale-notes": <FileTextIcon className="h-4 w-4" />,
  analytics: <TrendingUpIcon className="h-4 w-4" />,
  reports: <BarChartIcon className="h-4 w-4" />,
  audit: <ShieldIcon className="h-4 w-4" />,
  tenants: <BuildingIcon className="h-4 w-4" />,
  users: <UsersIcon className="h-4 w-4" />,
  roles: <KeyIcon className="h-4 w-4" />,
};

export function DashboardSidebar() {
  const { items, user, signingOut, handleSignOut } = useDashboardNavigation();

  const operationItems = items.filter((item) => item.section === "operations");
  const adminItems = items.filter((item) => item.section === "administration");

  return (
    <aside className="hidden h-full w-56 shrink-0 overflow-hidden border-r border-line bg-surface lg:flex lg:flex-col xl:w-60">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
        <Link
          href="/dashboard"
          aria-label="Ir al dashboard"
          className="flex min-w-0 items-center gap-2.5 rounded-ui transition-opacity duration-150 hover:opacity-85"
        >
          <BrandMark size="sm" />
          <span className="truncate font-display text-xl tracking-tight text-foreground">
            {BRAND.name}
          </span>
        </Link>
        <Badge variant="primary" size="sm">
          {BRAND.badge}
        </Badge>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        <nav
          aria-label="Navegación principal del panel"
          className="flex flex-col gap-5"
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
      </div>

      <div className="shrink-0 border-t border-line p-3">
        <div className="rounded-ui border border-line bg-surface p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
            <ShieldIcon className="h-3.5 w-3.5 shrink-0 text-primary-strong" />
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
    </aside>
  );
}
