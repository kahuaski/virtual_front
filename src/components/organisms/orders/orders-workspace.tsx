"use client";

import { useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  FileTextIcon,
  PackageIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Select } from "@/components/atoms/select";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  buildSaleNoteWhatsAppUrl,
  ORDER_ALLOWED_TRANSITIONS,
  orderStatusLabels,
  useOrdersWorkspace,
} from "@/hooks/orders/use-orders-workspace";
import { downloadCsv } from "@/lib/export/csv";
import { cn } from "@/lib/ui/cn";
import { iconBoxStyles, type BadgeVariant } from "@/lib/ui/variants";
import type { Order, OrderShipmentDeliveryType, OrderStatus } from "@/types/api";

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
    canReadShipping,
    canWriteShipping,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    statusFilter,
    setStatusFilter,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    clearDateRange,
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
    resendingEmailId,
    resendEmailDraftByOrder,
    setResendEmailDraft,
    saleNotesByOrder,
    copiedNoteOrderId,
    handleTransitionStatus,
    handleIssueSaleNote,
    handleResendSaleNoteEmail,
    handleCopySaleNoteLink,
    selectedShipment,
    loadingShipment,
    deliveryType,
    setDeliveryType,
    creatingShipmentId,
    syncingShipmentId,
    loadingTrackingId,
    downloadingLabelId,
    trackingByOrder,
    handleCreateShipment,
    handleSyncShipment,
    handleLoadTracking,
    handleDownloadLabel,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useOrdersWorkspace();

  const selectedNote = selectedOrder
    ? saleNotesByOrder[selectedOrder.id]
    : undefined;
  const selectedTracking = selectedOrder
    ? trackingByOrder[selectedOrder.id]
    : undefined;
  const selectedShippingAmount = Number(selectedOrder?.shippingAmount ?? "0");
  const [confirmCancelOrder, setConfirmCancelOrder] = useState<Order | null>(
    null,
  );

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Órdenes y Ventas
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Ciclo de vida real de órdenes, datos de entrega, guías de envío
            Jetby y emisión de notas de venta PDF.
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
            onClick={() =>
              downloadCsv(
                `ordenes-${new Date().toISOString().slice(0, 10)}.csv`,
                [
                  "Orden",
                  "Estado",
                  "Fecha",
                  "Cliente",
                  "Email",
                  "Teléfono",
                  "Ciudad",
                  "Carrier",
                  "Contra entrega",
                  "Asegurado",
                  "Subtotal",
                  "Descuento",
                  "Envío",
                  "Total",
                  "Divisa",
                ],
                filteredItems.map((order) => [
                  order.number,
                  orderStatusLabels[order.status],
                  order.createdAt,
                  order.customer.name ?? "",
                  order.customer.email ?? "",
                  order.customer.phone ?? "",
                  order.customer.city ?? "",
                  order.shippingCarrierName ?? "",
                  order.shippingIsCod ? "Sí" : "No",
                  order.shippingInsured === false ? "No" : "Sí",
                  order.subtotal,
                  order.discountAmount,
                  order.shippingAmount ?? "0.00",
                  order.total,
                  order.currency,
                ]),
              )
            }
            disabled={loading || filteredItems.length === 0}
            className="w-full sm:w-auto"
          >
            <FileTextIcon className="h-3.5 w-3.5" />
            Exportar CSV
          </Button>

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
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              tone="default"
              value={search}
              enterKeyHint="search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por orden, cliente, ciudad o producto…"
              aria-label="Buscar órdenes"
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              aria-label="Órdenes desde fecha"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-8 w-36 text-xs"
            />
            <Input
              type="date"
              aria-label="Órdenes hasta fecha"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="h-8 w-36 text-xs"
            />
            {fromDate || toDate ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearDateRange}
              >
                Limpiar fechas
              </Button>
            ) : null}

            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar por estado de orden"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "ALL" | OrderStatus)
              }
              className="w-full sm:w-44"
            >
              <option value="ALL">Todos los estados</option>
              <option value="PENDING">Pendientes</option>
              <option value="PAID">Pagadas</option>
              <option value="COMPLETED">Completadas</option>
              <option value="CANCELLED">Canceladas</option>
            </Select>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          className={cn(
            "min-w-0",
            selectedOrder ? "lg:col-span-7" : "lg:col-span-12",
          )}
        >
          {loading ? (
            <StateCard message="Cargando órdenes…" role="status" />
          ) : error ? (
            <StateCard tone="danger" message={error} role="alert" />
          ) : items.length === 0 ? (
            <StateCard message="No hay órdenes registradas para este filtro." />
          ) : (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="block w-full border-collapse text-left md:table">
                  <thead className="hidden md:table-header-group">
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-3 py-2.5 whitespace-nowrap">Orden</th>
                      <th className="px-3 py-2.5">Cliente / Destino</th>
                      <th className="px-3 py-2.5 text-right whitespace-nowrap">
                        Total
                      </th>
                      {!selectedOrder ? (
                        <th className="px-3 py-2.5 whitespace-nowrap">
                          Estado
                        </th>
                      ) : null}
                      <th className="px-3 py-2.5 text-right whitespace-nowrap">
                        Detalle
                      </th>
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-line md:table-row-group">
                    {filteredItems.map((order) => {
                      const isSelected = selectedOrder?.id === order.id;
                      const shippingCost = Number(order.shippingAmount ?? "0");

                      return (
                        <tr
                          key={order.id}
                          className={cn(
                            "block p-3 transition-colors duration-150 md:table-row md:p-0 md:hover:bg-primary-soft/30",
                            isSelected ? "bg-primary-soft/35" : "bg-surface",
                          )}
                        >
                          <td className="block md:table-cell md:px-3 md:py-2.5 md:align-middle">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-mono text-xs font-bold whitespace-nowrap text-foreground sm:text-sm">
                                {order.number}
                              </p>
                              {selectedOrder ? (
                                <Badge
                                  variant={orderStatusVariants[order.status]}
                                  size="sm"
                                >
                                  {orderStatusLabels[order.status]}
                                </Badge>
                              ) : null}
                              {order.shippingIsCod ? (
                                <Badge variant="accent" size="sm">
                                  COD
                                </Badge>
                              ) : null}
                            </div>
                            <p className="mt-0.5 text-[11px] whitespace-nowrap text-muted">
                              {order.items.length} ítem(s) ·{" "}
                              {new Date(order.createdAt).toLocaleDateString(
                                "es-EC",
                              )}
                            </p>
                          </td>

                          <td className="mt-1.5 block min-w-0 md:mt-0 md:table-cell md:max-w-[220px] md:px-3 md:py-2.5 md:align-middle">
                            <p className="truncate text-sm font-medium text-foreground">
                              {order.customer.name ?? "Sin nombre"}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {order.customer.city
                                ? `${order.customer.city} · `
                                : ""}
                              {order.customer.email ??
                                order.customer.phone ??
                                "—"}
                            </p>
                          </td>

                          <td className="mt-1.5 flex items-center justify-between tabular-nums md:mt-0 md:table-cell md:px-3 md:py-2.5 md:text-right md:align-middle">
                            <span className="text-xs font-semibold text-muted uppercase md:hidden">
                              Total
                            </span>
                            <div className="whitespace-nowrap">
                              <span className="text-sm font-bold text-foreground">
                                {order.total} {order.currency}
                              </span>
                              {shippingCost > 0 ? (
                                <p className="max-w-[150px] truncate text-[11px] text-muted md:ml-auto">
                                  Envío {order.shippingAmount}
                                  {order.shippingCarrierName
                                    ? ` · ${order.shippingCarrierName}`
                                    : ""}
                                </p>
                              ) : null}
                            </div>
                          </td>

                          {!selectedOrder ? (
                            <td className="mt-1.5 flex items-center justify-between md:mt-0 md:table-cell md:px-3 md:py-2.5 md:align-middle">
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
                          ) : null}

                          <td className="mt-2.5 block md:mt-0 md:table-cell md:px-3 md:py-2.5 md:text-right md:align-middle">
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

              <div className="border-t border-line px-3 py-3">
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
          <div className="min-w-0 lg:col-span-5">
            <Card padding="none" className="overflow-hidden">
              <div className="flex items-start justify-between gap-2 border-b border-line bg-primary-soft/25 px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={iconBoxStyles({ tone: "primary", size: "sm" })}
                  >
                    <ClipboardListIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-mono text-sm font-bold whitespace-nowrap text-foreground">
                      {selectedOrder.number}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={orderStatusVariants[selectedOrder.status]}
                        size="sm"
                      >
                        {orderStatusLabels[selectedOrder.status]}
                      </Badge>
                      {selectedOrder.shippingCarrierName ? (
                        <Badge variant="neutral" size="sm">
                          {selectedOrder.shippingCarrierName}
                        </Badge>
                      ) : null}
                      {selectedOrder.shippingIsCod ? (
                        <Badge variant="accent" size="sm">
                          Contra entrega (COD)
                        </Badge>
                      ) : null}
                      {selectedOrder.shippingInsured === false ? (
                        <Badge variant="neutral" size="sm">
                          Sin seguro
                        </Badge>
                      ) : selectedOrder.shippingInsured === true &&
                        selectedShippingAmount > 0 ? (
                        <Badge variant="success" size="sm">
                          Envío asegurado
                        </Badge>
                      ) : null}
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

              <div className="space-y-3 p-3.5">
                <div className="rounded-ui border border-line bg-surface p-3 text-xs">
                  <p className="font-semibold tracking-wider text-muted uppercase">
                    Datos del cliente y entrega
                  </p>
                  <p className="mt-1.5 font-semibold text-foreground">
                    {selectedOrder.customer.name ?? "Sin nombre registrado"}
                    {selectedOrder.customer.taxId ? (
                      <span className="ml-1.5 font-mono text-[11px] font-normal text-muted">
                        ({selectedOrder.customer.taxId})
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-muted">
                    {selectedOrder.customer.email ?? "Sin email"} ·{" "}
                    {selectedOrder.customer.phone ?? "Sin teléfono"}
                  </p>
                  <p className="mt-1.5 text-muted">
                    Dirección:{" "}
                    <span className="text-foreground">
                      {selectedOrder.customer.address ?? "No especificada"}
                    </span>
                  </p>
                  {selectedOrder.customer.city ? (
                    <p className="mt-0.5 text-muted">
                      Ciudad:{" "}
                      <span className="font-medium text-foreground">
                        {selectedOrder.customer.city}
                      </span>
                    </p>
                  ) : null}
                  {selectedOrder.customer.reference ? (
                    <p className="mt-0.5 text-muted">
                      Referencia:{" "}
                      <span className="text-foreground">
                        {selectedOrder.customer.reference}
                      </span>
                    </p>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-wider text-muted uppercase">
                    Ítems ({selectedOrder.items.length})
                  </p>
                  <ul className="mt-2 divide-y divide-line rounded-ui border border-line">
                    {selectedOrder.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">
                            {item.productName ?? item.productId}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted tabular-nums">
                            {item.quantity} × {item.unitPrice}{" "}
                            {selectedOrder.currency}
                            {Number(item.discountAmount) > 0
                              ? ` · desc. -${item.discountAmount}`
                              : ""}
                          </p>
                          {item.variantTitle ? (
                            <p className="mt-0.5 truncate text-[11px] font-medium text-primary-strong">
                              Variante: {item.variantTitle}
                            </p>
                          ) : item.productVariantId ? (
                            <p className="mt-0.5 truncate font-mono text-[10px] text-primary-strong">
                              Variante: {item.productVariantId}
                            </p>
                          ) : null}
                          {item.unitCode ? (
                            <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                              Unidad: {item.unitCode}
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
                  <div className="flex justify-between">
                    <dt className="text-muted">
                      Envío
                      {selectedOrder.shippingCarrierName
                        ? ` (${selectedOrder.shippingCarrierName})`
                        : ""}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {selectedShippingAmount > 0
                        ? `${selectedOrder.shippingAmount} ${selectedOrder.currency}`
                        : `0.00 ${selectedOrder.currency}`}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-sm font-bold">
                    <dt className="text-foreground">Total</dt>
                    <dd className="text-primary-strong">
                      {selectedOrder.total} {selectedOrder.currency}
                    </dd>
                  </div>
                </dl>

                {/* Jetby Shipment Management */}
                {canReadShipping ? (
                  <div className="space-y-2.5 rounded-ui border border-line bg-background/40 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <PackageIcon className="h-3.5 w-3.5 text-primary-strong" />
                        <p className="font-semibold tracking-wider text-foreground uppercase">
                          Envío Jetby
                        </p>
                      </div>
                      {selectedShipment ? (
                        <Badge variant="primary" size="sm">
                          {selectedShipment.status}
                        </Badge>
                      ) : null}
                    </div>

                    {loadingShipment ? (
                      <p className="text-muted">Consultando estado de envío…</p>
                    ) : selectedShipment ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                          <p className="text-muted">
                            Guía:{" "}
                            <strong className="font-mono text-foreground">
                              {selectedShipment.guiaNumero ?? "Pendiente"}
                            </strong>
                          </p>
                          <p className="text-muted">
                            Carrier:{" "}
                            <strong className="text-foreground">
                              {selectedShipment.carrierName ??
                                selectedShipment.carrierCode ??
                                "—"}
                            </strong>
                          </p>
                          <p className="text-muted">
                            Peso:{" "}
                            <strong className="text-foreground">
                              {selectedShipment.pesoKg} kg
                            </strong>
                          </p>
                          <p className="text-muted">
                            Flete:{" "}
                            <strong className="text-foreground">
                              {selectedShipment.valorFlete ?? "—"}
                            </strong>
                          </p>
                        </div>

                        {selectedShipment.lastEventDescription ? (
                          <p className="rounded-ui border border-line bg-surface px-2.5 py-1.5 text-[11px] text-muted">
                            Último evento:{" "}
                            <span className="font-medium text-foreground">
                              {selectedShipment.lastEventDescription}
                            </span>
                          </p>
                        ) : null}

                        <div className="flex flex-wrap gap-1.5">
                          {canWriteShipping ? (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={syncingShipmentId === selectedOrder.id}
                              onClick={() => handleSyncShipment(selectedOrder)}
                            >
                              <RefreshIcon className="h-3 w-3" />
                              {syncingShipmentId === selectedOrder.id
                                ? "Sincronizando…"
                                : "Sincronizar"}
                            </Button>
                          ) : null}
                          {selectedShipment.guiaNumero ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={
                                  loadingTrackingId === selectedOrder.id
                                }
                                onClick={() =>
                                  handleLoadTracking(selectedOrder)
                                }
                              >
                                {loadingTrackingId === selectedOrder.id
                                  ? "Consultando…"
                                  : "Ver rastreo"}
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                disabled={
                                  downloadingLabelId === selectedOrder.id
                                }
                                onClick={() =>
                                  handleDownloadLabel(selectedOrder)
                                }
                              >
                                <FileTextIcon className="h-3 w-3" />
                                {downloadingLabelId === selectedOrder.id
                                  ? "Descargando…"
                                  : "Etiqueta PDF"}
                              </Button>
                            </>
                          ) : null}
                        </div>

                        {selectedTracking ? (
                          <div className="space-y-1.5 border-t border-line pt-2">
                            <p className="text-[11px] font-semibold text-foreground">
                              Rastreo guía {selectedTracking.guia}
                              {selectedTracking.estadoExterno
                                ? ` · ${selectedTracking.estadoExterno}`
                                : ""}
                            </p>
                            {selectedTracking.timeline.length === 0 ? (
                              <p className="text-[11px] text-muted">
                                Sin eventos de rastreo reportados todavía.
                              </p>
                            ) : (
                              <ul className="max-h-36 space-y-1 overflow-y-auto text-[11px]">
                                {selectedTracking.timeline.map((ev, index) => (
                                  <li
                                    key={`${ev.fecha ?? index}-${index}`}
                                    className="rounded-ui border border-line bg-surface px-2 py-1"
                                  >
                                    <p className="font-semibold text-foreground">
                                      {ev.estado ?? ev.descripcion ?? "Evento"}
                                    </p>
                                    <p className="text-muted">
                                      {[ev.ubicacion, ev.fecha]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ) : null}
                      </div>
                    ) : canWriteShipping &&
                      (selectedOrder.status === "PAID" ||
                        selectedOrder.status === "COMPLETED") ? (
                      <div className="space-y-2">
                        <p className="text-[11px] text-muted">
                          Esta orden aún no tiene guía registrada en Jetby.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Select
                            tone="default"
                            controlSize="sm"
                            aria-label="Tipo de entrega Jetby"
                            value={deliveryType}
                            onChange={(event) =>
                              setDeliveryType(
                                event.target.value as OrderShipmentDeliveryType,
                              )
                            }
                            className="w-36"
                          >
                            <option value="domicilio">Domicilio</option>
                            <option value="agencia">Agencia</option>
                          </Select>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={creatingShipmentId === selectedOrder.id}
                            onClick={() => handleCreateShipment(selectedOrder)}
                          >
                            {creatingShipmentId === selectedOrder.id
                              ? "Generando guía…"
                              : "Generar guía Jetby"}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-muted">
                        Sin guía Jetby registrada para esta orden.
                      </p>
                    )}
                  </div>
                ) : null}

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
                            onClick={() => {
                              if (nextStatus === "CANCELLED") {
                                setConfirmCancelOrder(selectedOrder);
                                return;
                              }
                              void handleTransitionStatus(
                                selectedOrder,
                                nextStatus,
                              );
                            }}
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
                    {selectedOrder.customer.email ? (
                      <p className="rounded-ui border border-primary-line/70 bg-primary-soft/35 px-2.5 py-1.5 text-[11px] text-primary-strong">
                        Envío automático por correo (Resend) activo para{" "}
                        <strong className="break-all">
                          {selectedOrder.customer.email}
                        </strong>{" "}
                        al emitir la nota de venta.
                      </p>
                    ) : null}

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
                      <div className="space-y-2.5">
                        <a
                          href={selectedNote.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block rounded-ui border border-primary-line bg-primary-soft px-3 py-2 text-center text-xs font-semibold text-primary-strong hover:bg-primary-soft/80"
                        >
                          Abrir Nota {selectedNote.number} (PDF)
                        </a>

                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={
                              buildSaleNoteWhatsAppUrl(
                                selectedOrder,
                                selectedNote,
                              ) ?? "#"
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-8 items-center justify-center rounded-ui border border-success/40 bg-success/10 px-2.5 py-1.5 text-center text-xs font-semibold text-success transition-colors hover:bg-success/15"
                          >
                            Enviar por WhatsApp
                          </a>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleCopySaleNoteLink(
                                selectedOrder.id,
                                selectedNote.pdfUrl,
                              )
                            }
                          >
                            {copiedNoteOrderId === selectedOrder.id
                              ? "Enlace copiado"
                              : "Copiar link PDF"}
                          </Button>
                        </div>

                        <div className="space-y-1.5 rounded-ui border border-line bg-background/40 p-2.5">
                          <label
                            htmlFor="resend-sale-note-email"
                            className="block text-[11px] font-semibold text-muted"
                          >
                            Reenviar nota por correo (Resend)
                          </label>
                          <div className="flex flex-col gap-1.5 sm:flex-row">
                            <Input
                              id="resend-sale-note-email"
                              type="email"
                              placeholder={
                                selectedOrder.customer.email ??
                                "correo@cliente.com"
                              }
                              value={
                                resendEmailDraftByOrder[selectedOrder.id] ?? ""
                              }
                              onChange={(event) =>
                                setResendEmailDraft(
                                  selectedOrder.id,
                                  event.target.value,
                                )
                              }
                              className="h-8 text-xs"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={resendingEmailId === selectedOrder.id}
                              onClick={() =>
                                handleResendSaleNoteEmail(
                                  selectedOrder,
                                  selectedNote,
                                )
                              }
                              className="shrink-0"
                            >
                              {resendingEmailId === selectedOrder.id
                                ? "Enviando…"
                                : "Reenviar correo"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(confirmCancelOrder)}
        title="¿Cancelar esta orden?"
        description={
          confirmCancelOrder
            ? `La orden ${confirmCancelOrder.number} pasará a estado Cancelada de forma definitiva y liberará el stock reservado. Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Sí, cancelar orden"
        tone="danger"
        busy={
          Boolean(confirmCancelOrder) &&
          transitioningId === confirmCancelOrder?.id
        }
        onCancel={() => setConfirmCancelOrder(null)}
        onConfirm={async () => {
          if (!confirmCancelOrder) {
            return;
          }
          const target = confirmCancelOrder;
          setConfirmCancelOrder(null);
          await handleTransitionStatus(target, "CANCELLED");
        }}
      />
    </section>
  );
}
