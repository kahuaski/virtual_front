"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  ArrowUpDownIcon,
  CheckCircleIcon,
  PackageIcon,
  RefreshIcon,
  SearchIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  manualMovementReasons,
  manualProductUnitStatuses,
  movementReasonLabels,
  productUnitStatusLabels,
  resolveProductStockStatus,
  useInventoryWorkspace,
} from "@/hooks/inventory/use-inventory-workspace";
import { cn } from "@/lib/ui/cn";
import { iconBoxStyles, type BadgeVariant } from "@/lib/ui/variants";
import type {
  ManualInventoryMovementReason,
  ManualProductUnitStatus,
  ProductStockStatus,
  ProductUnitStatus,
} from "@/types/api";

const unitStatusBadges: Record<ProductUnitStatus, BadgeVariant> = {
  AVAILABLE: "success",
  RESERVED: "accent",
  SOLD: "primary",
  DAMAGED: "danger",
  RETURNED: "neutral",
};

const stockStatusBadges: Record<
  ProductStockStatus,
  { label: string; variant: BadgeVariant }
> = {
  IN_STOCK: { label: "En stock", variant: "success" },
  LOW: { label: "Stock bajo", variant: "accent" },
  OUT_OF_STOCK: { label: "Agotado", variant: "danger" },
};

