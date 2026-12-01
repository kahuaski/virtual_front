"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
  PackageIcon,
  RefreshIcon,
  ShieldIcon,
  SparklesIcon,
} from "@/components/atoms/icons";
import { KpiCard } from "@/components/molecules/kpi-card";
import { ProductPrice } from "@/components/molecules/product-price";
import { StatusBadge } from "@/components/molecules/status-badge";
import { getStockHealth } from "@/components/molecules/stock-bar";
import { useDashboardOverview } from "@/hooks/dashboard/use-dashboard-overview";

export function DashboardOverview() {
  const {
    user,
    displayName,
    permissions,
    status,
    canReadCatalog,
    catalogSnapshot,
    quickLinks,
    refreshing,
    handleRefreshSession,
  } = useDashboardOverview();

  const tenantDisplay = user?.tenantId ?? "Global";

  return (
    <section
      aria-labelledby="dashboard-resumen"
      className="min-w-0 space-y-5 sm:space-y-6"
    >
      <Card padding="none" className="overflow-hidden border-primary-line">
        <div className="h-1.5 bg-gradient-to-r from-primary via-info to-accent" />
        <div className="flex flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-ui border border-primary-line bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-strong">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-success"
                />
                Panel administrativo
              </span>
              <StatusBadge status={status} />
            </div>

            <h1
              id="dashboard-resumen"
              className="mt-3 font-display text-2xl text-foreground sm:text-4xl"
            >
              Bienvenido, {displayName}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Operando como{" "}
              <span className="font-semibold text-foreground">
                {user?.role ?? "—"}
              </span>{" "}
              en{" "}
              <span className="font-semibold text-foreground">
                {tenantDisplay}
              </span>
              {user?.email ? (
                <>
                  {" "}
                  ·{" "}
                  <span className="break-all text-foreground">
                    {user.email}
                  </span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            {canReadCatalog ? (
              <ButtonLink
                href="/catalog"
                variant="primary"
                size="sm"
                className="w-full sm:w-auto"
              >
                <PackageIcon className="h-4 w-4" />
                Ir a Catálogo y Stock
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </ButtonLink>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshSession}
              disabled={refreshing}
              className="w-full sm:w-auto"
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              {refreshing ? "Actualizando…" : "Sincronizar sesión"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Productos catálogo"
          value={canReadCatalog ? catalogSnapshot.total : "—"}
          badge={canReadCatalog ? "API" : undefined}
          tone="primary"
          icon={<PackageIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Permisos activos"
          value={permissions.length}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Tenant activo"
          value={tenantDisplay}
          tone="accent"
          icon={<BuildingIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Stock crítico"
          value={canReadCatalog ? catalogSnapshot.criticalCount : "—"}
          tone={catalogSnapshot.criticalCount > 0 ? "danger" : "primary"}
          icon={
            catalogSnapshot.criticalCount > 0 ? (
              <AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            )
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card padding="none" className="overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-line px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <SparklesIcon className="h-4 w-4 text-accent-strong" />
              <h2 className="font-display text-xl text-foreground">
                Módulos habilitados
              </h2>
            </div>
            <Badge variant="primary" className="px-2 py-0.5 text-[11px]">
              {quickLinks.length} activos
            </Badge>
          </div>

          <div className="p-4 sm:p-5">
            {quickLinks.length > 0 ? (
              <div className="flex flex-col gap-3">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-start justify-between gap-3 rounded-ui border border-line bg-surface p-4 transition hover:border-primary hover:bg-primary-soft/30"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ui border border-primary-line bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                        <PackageIcon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wider text-accent-strong uppercase">
                          {item.eyebrow}
                        </p>
                        <h3 className="mt-0.5 font-display text-xl text-foreground transition group-hover:text-primary">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted">
                No hay módulos operativos habilitados para tus permisos
                actuales.
              </p>
            )}
          </div>
        </Card>

        <Card padding="none" className="overflow-hidden lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="font-display text-xl text-foreground">
                Pulso reciente del catálogo
              </h2>
              <p className="text-xs text-muted">
                Muestra sincronizada en vivo desde /api/v0/products
              </p>
            </div>
            {canReadCatalog ? (
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-strong"
              >
                Ver todo
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>

          <div className="divide-y divide-line">
            {!canReadCatalog ? (
              <div className="p-5">
                <p className="text-sm text-muted">
                  Necesitas el permiso{" "}
                  <span className="font-mono text-xs text-primary-strong">
                    catalog:read
                  </span>{" "}
                  para consultar el resumen de productos.
                </p>
              </div>
            ) : catalogSnapshot.error ? (
              <div className="p-5">
                <p role="alert" className="text-sm font-medium text-danger">
                  {catalogSnapshot.error}
                </p>
              </div>
            ) : catalogSnapshot.items.length === 0 ? (
              <div className="p-5">
                <p className="text-sm text-muted">
                  Aún no hay productos registrados en este catálogo.
                </p>
              </div>
            ) : (
              catalogSnapshot.items.map((product) => {
                const stock = product.inventory
                  ? product.inventory.stock
                  : null;
                const health = getStockHealth(stock);
                const price =
                  product.pricing?.finalPrice ??
                  product.inventory?.unitPriceAmount ??
                  "—";
                const currency =
                  product.pricing?.currency ??
                  product.inventory?.currency ??
                  "";

                const stockBadge =
                  health === "out"
                    ? { label: "Agotado", variant: "danger" as const }
                    : health === "low"
                      ? {
                          label: `${stock} u. bajo`,
                          variant: "primary" as const,
                        }
                      : stock !== null
                        ? { label: `${stock} u.`, variant: "success" as const }
                        : { label: "Sin stock", variant: "neutral" as const };

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-2.5 px-4 py-3.5 transition hover:bg-primary-soft/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-ui border border-primary-line bg-primary-soft text-primary">
                        <PackageIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {product.name}
                        </p>
                        <p className="truncate font-mono text-[11px] text-muted">
                          {product.slug} · {product.kind}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <ProductPrice
                        price={price}
                        currency={currency}
                        basePrice={product.pricing?.basePrice}
                        discountAmount={product.pricing?.discountAmount}
                      />
                      <Badge
                        variant={stockBadge.variant}
                        className="shrink-0 px-2 py-0.5 text-[11px]"
                      >
                        {stockBadge.label}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}
