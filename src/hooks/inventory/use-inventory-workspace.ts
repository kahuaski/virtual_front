"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { inventoryService } from "@/services/inventory.service";
import { productsService } from "@/services/products.service";
import { tenantsService } from "@/services/tenants.service";
import type {
  InventoryMovement,
  InventoryMovementReason,
  ManualInventoryMovementReason,
  Product,
  ProductStockStatus,
  Tenant,
} from "@/types/api";

const PAGE_LIMIT = 10;

const OUTBOUND_REASONS = new Set<ManualInventoryMovementReason>([
  "ADJUSTMENT_OUT",
  "DAMAGE",
]);

export const movementReasonLabels: Record<InventoryMovementReason, string> = {
  INITIAL: "Stock inicial",
  RESTOCK: "Reabastecimiento (+)",
  ADJUSTMENT_IN: "Ajuste entrada (+)",
  ADJUSTMENT_OUT: "Ajuste salida (-)",
  SALE: "Venta (-)",
  SALE_CANCELLATION: "Cancelación de venta (+)",
  DAMAGE: "Merma / daño (-)",
  RETURN: "Devolución (+)",
};

export const manualMovementReasons: ManualInventoryMovementReason[] = [
  "RESTOCK",
  "ADJUSTMENT_IN",
  "RETURN",
  "ADJUSTMENT_OUT",
  "DAMAGE",
];

export function resolveProductStockStatus(
  product: Product,
): ProductStockStatus {
  if (product.status?.stockStatus) {
    return product.status.stockStatus;
  }

  const stock = product.inventory?.stock ?? 0;
  const minStock = product.inventory?.minStock ?? 0;
  if (stock <= 0) {
    return "OUT_OF_STOCK";
  }
  if (minStock > 0 ? stock <= minStock : stock <= 10) {
    return "LOW";
  }
  return "IN_STOCK";
}

