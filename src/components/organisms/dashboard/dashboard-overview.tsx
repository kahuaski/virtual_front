"use client";

import Link from "next/link";
import { MetaItem } from "@/components/molecules/meta-item";
import { SectionHeader } from "@/components/molecules/section-header";
import { authStatusLabels } from "@/components/molecules/status-badge";
import { useDashboardOverview } from "@/hooks/dashboard/use-dashboard-overview";

export function DashboardOverview() {
  const { user, permissions, status, quickLinks } = useDashboardOverview();

  return (
    <section aria-labelledby="dashboard-resumen">
      <SectionHeader
        eyebrow="Resumen"
        title="Tu espacio de trabajo"
        titleAs="h1"
        titleId="dashboard-resumen"
        description="La sesión está lista. Desde aquí puedes abrir las secciones habilitadas para tu usuario."
      />

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetaItem
          label="Email"
          value={user?.email ?? "—"}
          variant="card"
          truncate
        />
        <MetaItem label="Rol" value={user?.role ?? "—"} variant="card" />
        <MetaItem
          label="Tenant"
          value={user?.tenantId ?? "Global"}
          variant="card"
        />
        <MetaItem label="Permisos" value={permissions.length} variant="card" />
      </dl>

      {quickLinks.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {quickLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-ui border border-line bg-surface p-6 shadow-low transition hover:border-primary-line"
            >
              <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">
                {item.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-xl text-foreground">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      ) : null}

      <p className="mt-6 text-xs font-medium text-muted">
        Estado de sesión: {authStatusLabels[status]}
      </p>
    </section>
  );
}
