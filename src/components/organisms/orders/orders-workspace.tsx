"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  FileTextIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  ORDER_ALLOWED_TRANSITIONS,
  orderStatusLabels,
  useOrdersWorkspace,
} from "@/hooks/orders/use-orders-workspace";
import { cn } from "@/lib/ui/cn";
import { iconBoxStyles, type BadgeVariant } from "@/lib/ui/variants";
import type { OrderStatus } from "@/types/api";

const orderStatusVariants: Record<OrderStatus, BadgeVariant> = {
  PENDING: "accent",
  PAID: "primary",
  COMPLETED: "success",
  CANCELLED: "danger",
};

const transitionActionLabels: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Marcar pagada",
  COMPLETED: "Completar orden",
  CANCELLED: "Cancelar orden",
};

export function OrdersWorkspace() {
  const {
    isSuperAdmin,
    canWriteSales,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    items,
    filteredItems,
    loading,
    error,
    page,
    totalPages,
    stats,
    selectedOrder,
    selectOrder,
    clearSelection,
    transitioningId,
    issuingNoteId,
    saleNotesByOrder,
    handleTransitionStatus,
    handleIssueSaleNote,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useOrdersWorkspace();

  const selectedNote = selectedOrder
    ? saleNotesByOrder[selectedOrder.id]
    : undefined;

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Órdenes y Ventas
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Ciclo de vida real de órdenes (`PENDING → PAID → COMPLETED /
            CANCELLED`), efectos automáticos en stock y emisión de notas de
            venta PDF.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar órdenes por empresa"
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
          label="Total órdenes"
          value={stats.total}
          tone="primary"
          icon={<ClipboardListIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Pendientes (pág.)"
          value={stats.pendingCount}
          tone="accent"
          icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Pagadas (pág.)"
          value={stats.paidCount}
          tone="primary"
          icon={<ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Completadas (pág.)"
          value={stats.completedCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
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
              placeholder="Buscar por número de orden o cliente…"
              aria-label="Buscar órdenes"
              className="pl-9"
            />
          </div>

          <Select
            tone="default"
            controlSize="sm"
            aria-label="Filtrar por estado de orden"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "ALL" | OrderStatus)
            }
            className="w-full sm:w-48"
          >
            <option value="ALL">Todos los estados</option>
            <option value="PENDING">Pendientes</option>
            <option value="PAID">Pagadas</option>
            <option value="COMPLETED">Completadas</option>
            <option value="CANCELLED">Canceladas</option>
          </Select>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className={cn(selectedOrder ? "lg:col-span-7" : "lg:col-span-12")}>
          {loading ? (
            <StateCard message="Cargando órdenes…" role="status" />
          ) : error ? (
            <StateCard tone="danger" message={error} role="alert" />
          ) : items.length === 0 ? (
            <StateCard message="No hay órdenes registradas para este filtro." />
          ) : (
            <Card padding="none" className="overflow-hidden">
              <div className="md:overflow-x-auto">
                <table className="block w-full border-collapse text-left md:table">
                  <thead className="hidden md:table-header-group">
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3">Orden</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-line md:table-row-group">
                    {filteredItems.map((order) => {
                      const isSelected = selectedOrder?.id === order.id;

                      return (
                        <tr
                          key={order.id}
                          className={cn(
                            "block p-4 transition-colors duration-150 md:table-row md:p-0 md:hover:bg-primary-soft/30",
                            isSelected ? "bg-primary-soft/35" : "bg-surface",
                          )}
                        >
                          <td className="block md:table-cell md:px-4 md:py-3.5">
                            <p className="font-mono text-sm font-bold text-foreground">
                              {order.number}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted">
                              {order.items.length} ítem(s) ·{" "}
                              {new Date(order.createdAt).toLocaleDateString(
                                "es-EC",
                              )}
                            </p>
                          </td>

                          <td className="mt-2 block md:mt-0 md:table-cell md:px-4 md:py-3.5">
                            <p className="truncate text-sm font-medium text-foreground">
                              {order.customer.name ?? "Sin nombre"}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {order.customer.email ??
                                order.customer.phone ??
                                "—"}
                            </p>
                          </td>

                          <td className="mt-2 flex items-center justify-between tabular-nums md:mt-0 md:table-cell md:px-4 md:py-3.5 md:text-right">
                            <span className="text-xs font-semibold text-muted uppercase md:hidden">
                              Total
                            </span>
                            <span className="text-sm font-bold text-foreground">
                              {order.total} {order.currency}
                            </span>
                          </td>

                          <td className="mt-2 flex items-center justify-between md:mt-0 md:table-cell md:px-4 md:py-3.5">
                            <span className="text-xs font-semibold text-muted uppercase md:hidden">
                              Estado
                            </span>
                            <Badge
                              variant={orderStatusVariants[order.status]}
                              size="sm"
                            >
                              {orderStatusLabels[order.status]}
                            </Badge>
                          </td>

                          <td className="mt-3 block md:mt-0 md:table-cell md:px-4 md:py-3.5 md:text-right">
                            <Button
                              variant={isSelected ? "primary" : "outline"}
                              size="sm"
                              onClick={() => selectOrder(order.id)}
                              className="w-full md:w-auto"
                            >
                              Gestionar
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

        {selectedOrder ? (
          <div className="lg:col-span-5">
            <Card padding="none" className="overflow-hidden">
              <div className="flex items-start justify-between gap-3 border-b border-line bg-primary-soft/25 px-4 py-3.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={iconBoxStyles({ tone: "primary", size: "sm" })}
                  >
                    <ClipboardListIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-mono text-sm font-bold text-foreground">
                      {selectedOrder.number}
                    </h2>
                    <div className="mt-1">
                      <Badge
                        variant={orderStatusVariants[selectedOrder.status]}
                        size="sm"
                      >
                        {orderStatusLabels[selectedOrder.status]}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearSelection}
                  aria-label="Cerrar detalle de orden"
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="rounded-ui border border-line bg-surface p-3 text-xs">
                  <p className="font-semibold tracking-wider text-muted uppercase">
                    Datos del cliente y entrega
                  </p>
                  <p className="mt-1.5 font-semibold text-foreground">
                    {selectedOrder.customer.name ?? "Sin nombre registrado"}
                  </p>
                  <p className="mt-0.5 text-muted">
                    {selectedOrder.customer.email ?? "Sin email"} ·{" "}
                    {selectedOrder.customer.phone ?? "Sin teléfono"}
                  </p>
                  <p className="mt-1 text-muted">
                    Dirección:{" "}
                    <span className="text-foreground">
                      {selectedOrder.customer.address ?? "No especificada"}
                    </span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wider text-muted uppercase">
                    Ítems ({selectedOrder.items.length})
                  </p>
                  <ul className="mt-2 divide-y divide-line rounded-ui border border-line">
                    {selectedOrder.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-foreground">
                            {item.productId}
                          </p>
                          <p className="text-[11px] text-muted tabular-nums">
                            {item.quantity} × {item.unitPrice}{" "}
                            {selectedOrder.currency}
                            {Number(item.discountAmount) > 0
                              ? ` · desc. -${item.discountAmount}`
                              : ""}
                          </p>
                          {item.productVariantId ? (
                            <p className="mt-0.5 truncate font-mono text-[10px] text-primary-strong">
                              Variante: {item.productVariantId}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {item.productVariantId ? (
                            <Badge variant="primary" size="sm">
                              VARIANTE
                            </Badge>
                          ) : null}
                          {item.productUnitId ? (
                            <Badge variant="neutral" size="sm">
                              UNIQUE
                            </Badge>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="space-y-1.5 border-t border-line pt-3 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <dt className="text-muted">Subtotal</dt>
                    <dd className="font-medium text-foreground">
                      {selectedOrder.subtotal} {selectedOrder.currency}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Descuento</dt>
                    <dd className="font-medium text-accent-strong">
                      -{selectedOrder.discountAmount} {selectedOrder.currency}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-sm font-bold">
                    <dt className="text-foreground">Total</dt>
                    <dd className="text-primary-strong">
                      {selectedOrder.total} {selectedOrder.currency}
                    </dd>
                  </div>
                </dl>

                {canWriteSales &&
                ORDER_ALLOWED_TRANSITIONS[selectedOrder.status].length > 0 ? (
                  <div className="space-y-2 border-t border-line pt-4">
                    <p className="text-xs font-semibold tracking-wider text-primary-strong uppercase">
                      Cambiar estado de la orden
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      {ORDER_ALLOWED_TRANSITIONS[selectedOrder.status].map(
                        (nextStatus) => (
                          <Button
                            key={nextStatus}
                            variant={
                              nextStatus === "CANCELLED" ? "outline" : "primary"
                            }
                            size="sm"
                            fullWidth
                            disabled={transitioningId === selectedOrder.id}
                            onClick={() =>
                              handleTransitionStatus(selectedOrder, nextStatus)
                            }
                          >
                            {transitioningId === selectedOrder.id
                              ? "Actualizando…"
                              : transitionActionLabels[nextStatus]}
                          </Button>
                        ),
                      )}
                    </div>
                  </div>
                ) : null}

                {selectedOrder.status === "COMPLETED" && canWriteSales ? (
                  <div className="space-y-2 border-t border-line pt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      disabled={issuingNoteId === selectedOrder.id}
                      onClick={() => handleIssueSaleNote(selectedOrder)}
                    >
                      <FileTextIcon className="h-3.5 w-3.5" />
                      {issuingNoteId === selectedOrder.id
                        ? "Emitiendo PDF…"
                        : "Emitir / consultar Nota de Venta PDF"}
                    </Button>
                    {selectedNote ? (
                      <a
                        href={selectedNote.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-ui border border-primary-line bg-primary-soft px-3 py-2 text-center text-xs font-semibold text-primary-strong hover:bg-primary-soft/80"
                      >
                        Abrir Nota {selectedNote.number} (PDF)
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </section>
  );
}
