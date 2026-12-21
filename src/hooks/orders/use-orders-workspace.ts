"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportUnexpectedError, showGlobalSuccess } from "@/lib/ui/alerts";
import { ordersService } from "@/services/orders.service";
import { saleNotesService } from "@/services/sale-notes.service";
import { tenantsService } from "@/services/tenants.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type { Order, OrderStatus, SaleNote, Tenant } from "@/types/api";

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

export function useOrdersWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteSales = hasPermission("sales:write");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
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
  const [saleNotesByOrder, setSaleNotesByOrder] = useState<
    Record<string, SaleNote>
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

  useEffect(() => {
    const controller = new AbortController();

    ordersService
      .list(
        {
          page,
          limit: PAGE_LIMIT,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          tenantId:
            isSuperAdmin && selectedTenantId ? selectedTenantId : undefined,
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
    isSuperAdmin,
    ordersSyncVersion,
    page,
    reloadKey,
    selectedTenantId,
    statusFilter,
  ]);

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
          tenantId:
            isSuperAdmin && selectedTenantId ? selectedTenantId : undefined,
        });

        setOrdersState((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        }));

        showGlobalSuccess(
          `Orden ${updated.number} actualizada a ${orderStatusLabels[updated.status]}.`,
          "Estado actualizado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setTransitioningId(null);
      }
    },
    [isSuperAdmin, selectedTenantId],
  );

  const handleIssueSaleNote = useCallback(
    async (order: Order) => {
      setIssuingNoteId(order.id);
      try {
        const note = await saleNotesService.issueForOrder(order.id, {
          tenantId:
            isSuperAdmin && selectedTenantId ? selectedTenantId : undefined,
        });

        setSaleNotesByOrder((prev) => ({ ...prev, [order.id]: note }));
        showGlobalSuccess(
          `Nota de venta ${note.number} lista en PDF.`,
          "Nota de venta emitida",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setIssuingNoteId(null);
      }
    },
    [isSuperAdmin, selectedTenantId],
  );

  const totalPages = Math.max(1, Math.ceil(ordersState.total / PAGE_LIMIT));

  return {
    isSuperAdmin,
    canWriteSales,
    tenants,
    selectedTenantId,
    setSelectedTenantId: (tenantId: string) => {
      setSelectedTenantId(tenantId);
      setSelectedOrderId(null);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (next: "ALL" | OrderStatus) => {
      setStatusFilter(next);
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
    saleNotesByOrder,
    handleTransitionStatus,
    handleIssueSaleNote,
    refresh,
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