export function InventoryWorkspace() {
  const {
    isSuperAdmin,
    canWriteCatalog,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    items,
    filteredItems,
    loading,
    error,
    page,
    totalPages,
    stats,
    search,
    setSearch,
    stockFilter,
    setStockFilter,
    selectedProduct,
    selectProduct,
    clearSelection,
    movements,
    movementsError,
    movementReason,
    setMovementReason,
    movementQuantity,
    setMovementQuantity,
    minStockInput,
    setMinStockInput,
    maxStockInput,
    setMaxStockInput,
    submittingMovement,
    savingLimits,
    handleRecordMovement,
    handleSaveLimits,
    units,
    unitsError,
    unitCodeInput,
    setUnitCodeInput,
    unitPriceInput,
    setUnitPriceInput,
    unitCurrencyInput,
    setUnitCurrencyInput,
    creatingUnit,
    updatingUnitId,
    handleCreateUnit,
    handleTransitionUnitStatus,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useInventoryWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Inventario, Stock y Kardex
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Control de stock físico, reservas en órdenes pendientes, límites
            mínimo/máximo y movimientos auditables por producto.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar inventario por empresa"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-52"
            >
              <option value="">Todas las empresas</option>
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
            disabled={loading}
            className="w-full sm:w-auto"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Productos"
          value={stats.totalProducts}
          tone="primary"
          icon={<PackageIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Stock físico (pág.)"
          value={stats.physicalTotal}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Disponible venta"
          value={stats.availableTotal}
          tone="accent"
          icon={<ArrowUpDownIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Bajo / Agotado"
          value={stats.criticalCount}
          tone={stats.criticalCount > 0 ? "danger" : "primary"}
          icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      <Card padding="none" className="p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              tone="default"
              value={search}
              enterKeyHint="search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar producto por nombre o slug…"
              aria-label="Buscar en inventario"
              className="pl-9"
            />
          </div>

          <Select
            tone="default"
            controlSize="sm"
            aria-label="Filtrar por estado de stock"
            value={stockFilter}
            onChange={(event) =>
              setStockFilter(event.target.value as "ALL" | ProductStockStatus)
            }
            className="w-full sm:w-48"
          >
            <option value="ALL">Todos los estados</option>
            <option value="IN_STOCK">En stock</option>
            <option value="LOW">Stock bajo</option>
            <option value="OUT_OF_STOCK">Agotados</option>
          </Select>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className={cn(selectedProduct ? "lg:col-span-7" : "lg:col-span-12")}
        >
          {loading ? (
            <StateCard message="Cargando inventario…" role="status" />
          ) : error ? (
            <StateCard tone="danger" message={error} role="alert" />
          ) : items.length === 0 ? (
            <StateCard message="No hay productos en este inventario." />
          ) : (
            <Card padding="none" className="overflow-hidden">
              <div className="md:overflow-x-auto">
                <table className="block w-full border-collapse text-left md:table">
                  <thead className="hidden md:table-header-group">
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3">Producto</th>
                      <th className="px-4 py-3 text-right">Físico</th>
                      <th className="px-4 py-3 text-right">Pendiente</th>
                      <th className="px-4 py-3 text-right">Disponible</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-line md:table-row-group">
                    {filteredItems.map((product) => {
                      const stockStatus = resolveProductStockStatus(product);
                      const badge = stockStatusBadges[stockStatus];
                      const physical =
                        product.availability?.physicalStock ??
                        product.inventory?.stock ??
                        null;
                      const pending =
                        product.availability?.pendingQuantity ?? 0;
                      const available =
                        product.availability?.availableToSell ??
                        product.inventory?.stock ??
                        0;
                      const minStock =
                        product.availability?.minStock ??
                        product.inventory?.minStock ??
                        0;
                      const maxStock =
                        product.availability?.maxStock ??
                        product.inventory?.maxStock ??
                        null;
                      const isSelected = selectedProduct?.id === product.id;

                      return (
                        <tr
                          key={product.id}
                          className={cn(
                            "block p-4 transition-colors duration-150 md:table-row md:p-0 md:hover:bg-primary-soft/30",
                            isSelected ? "bg-primary-soft/35" : "bg-surface",
                          )}
                        >
                          <td className="block md:table-cell md:px-4 md:py-3.5">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {product.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-muted">
                              {product.slug} · {product.kind}
                              {product.kind === "STOCK"
                                ? ` · min ${minStock}${maxStock !== null ? ` / max ${maxStock}` : ""}`
                                : ""}
                            </p>
                          </td>

                          <td className="mt-2 flex items-center justify-between text-xs tabular-nums md:mt-0 md:table-cell md:px-4 md:py-3.5 md:text-right md:text-sm">
                            <span className="font-semibold text-muted uppercase md:hidden">
                              Físico
                            </span>
                            <span className="font-semibold text-foreground">
                              {physical !== null ? physical : "—"}
                            </span>
                          </td>

                          <td className="mt-1 flex items-center justify-between text-xs tabular-nums md:mt-0 md:table-cell md:px-4 md:py-3.5 md:text-right md:text-sm">
                            <span className="font-semibold text-muted uppercase md:hidden">
                              Pendiente
                            </span>
                            <span className="text-muted">{pending}</span>
                          </td>

                          <td className="mt-1 flex items-center justify-between text-xs tabular-nums md:mt-0 md:table-cell md:px-4 md:py-3.5 md:text-right md:text-sm">
                            <span className="font-semibold text-muted uppercase md:hidden">
                              Disponible
                            </span>
                            <span className="font-bold text-primary-strong">
                              {available}
                            </span>
                          </td>

                          <td className="mt-2 flex items-center justify-between md:mt-0 md:table-cell md:px-4 md:py-3.5">
                            <span className="text-xs font-semibold text-muted uppercase md:hidden">
                              Estado
                            </span>
                            <Badge variant={badge.variant} size="sm">
                              {badge.label}
                            </Badge>
                          </td>

                          <td className="mt-3 block md:mt-0 md:table-cell md:px-4 md:py-3.5 md:text-right">
                            <Button
                              variant={isSelected ? "primary" : "outline"}
                              size="sm"
                              onClick={() => selectProduct(product)}
                              className="w-full md:w-auto"
                            >
                              {product.kind === "STOCK"
                                ? "Gestionar"
                                : "Detalle"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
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
          )}
        </div>

        {selectedProduct ? (
          <div className="space-y-4 lg:col-span-5">
            <Card padding="none" className="overflow-hidden">
              <div className="flex items-start justify-between gap-3 border-b border-line bg-primary-soft/25 px-4 py-3.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={iconBoxStyles({ tone: "primary", size: "sm" })}
                  >
                    <ArrowUpDownIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-sans text-sm font-bold text-foreground">
                      {selectedProduct.name}
                    </h2>
                    <p className="font-mono text-[11px] text-muted">
                      {selectedProduct.kind} · {selectedProduct.slug}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearSelection}
                  aria-label="Cerrar panel de stock"
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-5 p-4 sm:p-5">
                {selectedProduct.kind === "UNIQUE" ? (
                  <div className="space-y-4 text-sm">
                    <p className="text-xs leading-5 text-muted">
                      Producto seriado (`UNIQUE`): administra sus unidades
                      físicas individuales y transiciones manuales de estado.
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                      <div className="rounded-ui border border-line p-2.5">
                        <p className="text-[10px] font-semibold text-muted uppercase">
                          Disponibles
                        </p>
                        <p className="mt-1 text-lg font-bold text-success">
                          {selectedProduct.availability?.availableUnits ?? 0}
                        </p>
                      </div>
                      <div className="rounded-ui border border-line p-2.5">
                        <p className="text-[10px] font-semibold text-muted uppercase">
                          Reservadas
                        </p>
                        <p className="mt-1 text-lg font-bold text-accent-strong">
                          {selectedProduct.availability?.reservedUnits ?? 0}
                        </p>
                      </div>
                      <div className="rounded-ui border border-line p-2.5">
                        <p className="text-[10px] font-semibold text-muted uppercase">
                          Vendidas
                        </p>
                        <p className="mt-1 text-lg font-bold text-foreground">
                          {selectedProduct.availability?.soldUnits ?? 0}
                        </p>
                      </div>
                    </div>

                    {canWriteCatalog ? (
                      <div className="space-y-3 border-t border-line pt-4">
                        <p className="text-xs font-semibold tracking-wider text-primary-strong uppercase">
                          Registrar nueva unidad física
                        </p>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          <div className="sm:col-span-3">
                            <Label htmlFor="unit-code-input" size="xs">
                              Código / Serie
                            </Label>
                            <Input
                              id="unit-code-input"
                              controlSize="sm"
                              placeholder="SKU-UNIQ-001"
                              value={unitCodeInput}
                              disabled={creatingUnit}
                              onChange={(event) =>
                                setUnitCodeInput(event.target.value)
                              }
                              className="mt-1"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <Label htmlFor="unit-price-input" size="xs">
                              Precio unitario
                            </Label>
                            <Input
                              id="unit-price-input"
                              controlSize="sm"
                              placeholder="120.00"
                              value={unitPriceInput}
                              disabled={creatingUnit}
                              onChange={(event) =>
                                setUnitPriceInput(event.target.value)
                              }
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label htmlFor="unit-currency-input" size="xs">
                              Divisa
                            </Label>
                            <Input
                              id="unit-currency-input"
                              controlSize="sm"
                              maxLength={3}
                              value={unitCurrencyInput}
                              disabled={creatingUnit}
                              onChange={(event) =>
                                setUnitCurrencyInput(
                                  event.target.value.toUpperCase(),
                                )
                              }
                              className="mt-1"
                            />
                          </div>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          disabled={creatingUnit}
                          onClick={handleCreateUnit}
                        >
                          {creatingUnit
                            ? "Creando unidad…"
                            : "Agregar unidad física"}
                        </Button>
                      </div>
                    ) : null}

                    <div className="space-y-2.5 border-t border-line pt-4">
                      <p className="text-xs font-semibold tracking-wider text-muted uppercase">
                        Unidades registradas ({units.length})
                      </p>
                      {unitsError ? (
                        <p role="alert" className="text-xs text-danger">
                          {unitsError}
                        </p>
                      ) : units.length === 0 ? (
                        <p className="text-xs text-muted">
                          Aún no hay unidades físicas creadas para este
                          producto.
                        </p>
                      ) : (
                        <ul className="divide-y divide-line rounded-ui border border-line">
                          {units.map((unit) => {
                            const canTransition =
                              canWriteCatalog &&
                              unit.status !== "RESERVED" &&
                              unit.status !== "SOLD";

                            return (
                              <li
                                key={unit.id}
                                className="flex flex-col gap-2 px-3 py-2.5 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="truncate font-mono font-bold text-foreground">
                                      {unit.code}
                                    </p>
                                    <p className="text-[11px] text-muted tabular-nums">
                                      {unit.currency} {unit.unitPriceAmount}
                                    </p>
                                  </div>
                                  <Badge
                                    variant={unitStatusBadges[unit.status]}
                                    size="sm"
                                  >
                                    {productUnitStatusLabels[unit.status]}
                                  </Badge>
                                </div>

                                {canTransition ? (
                                  <div className="flex flex-wrap gap-1.5">
                                    {manualProductUnitStatuses.map(
                                      (nextStatus) => (
                                        <Button
                                          key={nextStatus}
                                          variant={
                                            unit.status === nextStatus
                                              ? "primary"
                                              : "outline"
                                          }
                                          size="sm"
                                          disabled={
                                            unit.status === nextStatus ||
                                            updatingUnitId === unit.id
                                          }
                                          onClick={() =>
                                            handleTransitionUnitStatus(
                                              unit,
                                              nextStatus as ManualProductUnitStatus,
                                            )
                                          }
                                        >
                                          {productUnitStatusLabels[nextStatus]}
                                        </Button>
                                      ),
                                    )}
                                  </div>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    {canWriteCatalog ? (
                      <>
                        <div className="space-y-3">
                          <p className="text-xs font-semibold tracking-wider text-primary-strong uppercase">
                            Registrar movimiento de Kardex
                          </p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <Label htmlFor="movement-reason" size="xs">
                                Motivo
                              </Label>
                              <Select
                                id="movement-reason"
                                controlSize="sm"
                                value={movementReason}
                                disabled={submittingMovement}
                                onChange={(event) =>
                                  setMovementReason(
                                    event.target
                                      .value as ManualInventoryMovementReason,
                                  )
                                }
                                className="mt-1.5"
                              >
                                {manualMovementReasons.map((reason) => (
                                  <option key={reason} value={reason}>
                                    {movementReasonLabels[reason]}
                                  </option>
                                ))}
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="movement-qty" size="xs">
                                Cantidad
                              </Label>
                              <Input
                                id="movement-qty"
                                type="number"
                                min={1}
                                step={1}
                                inputMode="numeric"
                                controlSize="sm"
                                value={movementQuantity}
                                disabled={submittingMovement}
                                onChange={(event) =>
                                  setMovementQuantity(event.target.value)
                                }
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                          <Button
                            variant="primary"
                            size="sm"
                            fullWidth
                            disabled={submittingMovement}
                            onClick={handleRecordMovement}
                          >
                            {submittingMovement
                              ? "Registrando…"
                              : "Registrar movimiento"}
                          </Button>
                        </div>

                        <div className="space-y-3 border-t border-line pt-4">
                          <p className="text-xs font-semibold tracking-wider text-primary-strong uppercase">
                            Límites de alerta (min / max)
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="min-stock-input" size="xs">
                                Stock mínimo
                              </Label>
                              <Input
                                id="min-stock-input"
                                type="number"
                                min={0}
                                inputMode="numeric"
                                controlSize="sm"
                                value={minStockInput}
                                disabled={savingLimits}
                                onChange={(event) =>
                                  setMinStockInput(event.target.value)
                                }
                                className="mt-1.5"
                              />
                            </div>
                            <div>
                              <Label htmlFor="max-stock-input" size="xs">
                                Stock máximo
                              </Label>
                              <Input
                                id="max-stock-input"
                                type="number"
                                min={0}
                                inputMode="numeric"
                                controlSize="sm"
                                placeholder="Sin límite"
                                value={maxStockInput}
                                disabled={savingLimits}
                                onChange={(event) =>
                                  setMaxStockInput(event.target.value)
                                }
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            fullWidth
                            disabled={savingLimits}
                            onClick={handleSaveLimits}
                          >
                            {savingLimits
                              ? "Guardando límites…"
                              : "Guardar límites"}
                          </Button>
                        </div>
                      </>
                    ) : null}

                    <div className="space-y-2.5 border-t border-line pt-4">
                      <p className="text-xs font-semibold tracking-wider text-muted uppercase">
                        Últimos movimientos
                      </p>
                      {movementsError ? (
                        <p role="alert" className="text-xs text-danger">
                          {movementsError}
                        </p>
                      ) : movements.length === 0 ? (
                        <p className="text-xs text-muted">
                          Aún no hay movimientos registrados para este producto.
                        </p>
                      ) : (
                        <ul className="divide-y divide-line rounded-ui border border-line">
                          {movements.map((movement) => {
                            const positive = movement.quantity > 0;
                            return (
                              <li
                                key={movement.id}
                                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">
                                    {movementReasonLabels[movement.reason]}
                                  </p>
                                  <p className="text-[11px] text-muted">
                                    {new Date(
                                      movement.createdAt,
                                    ).toLocaleString("es-EC")}
                                  </p>
                                </div>
                                <Badge
                                  variant={positive ? "success" : "danger"}
                                  size="sm"
                                  className="tabular-nums"
                                >
                                  {positive
                                    ? `+${movement.quantity}`
                                    : movement.quantity}
                                </Badge>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </section>
  );
}
