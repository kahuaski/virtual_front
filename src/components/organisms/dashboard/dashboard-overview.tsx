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
  ClipboardListIcon,
  CreditCardIcon,
  ImageIcon,
  KeyIcon,
  PackageIcon,
  RefreshIcon,
  ShieldIcon,
  SparklesIcon,
  TrendingUpIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { Select } from "@/components/atoms/select";
import { ActivityHeatmapLevels } from "@/components/molecules/charts/activity-heatmap-levels";
import { WaveAreaChart } from "@/components/molecules/charts/wave-area-chart";
import { KpiCard } from "@/components/molecules/kpi-card";
import { ProductPrice } from "@/components/molecules/product-price";
import { authStatusLabels } from "@/components/molecules/status-badge";
import { getStockHealth } from "@/components/molecules/stock-bar";
import {
  useDashboardOverview,
  type DashboardAnalyticsRangeDays,
  type DashboardQuickLink,
} from "@/hooks/dashboard/use-dashboard-overview";
import {
  cardStyles,
  iconBoxStyles,
  surfacePanelStyles,
} from "@/lib/ui/variants";

const quickLinkIcons: Record<DashboardQuickLink["icon"], React.ReactNode> = {
  catalog: <PackageIcon className="h-5 w-5" />,
  banners: <ImageIcon className="h-5 w-5" />,
  inventory: <ArrowUpDownIcon className="h-5 w-5" />,
  orders: <ClipboardListIcon className="h-5 w-5" />,
  payments: <CreditCardIcon className="h-5 w-5" />,
  analytics: <TrendingUpIcon className="h-5 w-5" />,
  reports: <BarChartIcon className="h-5 w-5" />,
  users: <UsersIcon className="h-5 w-5" />,
  roles: <KeyIcon className="h-5 w-5" />,
};