export function useInventoryWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteCatalog = hasPermission("catalog:write");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"ALL" | ProductStockStatus>(
    "ALL",
  );
  const [reloadKey, setReloadKey] = useState(0);

  const [productsState, setProductsState] = useState<{
    items: Product[];
    total: number;
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  });

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [movementsState, setMovementsState] = useState<{
    items: InventoryMovement[];
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    loading: false,
    error: null,
  });

  const [movementReason, setMovementReason] =
    useState<ManualInventoryMovementReason>("RESTOCK");
  const [movementQuantity, setMovementQuantity] = useState("1");
  const [minStockInput, setMinStockInput] = useState("0");
  const [maxStockInput, setMaxStockInput] = useState("");
  const [submittingMovement, setSubmittingMovement] = useState(false);
  const [savingLimits, setSavingLimits] = useState(false);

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

    productsService
      .list(
        {
          page,
          limit: PAGE_LIMIT,
          tenantId:
            isSuperAdmin && selectedTenantId ? selectedTenantId : undefined,
        },
        controller.signal,
      )
      .then((response) => {
        setProductsState({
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
        setProductsState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudo cargar el inventario de productos.",
        }));
      });

    return () => {
      controller.abort();
    };
  }, [isSuperAdmin, page, reloadKey, selectedTenantId]);

  const selectedProduct = useMemo(
    () =>
      productsState.items.find((item) => item.id === selectedProductId) ?? null,
    [productsState.items, selectedProductId],
  );

  const selectProduct = useCallback((product: Product) => {
    setSelectedProductId(product.id);
    setMinStockInput(
      String(
        product.availability?.minStock ?? product.inventory?.minStock ?? 0,
      ),
    );
    const maxVal =
      product.availability?.maxStock ?? product.inventory?.maxStock ?? null;
    setMaxStockInput(maxVal !== null ? String(maxVal) : "");
  }, []);

  useEffect(() => {
    if (!selectedProduct || selectedProduct.kind !== "STOCK") {
      return;
    }

    const controller = new AbortController();

    inventoryService
      .listMovements(
        selectedProduct.id,
        {
          page: 1,
          limit: 15,
          tenantId: isSuperAdmin ? selectedProduct.tenantId : undefined,
        },
        controller.signal,
      )
      .then((response) => {
        setMovementsState({
          items: response.items,
          loading: false,
          error: null,
        });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setMovementsState({
          items: [],
          loading: false,
          error: "No se pudo cargar el historial de movimientos.",
        });
      });

    return () => {
      controller.abort();
    };
  }, [isSuperAdmin, reloadKey, selectedProduct]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return productsState.items.filter((product) => {
      if (query) {
        const matches =
          product.name.toLowerCase().includes(query) ||
          product.slug.toLowerCase().includes(query);
        if (!matches) {
          return false;
        }
      }

      if (stockFilter !== "ALL") {
        return resolveProductStockStatus(product) === stockFilter;
      }

      return true;
    });
  }, [productsState.items, search, stockFilter]);

  const stats = useMemo(() => {
    let physicalTotal = 0;
    let availableTotal = 0;
    let criticalCount = 0;

    for (const product of productsState.items) {
      const physical =
        product.availability?.physicalStock ?? product.inventory?.stock ?? 0;
      const available =
        product.availability?.availableToSell ?? product.inventory?.stock ?? 0;
      physicalTotal += physical;
      availableTotal += available;

      const stockStatus = resolveProductStockStatus(product);
      if (stockStatus === "LOW" || stockStatus === "OUT_OF_STOCK") {
        criticalCount += 1;
      }
    }

    return {
      totalProducts: productsState.total,
      physicalTotal,
      availableTotal,
      criticalCount,
    };
  }, [productsState.items, productsState.total]);

  const refresh = useCallback(() => {
    setProductsState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleRecordMovement = useCallback(async () => {
    if (!selectedProduct || selectedProduct.kind !== "STOCK") {
      return;
    }

    const parsedQty = Number.parseInt(movementQuantity.trim(), 10);
    if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
      showGlobalValidationAlert([
        "Ingresa una cantidad entera mayor a 0 para registrar el movimiento.",
      ]);
      return;
    }

    const signedQuantity = OUTBOUND_REASONS.has(movementReason)
      ? -parsedQty
      : parsedQty;

    setSubmittingMovement(true);
    try {
      const result = await inventoryService.recordMovement(selectedProduct.id, {
        tenantId: isSuperAdmin ? selectedProduct.tenantId : undefined,
        quantity: signedQuantity,
        reason: movementReason,
      });

      showGlobalSuccess(
        `Movimiento registrado. Stock actual: ${result.inventory.stock} u.`,
        "Kardex actualizado",
      );
      setMovementQuantity("1");
      setReloadKey((prev) => prev + 1);
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSubmittingMovement(false);
    }
  }, [isSuperAdmin, movementQuantity, movementReason, selectedProduct]);

  const handleSaveLimits = useCallback(async () => {
    if (!selectedProduct || selectedProduct.kind !== "STOCK") {
      return;
    }

    const parsedMin = Number.parseInt(minStockInput.trim() || "0", 10);
    const trimmedMax = maxStockInput.trim();
    const parsedMax =
      trimmedMax === "" ? null : Number.parseInt(trimmedMax, 10);

    if (!Number.isInteger(parsedMin) || parsedMin < 0) {
      showGlobalValidationAlert([
        "El stock mínimo debe ser un entero mayor o igual a 0.",
      ]);
      return;
    }

    if (
      parsedMax !== null &&
      (!Number.isInteger(parsedMax) || parsedMax < parsedMin)
    ) {
      showGlobalValidationAlert([
        "El stock máximo debe ser un entero mayor o igual al stock mínimo.",
      ]);
      return;
    }

    setSavingLimits(true);
    try {
      await inventoryService.update(selectedProduct.id, {
        tenantId: isSuperAdmin ? selectedProduct.tenantId : undefined,
        minStock: parsedMin,
        maxStock: parsedMax,
      });

      showGlobalSuccess(
        `Límites de stock actualizados para "${selectedProduct.name}".`,
        "Límites guardados",
      );
      setReloadKey((prev) => prev + 1);
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSavingLimits(false);
    }
  }, [isSuperAdmin, maxStockInput, minStockInput, selectedProduct]);

  const totalPages = Math.max(1, Math.ceil(productsState.total / PAGE_LIMIT));

  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(1, prev - 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  return {
    isSuperAdmin,
    canWriteCatalog,
    tenants,
    selectedTenantId,
    setSelectedTenantId: (tenantId: string) => {
      setSelectedTenantId(tenantId);
      setSelectedProductId(null);
      setPage(1);
    },
    items: productsState.items,
    filteredItems,
    loading: productsState.loading,
    error: productsState.error,
    page,
    totalPages,
    stats,
    search,
    setSearch,
    stockFilter,
    setStockFilter,
    selectedProduct,
    selectProduct,
    clearSelection: () => setSelectedProductId(null),
    movements: selectedProduct?.kind === "STOCK" ? movementsState.items : [],
    movementsError:
      selectedProduct?.kind === "STOCK" ? movementsState.error : null,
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
    refresh,
    goToPreviousPage,
    goToNextPage,
  };
}
