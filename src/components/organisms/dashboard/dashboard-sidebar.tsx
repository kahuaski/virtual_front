"use client";

import { NavLink } from "@/components/molecules/nav-link";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";

export function DashboardSidebar() {
  const { items, user, permissions } = useDashboardNavigation();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-line bg-surface p-5 lg:flex lg:flex-col">
      <nav
        aria-label="Navegación principal del panel"
        className="flex flex-col gap-2"
      >
        {items.map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            label={item.label}
            active={item.active}
            trailing={
              <span aria-hidden="true" className="text-xs text-muted">
                {item.active ? "Actual" : "Ir"}
              </span>
            }
          />
        ))}
      </nav>

      <div className="mt-auto border-t border-line pt-5">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          Sesión activa
        </p>
        <p className="mt-2 truncate text-sm font-medium text-foreground">
          {user?.email ?? "—"}
        </p>
        <p className="mt-1 text-xs text-muted">{user?.role ?? "—"}</p>
        <p className="mt-3 text-xs font-medium text-primary-strong">
          {permissions.length} permisos
        </p>
      </div>
    </aside>
  );
}