export function DashboardOverview() {
  const {
    user,
    isSuperAdmin,
    displayName,
    status,
    canReadCatalog,
    canReadReports,
    catalogSnapshot,
    analyticsRangeDays,
    setAnalyticsRangeDays,
    salesWaveState,
    heatmapState,
    heatmapTenants,
    selectedHeatmapTenantId,
    setSelectedHeatmapTenantId,
    waitingForHeatmapTenant,
    selectedHeatmapSlotKey,
    setSelectedHeatmapSlotKey,
    quickLinks,
    refreshing,
    handleRefreshSession,
  } = useDashboardOverview();

  const companyDisplay = user?.tenantId ?? "Todas las empresas";

  return (
    <section
      aria-labelledby="dashboard-resumen"
      className="min-w-0 space-y-5 sm:space-y-6"
    >
      {/* Hero Banner */}
      <div
        className={surfacePanelStyles({
          tone: "ink",
          className: "relative overflow-hidden",
        })}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 hidden h-56 w-56 rounded-full bg-primary/15 blur-3xl sm:block"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-ink-foreground/10 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink-foreground">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-primary"
              />
              Panel administrativo
            </span>
            <span className="rounded-ui border border-ink-foreground/15 bg-ink-foreground/10 px-2 py-0.5 text-[11px] font-medium text-ink-foreground/85">
              {authStatusLabels[status]}
            </span>
          </div>
          <span className="font-mono text-[11px] text-ink-foreground/65">
            Empresa: {companyDisplay}
          </span>
        </div>

        <div className="relative flex flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:p-7">
          <div className="min-w-0">
            <h1
              id="dashboard-resumen"
              className="font-display text-3xl tracking-tight text-ink-foreground sm:text-4xl"
            >
              Bienvenido, {displayName}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-foreground/75">
              Operando como{" "}
              <span className="font-semibold text-primary">
                {user?.role ?? "—"}
              </span>{" "}
              en{" "}
              <span className="font-semibold text-ink-foreground">
                {companyDisplay}
              </span>
              {user?.email ? (
                <>
                  {" "}
                  ·{" "}
                  <span className="break-all text-ink-foreground/90">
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
                Ver Productos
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

      {/* Bento Row 1: Smooth Sales Wave Chart (8 cols) + Stacked KPI Tower (4 cols) */}
      {canReadReports ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
          <Card
            padding="md"
            className="flex flex-col justify-between gap-4 lg:col-span-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <TrendingUpIcon className="h-4 w-4 text-primary-strong" />
                  <h2 className="font-display text-xl text-foreground sm:text-2xl">
                    Ventas de la tienda
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Evolución diaria de ingresos netos en el periodo seleccionado.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isSuperAdmin && heatmapTenants.length > 0 ? (
                  <Select
                    tone="default"
                    controlSize="sm"
                    aria-label="Empresa para mapa de calor"
                    value={selectedHeatmapTenantId}
                    onChange={(event) =>
                      setSelectedHeatmapTenantId(event.target.value)
                    }
                    className="w-full sm:w-44"
                  >
                    {heatmapTenants.map((tenant) => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </option>
                    ))}
                  </Select>
                ) : null}

                <Select
                  tone="default"
                  controlSize="sm"
                  aria-label="Periodo del resumen de ventas"
                  value={String(analyticsRangeDays)}
                  onChange={(event) =>
                    setAnalyticsRangeDays(
                      Number(event.target.value) as DashboardAnalyticsRangeDays,
                    )
                  }
                  className="w-full sm:w-40"
                >
                  <option value="7">Últimos 7 días</option>
                  <option value="30">Últimos 30 días</option>
                  <option value="90">Últimos 90 días</option>
                </Select>
              </div>
            </div>

            {waitingForHeatmapTenant ? (
              <p className="py-10 text-center text-xs text-muted">
                Selecciona una empresa para visualizar su curva de ventas.
              </p>
            ) : salesWaveState.loading ? (
              <p className="py-10 text-center text-xs text-muted" role="status">
                Cargando curva de ventas…
              </p>
            ) : salesWaveState.summary ? (
              <div className="space-y-3">
                <WaveAreaChart
                  series={salesWaveState.summary.series}
                  currency={salesWaveState.summary.currency}
                  ariaLabel="Evolución de ventas de la tienda"
                />
                <p className="border-t border-line pt-3 text-xs leading-5 text-muted tabular-nums">
                  {salesWaveState.summary.narrative}
                </p>
              </div>
            ) : (
              <p className="py-10 text-center text-xs text-muted">
                Aún no hay ventas registradas para graficar en este periodo.
              </p>
            )}
          </Card>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 lg:gap-4">
            <KpiCard
              label="Productos"
              value={canReadCatalog ? catalogSnapshot.total : "—"}
              tone="primary"
              icon={<PackageIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Empresa activa"
              value={companyDisplay}
              tone="success"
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
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <KpiCard
            label="Productos"
            value={canReadCatalog ? catalogSnapshot.total : "—"}
            tone="primary"
            icon={<PackageIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
          />
          <KpiCard
            label="Empresa activa"
            value={companyDisplay}
            tone="success"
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
      )}

      {/* Bento Row 2: Leveled Activity Heatmap (7 cols) + Recent Products (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {canReadReports ? (
          <Card padding="md" className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <BarChartIcon className="h-4 w-4 text-primary-strong" />
                  <h2 className="font-display text-xl text-foreground">
                    Mapa de calor por niveles
                  </h2>
                  <Badge variant="primary" size="sm">
                    {analyticsRangeDays} días
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Niveles de intensidad (N0 a N4) por día y franja de 3 horas.
                </p>
              </div>

              <ButtonLink href="/analytics" variant="outline" size="sm">
                Ver analítica
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>

            {waitingForHeatmapTenant ? (
              <p className="py-4 text-xs text-muted">
                Selecciona una empresa arriba para consultar su mapa de calor
                por niveles.
              </p>
            ) : heatmapState.loading ? (
              <p className="py-4 text-xs text-muted" role="status">
                Cargando niveles de actividad…
              </p>
            ) : heatmapState.error ? (
              <p className="py-4 text-xs font-medium text-danger" role="alert">
                {heatmapState.error}
              </p>
            ) : heatmapState.summary ? (
              <ActivityHeatmapLevels
                summary={heatmapState.summary}
                rangeDays={analyticsRangeDays}
                selectedSlotKey={selectedHeatmapSlotKey}
                onSelectSlot={(slot) => setSelectedHeatmapSlotKey(slot.key)}
              />
            ) : (
              <p className="py-4 text-xs text-muted">
                Aún no hay actividad suficiente registrada para mostrar niveles.
              </p>
            )}
          </Card>
        ) : null}

        <Card
          padding="none"
          className={
            canReadReports
              ? "overflow-hidden lg:col-span-5"
              : "overflow-hidden lg:col-span-12"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="font-display text-xl text-foreground">
                Productos recientes
              </h2>
              <p className="text-xs text-muted">
                Últimos productos sincronizados de tu tienda
              </p>
            </div>
            {canReadCatalog ? (
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1 rounded-ui px-2.5 py-1 text-xs font-semibold text-primary-strong transition-colors duration-150 hover:bg-primary-soft hover:text-foreground"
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
                  Aún no hay productos registrados.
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
                    className="flex flex-col gap-2 px-4 py-3 transition-colors duration-150 hover:bg-primary-soft/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={iconBoxStyles({
                          tone: "primary",
                          size: "md",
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

                    <div className="flex items-center justify-between gap-2.5 tabular-nums sm:justify-end">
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

      {/* Bento Row 3: 3-column Balanced Bento Grid for Enabled Modules */}
      <Card padding="none" className="overflow-hidden">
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
                        size: "md",
                        className:
                          "transition-colors duration-150 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground",
                      })}
                    >
                      {quickLinkIcons[item.icon]}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-wider text-primary-strong uppercase">
                        {item.eyebrow}
                      </p>
                      <h3 className="mt-0.5 font-sans text-sm font-bold text-foreground transition-colors duration-150 group-hover:text-primary-strong">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-muted transition-[transform,color] duration-150 ease-[var(--ease-out-ui)] group-hover:translate-x-0.5 group-hover:text-primary-strong" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm leading-6 text-muted">
              No hay módulos operativos habilitados para tus permisos actuales.
            </p>
          )}
        </div>
      </Card>
    </section>
  );
}
