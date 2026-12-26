"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { ApiError } from "@/lib/http/api-error";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { ordersService } from "@/services/orders.service";
import { saleNotesService } from "@/services/sale-notes.service";
import { shippingService } from "@/services/shipping.service";
import { tenantsService } from "@/services/tenants.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import { useTenantContextStore } from "@/store/tenant-context-store";
import type {
  JetbyTrackingResponse,
  Order,
  OrderShipment,
  OrderShipmentDeliveryType,
  OrderStatus,
  SaleNote,
  Tenant,
} from "@/types/api";

const PAGE_LIMIT = 10;

export const ORDER_ALLOWED_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
};

export function normalizeWhatsAppDigits(
  rawPhone: string | null | undefined,
): string | null {
  if (!rawPhone) {
    return null;
  }
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 7) {
    return null;
  }
  if (digits.length === 10 && digits.startsWith("09")) {
    return `593${digits.slice(1)}`;
  }
  return digits;
}

export function buildSaleNoteWhatsAppUrl(
  order: Order,
  note: SaleNote,
): string | null {
  const digits = normalizeWhatsAppDigits(order.customer.phone);
  const greetingName = order.customer.name?.trim() || "cliente";
  const message = [
    `Hola ${greetingName}, gracias por tu compra.`,
    `Tu orden ${order.number} (${order.total} ${order.currency}) fue completada.`,
    `Descarga tu Nota de Venta ${note.number} (PDF): ${note.pdfUrl}`,
  ].join("\n");

  const encoded = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function useOrdersWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteSales = hasPermission("sales:write");
  const canReadShipping = hasPermission("catalog:read");
  const canWriteShipping = hasPermission("catalog:write");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const selectedTenantId = useTenantContextStore(
    (state) => state.selectedTenantId,
  );
  const setGlobalTenantId = useTenantContextStore(
    (state) => state.setSelectedTenantId,
  );
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const ordersSyncVersion = useRealtimeResourceVersion("orders");

  const [ordersState, setOrdersState] = useState<{
    items: Order[];
    total: number;
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  });

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [transitioningId, setTransitioningId] = useState<string | null>(null);
  const [issuingNoteId, setIssuingNoteId] = useState<string | null>(null);
  const [resendingEmailId, setResendingEmailId] = useState<string | null>(null);
  const [resendEmailDraftByOrder, setResendEmailDraftByOrder] = useState<
    Record<string, string>
  >({});
  const [saleNotesByOrder, setSaleNotesByOrder] = useState<
    Record<string, SaleNote>
  >({});
  const [copiedNoteOrderId, setCopiedNoteOrderId] = useState<string | null>(
    null,
  );

  // Jetby shipment state per selected order
  const [shipmentsByOrder, setShipmentsByOrder] = useState<
    Record<string, OrderShipment | null>
  >({});
  const [shipmentLoadedKey, setShipmentLoadedKey] = useState<string | null>(
    null,
  );
  const [deliveryType, setDeliveryType] =
    useState<OrderShipmentDeliveryType>("domicilio");
  const [creatingShipmentId, setCreatingShipmentId] = useState<string | null>(
    null,
  );
  const [syncingShipmentId, setSyncingShipmentId] = useState<string | null>(
    null,
  );
  const [loadingTrackingId, setLoadingTrackingId] = useState<string | null>(
    null,
  );
  const [downloadingLabelId, setDownloadingLabelId] = useState<string | null>(
    null,
  );
  const [trackingByOrder, setTrackingByOrder] = useState<
    Record<string, JetbyTrackingResponse>
  >({});

  useEffect(() => {
    if (!isSuperAdmin) {
      return;
    }

    let active = true;
    tenantsService
      .list({ isActive: true, limit: 100 })
      .then((response) => {
        if (active) {
          setTenants(response.items);
        }
      })
      .catch((caught: unknown) => {
        reportUnexpectedError(caught);
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const effectiveTenantId =
    isSuperAdmin && selectedTenantId ? selectedTenantId : undefined;

  useEffect(() => {
    const controller = new AbortController();

    const fromIso = fromDate.trim()
      ? new Date(`${fromDate.trim()}T00:00:00.000Z`).toISOString()
      : undefined;
    const toIso = toDate.trim()
      ? new Date(`${toDate.trim()}T23:59:59.999Z`).toISOString()
      : undefined;

    ordersService
      .list(
        {
          page,
          limit: PAGE_LIMIT,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          tenantId: effectiveTenantId,
          from: fromIso,
          to: toIso,
        },
        controller.signal,
      )
      .then((response) => {
        setOrdersState({
          items: response.items,
          total: response.total,
          loading: false,
          error: null,
        });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setOrdersState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudo cargar el listado de órdenes.",
        }));
      });

    return () => {
      controller.abort();
    };
  }, [
    effectiveTenantId,
    fromDate,
    ordersSyncVersion,
    page,
    reloadKey,
    statusFilter,
    toDate,
  ]);

  const shipmentRequestKey =
    selectedOrderId && canReadShipping
      ? `${selectedOrderId}:${effectiveTenantId ?? "local"}:${ordersSyncVersion}`
      : null;

  useEffect(() => {
    if (!shipmentRequestKey || !selectedOrderId) {
      return;
    }
    if (typeof shippingService.getOrderShipment !== "function") {
      return;
    }

    const controller = new AbortController();
    const targetOrderId = selectedOrderId;

    shippingService
      .getOrderShipment(targetOrderId, effectiveTenantId, controller.signal)
      .then((shipment) => {
        if (!controller.signal.aborted) {
          setShipmentsByOrder((prev) => ({
            ...prev,
            [targetOrderId]: shipment,
          }));
          setShipmentLoadedKey(shipmentRequestKey);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        if (!controller.signal.aborted) {
          if (caught instanceof ApiError && caught.status === 404) {
            setShipmentsByOrder((prev) => ({ ...prev, [targetOrderId]: null }));
          }
          setShipmentLoadedKey(shipmentRequestKey);
        }
      });

    return () => {
      controller.abort();
    };
  }, [effectiveTenantId, selectedOrderId, shipmentRequestKey]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return ordersState.items;
    }

    return ordersState.items.filter((order) => {
      const haystack = [
        order.number,
        order.customer.name ?? "",
        order.customer.email ?? "",
        order.customer.phone ?? "",
        order.customer.city ?? "",
        order.shippingCarrierName ?? "",
        ...order.items.map((item) => item.productName ?? item.productId),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [ordersState.items, search]);

  const selectedOrder = useMemo(
    () =>
      ordersState.items.find((order) => order.id === selectedOrderId) ?? null,
    [ordersState.items, selectedOrderId],
  );

  const selectedShipment = selectedOrder
    ? (shipmentsByOrder[selectedOrder.id] ?? null)
    : null;
  const loadingShipment =
    Boolean(shipmentRequestKey) && shipmentLoadedKey !== shipmentRequestKey;

  const stats = useMemo(() => {
    let pendingCount = 0;
    let paidCount = 0;
    let completedCount = 0;

    for (const order of ordersState.items) {
      if (order.status === "PENDING") {
        pendingCount += 1;
      } else if (order.status === "PAID") {
        paidCount += 1;
      } else if (order.status === "COMPLETED") {
        completedCount += 1;
      }
    }

    return {
      total: ordersState.total,
      pendingCount,
      paidCount,
      completedCount,
    };
  }, [ordersState.items, ordersState.total]);

  const refresh = useCallback(() => {
    setOrdersState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleTransitionStatus = useCallback(
    async (order: Order, nextStatus: OrderStatus) => {
      setTransitioningId(order.id);
      try {
        const updated = await ordersService.transitionStatus(order.id, {
          status: nextStatus,
          tenantId: effectiveTenantId,
        });

        setOrdersState((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        }));

        const emailNotice =
          updated.status === "COMPLETED" && updated.customer.email
            ? ` Nota de venta emitida y enviada por correo a ${updated.customer.email}.`
            : updated.status === "PAID" && updated.customer.email
              ? ` Confirmación de pago enviada a ${updated.customer.email}.`
              : "";

        showGlobalSuccess(
          `Orden ${updated.number} actualizada a ${orderStatusLabels[updated.status]}.${emailNotice}`,
          "Estado actualizado",
        );

        if (
          updated.status === "COMPLETED" &&
          typeof saleNotesService.issueForOrder === "function"
        ) {
          saleNotesService
            .issueForOrder(updated.id, { tenantId: effectiveTenantId })
            .then((note) => {
              setSaleNotesByOrder((prev) => ({ ...prev, [updated.id]: note }));
            })
            .catch(() => {
              // The user can still fetch/issue manually from the button
            });
        }
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setTransitioningId(null);
      }
    },
    [effectiveTenantId],
  );

  const handleIssueSaleNote = useCallback(
    async (order: Order) => {
      setIssuingNoteId(order.id);
      try {
        const note = await saleNotesService.issueForOrder(order.id, {
          tenantId: effectiveTenantId,
        });

        setSaleNotesByOrder((prev) => ({ ...prev, [order.id]: note }));
        const emailSentHint = order.customer.email
          ? ` También disponible para ${order.customer.email}.`
          : "";
        showGlobalSuccess(
          `Nota de venta ${note.number} lista en PDF.${emailSentHint}`,
          "Nota de venta emitida",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setIssuingNoteId(null);
      }
    },
    [effectiveTenantId],
  );

  const handleCreateShipment = useCallback(
    async (order: Order) => {
      if (isSuperAdmin && !effectiveTenantId) {
        showGlobalValidationAlert(
          [
            "Selecciona una empresa específica en el filtro superior antes de generar una guía Jetby.",
          ],
          "Empresa requerida",
        );
        return;
      }
      setCreatingShipmentId(order.id);
      try {
        const shipment = await shippingService.createOrderShipment(order.id, {
          tenantId: effectiveTenantId,
          carrierId: order.shippingCarrierCode ?? undefined,
          tipoEntrega: deliveryType,
          ...(order.shippingIsCod ? { conRecaudo: true } : {}),
        });
        setShipmentsByOrder((prev) => ({ ...prev, [order.id]: shipment }));
        showGlobalSuccess(
          `Guía Jetby ${shipment.guiaNumero ?? shipment.codigoInterno ?? "creada"} generada.`,
          "Envío registrado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setCreatingShipmentId(null);
      }
    },
    [deliveryType, effectiveTenantId, isSuperAdmin],
  );

  const handleSyncShipment = useCallback(
    async (order: Order) => {
      setSyncingShipmentId(order.id);
      try {
        const updated = await shippingService.syncOrderShipment(
          order.id,
          effectiveTenantId,
        );
        setShipmentsByOrder((prev) => ({ ...prev, [order.id]: updated }));
        showGlobalSuccess(
          `Estado de guía actualizado: ${updated.status}.`,
          "Envío sincronizado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSyncingShipmentId(null);
      }
    },
    [effectiveTenantId],
  );

  const handleLoadTracking = useCallback(
    async (order: Order) => {
      setLoadingTrackingId(order.id);
      try {
        const tracking = await shippingService.getOrderTracking(
          order.id,
          effectiveTenantId,
        );
        setTrackingByOrder((prev) => ({ ...prev, [order.id]: tracking }));
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setLoadingTrackingId(null);
      }
    },
    [effectiveTenantId],
  );

  const handleDownloadLabel = useCallback(
    async (order: Order) => {
      setDownloadingLabelId(order.id);
      try {
        const blob = await shippingService.downloadOrderLabel(
          order.id,
          effectiveTenantId,
        );
        const objectUrl = URL.createObjectURL(blob);
        window.open(objectUrl, "_blank", "noopener,noreferrer");
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDownloadingLabelId(null);
      }
    },
    [effectiveTenantId],
  );

  const setResendEmailDraft = useCallback((orderId: string, email: string) => {
    setResendEmailDraftByOrder((prev) => ({ ...prev, [orderId]: email }));
  }, []);

  const handleResendSaleNoteEmail = useCallback(
    async (order: Order, note: SaleNote) => {
      const overrideEmail = resendEmailDraftByOrder[order.id]?.trim();
      const targetEmail = overrideEmail || order.customer.email?.trim() || "";

      if (!targetEmail) {
        showGlobalValidationAlert(
          [
            "Ingresa un correo electrónico destinatario para reenviar la nota de venta.",
          ],
          "Correo requerido",
        );
        return;
      }

      setResendingEmailId(order.id);
      try {
        const result = await saleNotesService.resendEmail(note.id, {
          tenantId: effectiveTenantId,
          email: overrideEmail || undefined,
        });
        showGlobalSuccess(
          `Nota de venta ${result.saleNoteNumber} reenviada a ${result.to}.`,
          "Correo enviado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setResendingEmailId(null);
      }
    },
    [effectiveTenantId, resendEmailDraftByOrder],
  );

  const handleCopySaleNoteLink = useCallback(
    async (orderId: string, pdfUrl: string) => {
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(pdfUrl);
          setCopiedNoteOrderId(orderId);
          setTimeout(() => {
            setCopiedNoteOrderId((current) =>
              current === orderId ? null : current,
            );
          }, 2500);
          showGlobalSuccess(
            "Enlace público de la Nota de Venta copiado al portapapeles.",
            "Enlace copiado",
          );
        }
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    [],
  );

  const totalPages = Math.max(1, Math.ceil(ordersState.total / PAGE_LIMIT));

  return {
    isSuperAdmin,
    canWriteSales,
    canReadShipping,
    canWriteShipping,
    tenants,
    selectedTenantId,
    setSelectedTenantId: (tenantId: string) => {
      setGlobalTenantId(tenantId);
      setSelectedOrderId(null);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (next: "ALL" | OrderStatus) => {
      setStatusFilter(next);
      setPage(1);
    },
    fromDate,
    setFromDate: (next: string) => {
      setFromDate(next);
      setPage(1);
    },
    toDate,
    setToDate: (next: string) => {
      setToDate(next);
      setPage(1);
    },
    clearDateRange: () => {
      setFromDate("");
      setToDate("");
      setPage(1);
    },
    search,
    setSearch,
    items: ordersState.items,
    filteredItems,
    loading: ordersState.loading,
    error: ordersState.error,
    page,
    totalPages,
    stats,
    selectedOrder,
    selectOrder: (orderId: string) => setSelectedOrderId(orderId),
    clearSelection: () => setSelectedOrderId(null),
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
    // Jetby shipping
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
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
