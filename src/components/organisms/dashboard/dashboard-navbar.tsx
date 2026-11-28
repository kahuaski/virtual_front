"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { NavLink } from "@/components/molecules/nav-link";
import { authStatusLabels } from "@/components/molecules/status-badge";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";

export function DashboardNavbar() {
  const { items, user, status, userInitial } = useDashboardNavigation();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-4 sm:px-10">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            aria-label="Ir al dashboard"
            className="font-display text-xl text-foreground"
          >
            Llmatiba
          </Link>
          <Badge
            variant="primary"
            className="hidden font-medium sm:inline-flex"
          >
            Panel
          </Badge>
        </div>

        <nav
          aria-label="Navegación principal móvil"
          className="flex gap-2 lg:hidden"
        >
          {items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              active={item.active}
            />
          ))}
        </nav>

        <div className="hidden min-w-0 items-center gap-3 sm:flex">
          <div className="min-w-0 text-right">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.email ?? "Sesión"}
            </p>
            <p className="text-xs text-muted">{authStatusLabels[status]}</p>
          </div>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-ui border border-primary-line bg-surface text-sm font-semibold text-primary-strong"
          >
            {userInitial}
          </span>
        </div>
      </div>
    </header>
  );
}
