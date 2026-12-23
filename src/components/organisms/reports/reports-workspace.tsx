"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  ArrowUpDownIcon,
  BarChartIcon,
  BellIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  PackageIcon,
  RefreshIcon,
  SparklesIcon,
  TagIcon,
} from "@/components/atoms/icons";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import { movementReasonLabels } from "@/hooks/inventory/use-inventory-workspace";
import {
  useReportsWorkspace,
  type ReportsTab,
} from "@/hooks/reports/use-reports-workspace";
import type { InventoryMovementReason, SalesReportGroupBy } from "@/types/api";

const reportTabs: { id: ReportsTab; label: string }[] = [
  { id: "sales", label: "Ventas" },
  { id: "inventory", label: "Valoración de inventario" },
  { id: "movements", label: "Kardex global" },
  { id: "promotions", label: "Insights de promociones" },
];

const allMovementReasons: InventoryMovementReason[] = [
  "INITIAL",
  "RESTOCK",
  "ADJUSTMENT_IN",
  "ADJUSTMENT_OUT",
  "SALE",
  "SALE_CANCELLATION",
  "DAMAGE",
  "RETURN",
];

export function ReportsWorkspace() {
  const {
    isSuperAdmin,
    tenants,
    tenantsLoaded,
    selectedTenantId,
    setSelectedTenantId,
    waitingForSuperAdminTenant,
    activeTab,
    changeTab,
    salesGroupBy,
    setSalesGroupBy,
    movementReasonFilter,
    setMovementReasonFilter,
    loading,
    error,
    salesReport,
    inventoryReport,
    movementsReport,
    promotionsInsights,
    insightsDays,
    setInsightsDays,
    notifyingInsights,
    handleNotifyPromotionsInsights,
    page,
    totalPages,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useReportsWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Reportes Operativos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Ingresos netos, valoración del stock y Kardex consolidado calculados
            directamente por la API.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Empresa para reportes"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-56"
            >
              <option value="">
                {tenantsLoaded
                  ? "Selecciona una empresa"
                  : "Cargando empresas…"}
              </option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.slug})
                </option>
              ))}
            </Select>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading || waitingForSuperAdminTenant}
            className="w-full sm:w-auto"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Secciones de reportes"
          className="flex flex-wrap gap-2"
        >
          {reportTabs.map((tab) => (
            <Button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              variant={activeTab === tab.id ? "primary" : "outline"}
              size="sm"
              onClick={() => changeTab(tab.id)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {activeTab === "sales" ? (
          <Select
            tone="default"
            controlSize="sm"
            aria-label="Agrupar reporte de ventas"
            value={salesGroupBy}
            onChange={(event) =>
              setSalesGroupBy(event.target.value as SalesReportGroupBy)
            }
            className="w-full sm:w-44"
          >
            <option value="day">Agrupar por día</option>
            <option value="product">Agrupar por producto</option>
          </Select>
        ) : activeTab === "movements" ? (
          <Select
            tone="default"
            controlSize="sm"
            aria-label="Filtrar Kardex por motivo"
            value={movementReasonFilter}
            onChange={(event) =>
              setMovementReasonFilter(
                event.target.value as "ALL" | InventoryMovementReason,
              )
            }
            className="w-full sm:w-56"
          >
            <option value="ALL">Todos los motivos</option>
            {allMovementReasons.map((reason) => (
              <option key={reason} value={reason}>
                {movementReasonLabels[reason]}
              </option>
            ))}
          </Select>
        ) : activeTab === "promotions" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Periodo de análisis en días"
              value={String(insightsDays)}
              onChange={(event) =>
                setInsightsDays(Number(event.target.value) || 30)
              }
              className="w-40"
            >
              <option value="7">Últimos 7 días</option>
              <option value="15">Últimos 15 días</option>
              <option value="30">Últimos 30 días</option>
              <option value="60">Últimos 60 días</option>
              <option value="90">Últimos 90 días</option>
            </Select>
            <Button
              variant="secondary"
              size="sm"
              disabled={notifyingInsights || waitingForSuperAdminTenant}
              onClick={handleNotifyPromotionsInsights}
            >
              <BellIcon className="h-3.5 w-3.5" />
              {notifyingInsights
                ? "Notificando…"
                : "Notificar oportunidades (SSE)"}
            </Button>
          </div>
        ) : null}
      </div>

      {waitingForSuperAdminTenant ? (
        <StateCard
          tone="primary"
          title="Selecciona una empresa"
          message="Los reportes se calculan por empresa. Selecciona una arriba para consultar las métricas."
        />
      ) : loading ? (
        <StateCard message="Cargando reporte…" role="status" />
      ) : error ? (
        <StateCard tone="danger" message={error} role="alert" />
      ) : activeTab === "sales" && salesReport ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <KpiCard
              label="Ingresos netos"
              value={`${salesReport.summary.netRevenue} ${salesReport.summary.currency ?? ""}`.trim()}
              tone="primary"
              icon={<BarChartIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Ticket promedio"
              value={`${salesReport.summary.averageTicket} ${salesReport.summary.currency ?? ""}`.trim()}
              tone="success"
              icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Órdenes / Unid."
              value={`${salesReport.summary.ordersCount} / ${salesReport.summary.unitsSold}`}
              tone="accent"
              icon={<ClipboardListIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Pendientes / Canc."
              value={`${salesReport.summary.pendingOrdersCount} / ${salesReport.summary.cancelledOrdersCount}`}
              tone={
                salesReport.summary.cancelledOrdersCount > 0
                  ? "danger"
                  : "primary"
              }
              icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
          </div>

          <Card padding="none" className="overflow-hidden">
            {salesReport.items.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted">
                No hay ventas registradas en este periodo.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3">
                        {salesGroupBy === "product" ? "Producto" : "Fecha"}
                      </th>
                      <th className="px-4 py-3 text-right">Órdenes</th>
                      <th className="px-4 py-3 text-right">Unidades</th>
                      <th className="px-4 py-3 text-right">Descuentos</th>
                      <th className="px-4 py-3 text-right">Neto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line tabular-nums">
                    {salesReport.items.map((row) => (
                      <tr
                        key={`${row.bucket}-${row.productId ?? "all"}`}
                        className="transition-colors duration-150 hover:bg-primary-soft/25"
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          {row.productName ?? row.bucket}
                        </td>
                        <td className="px-4 py-3 text-right text-muted">
                          {row.ordersCount}
                        </td>
                        <td className="px-4 py-3 text-right text-muted">
                          {row.unitsSold}
                        </td>
                        <td className="px-4 py-3 text-right text-accent-strong">
                          -{row.discounts}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-primary-strong">
                          {row.netRevenue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="border-t border-line px-4 py-3.5">
              <Pagination
                page={page}
                totalPages={totalPages}
                onPrevious={goToPreviousPage}
                onNext={goToNextPage}
              />
            </div>
          </Card>
        </div>
      ) : activeTab === "inventory" && inventoryReport ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <KpiCard
              label="Valoración total"
              value={`${inventoryReport.inventoryValueAtPrice} ${inventoryReport.currency ?? ""}`.trim()}
              tone="primary"
              icon={<BarChartIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Stock físico"
              value={inventoryReport.totalPhysicalStock}
              tone="success"
              icon={<PackageIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Disponible venta"
              value={inventoryReport.totalAvailableToSell}
              tone="accent"
              icon={<ArrowUpDownIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Agotados"
              value={inventoryReport.outOfStockCount}
              tone={inventoryReport.outOfStockCount > 0 ? "danger" : "primary"}
              icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
          </div>

          <Card padding="sm" className="space-y-3">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">
              Unidades seriadas (UNIQUE) por estado
            </p>
            <div className="grid grid-cols-2 gap-2 text-center tabular-nums sm:grid-cols-5">
              {(
                [
                  ["AVAILABLE", "Disponibles", "text-success"],
                  ["RESERVED", "Reservadas", "text-accent-strong"],
                  ["SOLD", "Vendidas", "text-primary-strong"],
                  ["DAMAGED", "Dañadas", "text-danger"],
                  ["RETURNED", "Devueltas", "text-muted"],
                ] as const
              ).map(([key, label, colorClass]) => (
                <div
                  key={key}
                  className="rounded-ui border border-line bg-surface p-2.5"
                >
                  <p className="text-[10px] font-semibold text-muted uppercase">
                    {label}
                  </p>
                  <p className={`mt-1 text-lg font-bold ${colorClass}`}>
                    {inventoryReport.unitsByStatus[key]}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3 text-right">Físico</th>
                    <th className="px-4 py-3 text-right">Disponible</th>
                    <th className="px-4 py-3 text-right">Precio unit.</th>
                    <th className="px-4 py-3 text-right">Valor stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {inventoryReport.stockItems.items.map((item) => (
                    <tr
                      key={item.productId}
                      className="transition-colors duration-150 hover:bg-primary-soft/25"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          {item.slug} · {item.kind}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right text-muted">
                        {item.physicalStock ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-foreground">
                        {item.availableToSell}
                      </td>
                      <td className="px-4 py-3 text-right text-muted">
                        {item.unitPriceAmount
                          ? `${item.unitPriceAmount} ${item.currency ?? ""}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-primary-strong">
                        {item.valueAtPrice}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line px-4 py-3.5">
              <Pagination
                page={page}
                totalPages={totalPages}
                onPrevious={goToPreviousPage}
                onNext={goToNextPage}
              />
            </div>
          </Card>
        </div>
      ) : activeTab === "movements" && movementsReport ? (
        <Card padding="none" className="overflow-hidden">
          {movementsReport.items.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">
              No se encontraron movimientos de inventario para este filtro.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Motivo</th>
                    <th className="px-4 py-3 text-right">Cantidad</th>
                    <th className="px-4 py-3 text-right">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {movementsReport.items.map((movement) => {
                    const positive = movement.quantity > 0;
                    return (
                      <tr
                        key={movement.id}
                        className="transition-colors duration-150 hover:bg-primary-soft/25"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">
                            {movement.productName}
                          </p>
                          <p className="font-mono text-[11px] text-muted">
                            {movement.productSlug}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-foreground">
                          {movementReasonLabels[movement.reason]}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Badge
                            variant={positive ? "success" : "danger"}
                            size="sm"
                          >
                            {positive
                              ? `+${movement.quantity}`
                              : movement.quantity}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-muted">
                          {new Date(movement.createdAt).toLocaleString("es-EC")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-line px-4 py-3.5">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          </div>
        </Card>
      ) : activeTab === "promotions" && promotionsInsights ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            <KpiCard
              label={`Estancados (${promotionsInsights.periodDays}d)`}
              value={promotionsInsights.stagnantProducts.length}
              tone={
                promotionsInsights.stagnantProducts.length > 0
                  ? "accent"
                  : "primary"
              }
              icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Más vendidos"
              value={promotionsInsights.bestSellers.length}
              tone="success"
              icon={<SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
            <KpiCard
              label="Ofertas evaluadas"
              value={promotionsInsights.offerPerformance.length}
              tone="primary"
              icon={<BarChartIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card padding="md" className="space-y-3">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Productos estancados
                </h2>
                <p className="text-xs text-muted">
                  Stock disponible con baja rotación en los últimos{" "}
                  {promotionsInsights.periodDays} días.
                </p>
              </div>
              {promotionsInsights.stagnantProducts.length === 0 ? (
                <p className="text-xs text-muted">
                  No se detectaron productos estancados en este periodo.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {promotionsInsights.stagnantProducts.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          Stock {item.stock} · Vendidos {item.unitsSold}
                        </p>
                      </div>
                      <ButtonLink
                        href={`/catalog/${item.productId}?tab=offers`}
                        variant={
                          item.suggestedAction === "CREATE_OFFER"
                            ? "accent"
                            : "outline"
                        }
                        size="sm"
                      >
                        <TagIcon className="h-3.5 w-3.5" />
                        {item.suggestedAction === "CREATE_OFFER"
                          ? "Crear oferta"
                          : "Monitorear oferta"}
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card padding="md" className="space-y-3">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Más vendidos
                </h2>
                <p className="text-xs text-muted">
                  Productos líderes por volumen e ingreso; destaca los que aún
                  no tienen insignia.
                </p>
              </div>
              {promotionsInsights.bestSellers.length === 0 ? (
                <p className="text-xs text-muted">
                  Aún no hay suficientes ventas en este periodo.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {promotionsInsights.bestSellers.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs tabular-nums"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          {item.unitsSold} u. · Ingreso {item.revenue}
                        </p>
                      </div>
                      <Badge
                        variant={
                          item.suggestedAction === "FEATURE_WITHOUT_DISCOUNT"
                            ? "primary"
                            : "success"
                        }
                        size="sm"
                      >
                        {item.suggestedAction === "FEATURE_WITHOUT_DISCOUNT"
                          ? "Destacar sin dto."
                          : "Destacado"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="font-display text-xl text-foreground">
                Rendimiento de ofertas
              </h2>
            </div>
            {promotionsInsights.offerPerformance.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted">
                No hay ofertas con rendimiento registrado en este periodo.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3">Oferta / Producto</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Cupo</th>
                      <th className="px-4 py-3 text-right">Descuento</th>
                      <th className="px-4 py-3 text-right">Ingreso neto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line tabular-nums">
                    {promotionsInsights.offerPerformance.map((offer) => (
                      <tr
                        key={offer.offerId}
                        className="transition-colors duration-150 hover:bg-primary-soft/25"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">
                            {offer.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2">
                            <span className="text-xs text-muted">
                              {offer.productName}
                            </span>
                            <ButtonLink
                              href={`/catalog/${offer.productId}?tab=offers`}
                              variant="ghost"
                              size="sm"
                              className="h-auto px-1.5 py-0.5 text-[11px]"
                            >
                              Gestionar
                            </ButtonLink>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="primary" size="sm">
                            {offer.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-muted">
                          {offer.maxUnits !== null
                            ? `${offer.totalSoldUnits}/${offer.maxUnits} (rest. ${offer.remainingUnits ?? 0})`
                            : `${offer.unitsSoldInPeriod} u.`}
                        </td>
                        <td className="px-4 py-3 text-right text-accent-strong">
                          -{offer.totalDiscount}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-primary-strong">
                          {offer.netRevenue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      ) : null}
    </section>
  );
}
