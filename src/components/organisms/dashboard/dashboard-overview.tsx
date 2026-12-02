"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  ArrowUpDownIcon,
  BarChartIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  KeyIcon,
  PackageIcon,
  RefreshIcon,
  ShieldIcon,
  SparklesIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { KpiCard } from "@/components/molecules/kpi-card";
import { ProductPrice } from "@/components/molecules/product-price";
import { authStatusLabels } from "@/components/molecules/status-badge";
import { getStockHealth } from "@/components/molecules/stock-bar";
import {
  useDashboardOverview,
  type DashboardQuickLink,
} from "@/hooks/dashboard/use-dashboard-overview";
import {
  cardStyles,
  iconBoxStyles,
  surfacePanelStyles,
} from "@/lib/ui/variants";

const quickLinkIcons: Record<DashboardQuickLink["icon"], React.ReactNode> = {
  catalog: <PackageIcon className="h-5 w-5" />,
  inventory: <ArrowUpDownIcon className="h-5 w-5" />,
  orders: <ClipboardListIcon className="h-5 w-5" />,
  reports: <BarChartIcon className="h-5 w-5" />,
  users: <UsersIcon className="h-5 w-5" />,
  roles: <KeyIcon className="h-5 w-5" />,
};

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
      <div
        className={surfacePanelStyles({
          tone: "ink",
          className: "relative overflow-hidden",
        })}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 hidden h-56 w-56 rounded-full bg-accent/15 blur-3xl sm:block"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-primary-foreground/10 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary-foreground">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-success"
              />
              Panel administrativo
            </span>
            <span className="rounded-ui border border-primary-foreground/15 bg-primary-foreground/10 px-2 py-0.5 text-[11px] font-medium text-primary-foreground/85">
              {authStatusLabels[status]}
            </span>
          </div>
          <span className="font-mono text-[11px] text-primary-foreground/65">
            Alcance: {tenantDisplay}
          </span>
        </div>

        <div className="relative flex flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:p-7">
          <div className="min-w-0">
            <h1
              id="dashboard-resumen"
              className="font-display text-3xl tracking-tight text-primary-foreground sm:text-4xl"
            >
              Bienvenido, {displayName}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-primary-foreground/70">
              Operando como{" "}
              <span className="font-semibold text-primary-foreground">
                {user?.role ?? "—"}
              </span>{" "}
              en{" "}
              <span className="font-semibold text-primary-foreground">
                {tenantDisplay}
              </span>
              {user?.email ? (
                <>
                  {" "}
                  ·{" "}
                  <span className="break-all text-primary-foreground/90">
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
              variant="inverse"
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
      </div>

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
            <Badge variant="primary" size="sm">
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
                    className={cardStyles({
                      tone: "default",
                      padding: "sm",
                      interactive: true,
                      className:
                        "group flex items-start justify-between gap-3 shadow-none",
                    })}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={iconBoxStyles({
                          tone: "primary",
                          size: "lg",
                          className:
                            "transition-colors duration-150 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground",
                        })}
                      >
                        {quickLinkIcons[item.icon]}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wider text-accent-strong uppercase">
                          {item.eyebrow}
                        </p>
                        <h3 className="mt-0.5 font-sans text-base font-bold text-foreground transition-colors duration-150 group-hover:text-primary">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-muted transition-[transform,color] duration-150 ease-[var(--ease-out-ui)] group-hover:translate-x-0.5 group-hover:text-primary" />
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
                className="inline-flex items-center gap-1 rounded-ui px-2 py-1 text-xs font-semibold text-primary transition-colors duration-150 hover:bg-primary-soft/60 hover:text-primary-strong"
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
                const primaryImage =
                  product.images.find((image) => image.isPrimary) ??
                  product.images[0];

                const stockBadge =
                  health === "out"
                    ? { label: "Agotado", variant: "danger" as const }
                    : health === "low"
                      ? {
                          label: `${stock} u. bajo`,
                          variant: "accent" as const,
                        }
                      : stock !== null
                        ? { label: `${stock} u.`, variant: "success" as const }
                        : { label: "Sin stock", variant: "neutral" as const };

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-2.5 px-4 py-3.5 transition-colors duration-150 hover:bg-primary-soft/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={iconBoxStyles({
                          tone: "primary",
                          size: "lg",
                          className: "overflow-hidden",
                        })}
                      >
                        {primaryImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={primaryImage.url}
                            alt={primaryImage.altText ?? product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <PackageIcon className="h-4 w-4" />
                        )}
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

                    <div className="flex items-center justify-between gap-3 tabular-nums sm:justify-end">
                      <ProductPrice
                        price={price}
                        currency={currency}
                        basePrice={product.pricing?.basePrice}
                        discountAmount={product.pricing?.discountAmount}
                      />
                      <Badge variant={stockBadge.variant} size="sm">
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
