"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { productUnitsService } from "@/services/product-units.service";
import type {
  ManualProductUnitStatus,
  ProductUnit,
  ProductUnitStatus,
} from "@/types/api";

const PAGE_LIMIT = 15;
const MONEY_REGEX = /^\d+(\.\d{1,2})?$/;

export const productUnitStatusLabels: Record<ProductUnitStatus, string> = {
  AVAILABLE: "Disponible",
  RESERVED: "Reservada",
  SOLD: "Vendida",
  DAMAGED: "Dañada",
  RETURNED: "Devuelta",
};

export const MANUAL_UNIT_STATUS_OPTIONS: readonly ManualProductUnitStatus[] = [
  "AVAILABLE",
  "DAMAGED",
  "RETURNED",
];

export function useProductUnits(productId: string, tenantId?: string) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | ProductUnitStatus>(
    "ALL",
  );
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [state, setState] = useState<{
    items: ProductUnit[];
    total: number;
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  });

  const [code, setCode] = useState("");
  const [unitPriceAmount, setUnitPriceAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [creating, setCreating] = useState(false);
  const [updatingUnitId, setUpdatingUnitId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    productUnitsService
      .list(
        productId,
        {
          tenantId,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page,
          limit: PAGE_LIMIT,
        },
        controller.signal,
      )
      .then((response) => {
        setState({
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
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudieron cargar las unidades físicas del producto.",
        }));
      });

    return () => controller.abort();
  }, [page, productId, reloadKey, statusFilter, tenantId]);

  const refresh = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleCreateUnit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedCode = code.trim();
      const trimmedPrice = unitPriceAmount.trim();
      const normalizedCurrency = currency.trim().toUpperCase() || "USD";
      const validationErrors: string[] = [];

      if (!trimmedCode) {
        validationErrors.push(
          "Ingresa el código o serie único de la unidad física.",
        );
      }
      if (!MONEY_REGEX.test(trimmedPrice) || Number(trimmedPrice) <= 0) {
        validationErrors.push(
          "Ingresa un precio válido mayor a 0 (ej. 120.00).",
        );
      }
      if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
        validationErrors.push("La divisa debe tener 3 letras (ej. USD).");
      }

      if (validationErrors.length > 0) {
        showGlobalValidationAlert(validationErrors);
        return;
      }

      setCreating(true);
      try {
        const created = await productUnitsService.create(productId, {
          tenantId,
          code: trimmedCode,
          unitPriceAmount: trimmedPrice,
          currency: normalizedCurrency,
        });
        setState((prev) => ({
          ...prev,
          items: [created, ...prev.items],
          total: prev.total + 1,
        }));
        setCode("");
        showGlobalSuccess(
          `Unidad ${created.code} registrada como disponible.`,
          "Unidad creada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setCreating(false);
      }
    },
    [code, currency, productId, tenantId, unitPriceAmount],
  );

  const handleTransitionStatus = useCallback(
    async (unit: ProductUnit, nextStatus: ManualProductUnitStatus) => {
      if (unit.status === nextStatus) {
        return;
      }

      setUpdatingUnitId(unit.id);
      try {
        const updated = await productUnitsService.transitionStatus(
          productId,
          unit.id,
          {
            tenantId,
            status: nextStatus,
          },
        );
        setState((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        }));
        showGlobalSuccess(
          `Unidad ${updated.code} actualizada a ${productUnitStatusLabels[updated.status]}.`,
          "Estado de unidad actualizado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setUpdatingUnitId(null);
      }
    },
    [productId, tenantId],
  );

  const totalPages = Math.max(1, Math.ceil(state.total / PAGE_LIMIT));

  return {
    items: state.items,
    total: state.total,
    loading: state.loading,
    error: state.error,
    statusFilter,
    setStatusFilter: (next: "ALL" | ProductUnitStatus) => {
      setStatusFilter(next);
      setPage(1);
    },
    page,
    totalPages,
    code,
    setCode,
    unitPriceAmount,
    setUnitPriceAmount,
    currency,
    setCurrency,
    creating,
    updatingUnitId,
    handleCreateUnit,
    handleTransitionStatus,
    refresh,
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
