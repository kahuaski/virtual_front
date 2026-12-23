"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { offersService } from "@/services/offers.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type {
  OfferActivationMode,
  OfferStatus,
  OfferType,
  Product,
  ProductOffer,
} from "@/types/api";

export type OfferStatusFilter = "ALL" | OfferStatus;

export interface OfferPricePreview {
  basePrice: string;
  discountAmount: string;
  finalPrice: string;
  currency: string;
}

const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
const ISO_CURRENCY_PATTERN = /^[A-Z]{3}$/;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) {
    return "";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

export function calculateOfferPreview(
  basePriceRaw: string | null,
  currency: string,
  type: OfferType,
  valueRaw: string,
): OfferPricePreview | null {
  if (!basePriceRaw || !MONEY_PATTERN.test(basePriceRaw.trim())) {
    return null;
  }
  if (!MONEY_PATTERN.test(valueRaw.trim())) {
    return null;
  }

  const baseCents = Math.round(Number(basePriceRaw.trim()) * 100);
  const valNum = Number(valueRaw.trim());
  if (!Number.isFinite(baseCents) || baseCents <= 0 || valNum <= 0) {
    return null;
  }

  let discountCents = 0;
  if (type === "PERCENTAGE") {
    if (valNum > 100) {
      return null;
    }
    discountCents = Math.min(baseCents, Math.round((baseCents * valNum) / 100));
  } else {
    discountCents = Math.min(baseCents, Math.round(valNum * 100));
  }

  const finalCents = Math.max(0, baseCents - discountCents);

  return {
    basePrice: (baseCents / 100).toFixed(2),
    discountAmount: (discountCents / 100).toFixed(2),
    finalPrice: (finalCents / 100).toFixed(2),
    currency,
  };
}

function resolveProductReferencePrice(product: Product): {
  amount: string | null;
  currency: string;
} {
  if (product.inventory?.unitPriceAmount) {
    return {
      amount: product.inventory.unitPriceAmount,
      currency: product.inventory.currency || "USD",
    };
  }
  if (product.pricing?.basePrice) {
    return {
      amount: product.pricing.basePrice,
      currency: product.pricing.currency || "USD",
    };
  }
  const activeVariants = (product.variants ?? []).filter(
    (variant) => variant.isActive,
  );
  if (activeVariants.length > 0) {
    const cheapest = activeVariants.reduce((min, item) =>
      Number(item.unitPriceAmount) < Number(min.unitPriceAmount) ? item : min,
    );
    return {
      amount: cheapest.unitPriceAmount,
      currency: cheapest.currency || "USD",
    };
  }
  return { amount: null, currency: "USD" };
}

export interface UseProductOffersOptions {
  product: Product;
  effectiveTenantId?: string;
  canWriteCatalog: boolean;
  onPricingChanged: () => void | Promise<void>;
}

export function useProductOffers({
  product,
  effectiveTenantId,
  canWriteCatalog,
  onPricingChanged,
}: UseProductOffersOptions) {
  const productsSyncVersion = useRealtimeResourceVersion("products");
  const referencePrice = useMemo(
    () => resolveProductReferencePrice(product),
    [product],
  );

  const [offers, setOffers] = useState<ProductOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OfferStatusFilter>("ALL");
  const [reloadKey, setReloadKey] = useState(0);

  // Create / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<OfferType>("PERCENTAGE");
  const [value, setValue] = useState("");
  const [currency, setCurrency] = useState(referencePrice.currency);
  const [activationMode, setActivationMode] =
    useState<OfferActivationMode>("DIRECT");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [maxUnits, setMaxUnits] = useState("");
  const [minQuantity, setMinQuantity] = useState("1");
  const [badgeText, setBadgeText] = useState("");

  const [savingOffer, setSavingOffer] = useState(false);
  const [togglingOfferId, setTogglingOfferId] = useState<string | null>(null);
  const [confirmCancelOfferId, setConfirmCancelOfferId] = useState<
    string | null
  >(null);
  const [cancellingOfferId, setCancellingOfferId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();

    offersService
      .list(
        product.id,
        {
          page: 1,
          limit: 50,
          tenantId: effectiveTenantId,
          ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
        },
        controller.signal,
      )
      .then((res) => {
        if (!controller.signal.aborted) {
          setOffers(res.items);
          setError(null);
          setLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setError("No se pudieron cargar las ofertas de este producto.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [
    effectiveTenantId,
    product.id,
    productsSyncVersion,
    reloadKey,
    statusFilter,
  ]);

  const refreshOffers = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const resetForm = useCallback(() => {
    setEditingOfferId(null);
    setName("");
    setType("PERCENTAGE");
    setValue("");
    setCurrency(referencePrice.currency);
    setActivationMode("DIRECT");
    setStartsAt("");
    setEndsAt("");
    setMaxUnits("");
    setMinQuantity("1");
    setBadgeText("");
  }, [referencePrice.currency]);

  const openCreateForm = useCallback(() => {
    resetForm();
    setFormOpen(true);
  }, [resetForm]);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    resetForm();
  }, [resetForm]);

  const startEditOffer = useCallback(
    (offer: ProductOffer) => {
      setEditingOfferId(offer.id);
      setName(offer.name);
      setType(offer.type);
      setValue(offer.value);
      setCurrency(offer.currency ?? referencePrice.currency);
      setActivationMode(offer.activationMode);
      setStartsAt(toDateTimeLocalValue(offer.startsAt));
      setEndsAt(toDateTimeLocalValue(offer.endsAt));
      setMaxUnits(offer.maxUnits != null ? String(offer.maxUnits) : "");
      setMinQuantity(String(offer.minQuantity ?? 1));
      setBadgeText(offer.badgeText ?? "");
      setFormOpen(true);
    },
    [referencePrice.currency],
  );

  const preview = useMemo(
    () =>
      calculateOfferPreview(
        referencePrice.amount,
        type === "FIXED_AMOUNT"
          ? currency.trim().toUpperCase() || referencePrice.currency
          : referencePrice.currency,
        type,
        value,
      ),
    [currency, referencePrice.amount, referencePrice.currency, type, value],
  );

  const handleSubmitOffer = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canWriteCatalog) {
        return;
      }

      const errors: string[] = [];
      const trimmedName = name.trim();
      const trimmedValue = value.trim();
      const trimmedCurrency = currency.trim().toUpperCase();
      const trimmedMaxUnits = maxUnits.trim();
      const trimmedMinQty = minQuantity.trim() || "1";
      const trimmedBadge = badgeText.trim();

      if (!trimmedName) {
        errors.push("El nombre de la oferta es obligatorio.");
      }

      if (!MONEY_PATTERN.test(trimmedValue) || Number(trimmedValue) <= 0) {
        errors.push(
          "Ingresa un valor de descuento válido mayor que 0 (ej. 15 o 5.00).",
        );
      } else if (type === "PERCENTAGE" && Number(trimmedValue) > 100) {
        errors.push("El porcentaje de descuento no puede superar el 100%.");
      }

      if (
        type === "FIXED_AMOUNT" &&
        !ISO_CURRENCY_PATTERN.test(trimmedCurrency)
      ) {
        errors.push(
          "La moneda debe tener 3 letras ISO (ej. USD) para descuentos de monto fijo.",
        );
      }

      const parsedStartsAt = fromDateTimeLocalValue(startsAt);
      const parsedEndsAt = fromDateTimeLocalValue(endsAt);

      if (startsAt.trim() && !parsedStartsAt) {
        errors.push("La fecha de inicio no es válida.");
      }
      if (endsAt.trim() && !parsedEndsAt) {
        errors.push("La fecha de fin no es válida.");
      }

      if (
        activationMode === "SCHEDULED" &&
        (!parsedStartsAt || !parsedEndsAt)
      ) {
        errors.push(
          "Las ofertas programadas requieren fecha y hora de inicio y fin.",
        );
      }

      if (
        parsedStartsAt &&
        parsedEndsAt &&
        new Date(parsedStartsAt) >= new Date(parsedEndsAt)
      ) {
        errors.push("La fecha de inicio debe ser anterior a la fecha de fin.");
      }

      if (trimmedMaxUnits && !POSITIVE_INT_PATTERN.test(trimmedMaxUnits)) {
        errors.push(
          "El cupo máximo de unidades debe ser un entero mayor o igual a 1.",
        );
      }

      if (!POSITIVE_INT_PATTERN.test(trimmedMinQty)) {
        errors.push("La cantidad mínima debe ser un entero mayor o igual a 1.");
      }

      if (trimmedBadge.length > 60) {
        errors.push(
          "La etiqueta promocional no puede superar los 60 caracteres.",
        );
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(
          errors,
          "Revisa la configuración de la oferta",
        );
        return;
      }

      setSavingOffer(true);
      try {
        const normalizedValue = Number(trimmedValue).toFixed(2);
        const commonFields = {
          tenantId: effectiveTenantId,
          name: trimmedName,
          type,
          value: normalizedValue,
          currency: type === "FIXED_AMOUNT" ? trimmedCurrency : null,
          maxUnits: trimmedMaxUnits ? Number(trimmedMaxUnits) : null,
          minQuantity: Number(trimmedMinQty),
          badgeText: trimmedBadge || null,
          startsAt: parsedStartsAt,
          endsAt: parsedEndsAt,
        };

        if (editingOfferId) {
          const updated = await offersService.update(
            product.id,
            editingOfferId,
            commonFields,
          );
          setOffers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          showGlobalSuccess(
            `Oferta "${updated.name}" actualizada correctamente.`,
            "Oferta guardada",
          );
        } else {
          const created = await offersService.create(product.id, {
            ...commonFields,
            activationMode,
          });
          setOffers((prev) => [created, ...prev]);
          showGlobalSuccess(
            `Oferta "${created.name}" creada correctamente.`,
            "Oferta creada",
          );
        }

        closeForm();
        await onPricingChanged();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSavingOffer(false);
      }
    },
    [
      activationMode,
      badgeText,
      canWriteCatalog,
      closeForm,
      currency,
      editingOfferId,
      effectiveTenantId,
      endsAt,
      maxUnits,
      minQuantity,
      name,
      onPricingChanged,
      product.id,
      startsAt,
      type,
      value,
    ],
  );

  const handleActivateOffer = useCallback(
    async (offer: ProductOffer) => {
      if (!canWriteCatalog) {
        return;
      }
      setTogglingOfferId(offer.id);
      try {
        const updated = await offersService.activate(
          product.id,
          offer.id,
          effectiveTenantId,
        );
        setOffers((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        showGlobalSuccess(
          `Oferta "${updated.name}" activada.`,
          "Oferta activa",
        );
        await onPricingChanged();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setTogglingOfferId(null);
      }
    },
    [canWriteCatalog, effectiveTenantId, onPricingChanged, product.id],
  );

  const handleDeactivateOffer = useCallback(
    async (offer: ProductOffer) => {
      if (!canWriteCatalog) {
        return;
      }
      setTogglingOfferId(offer.id);
      try {
        const updated = await offersService.deactivate(
          product.id,
          offer.id,
          effectiveTenantId,
        );
        setOffers((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        showGlobalSuccess(
          `Oferta "${updated.name}" pausada.`,
          "Oferta pausada",
        );
        await onPricingChanged();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setTogglingOfferId(null);
      }
    },
    [canWriteCatalog, effectiveTenantId, onPricingChanged, product.id],
  );

  const handleCancelOffer = useCallback(
    async (offer: ProductOffer) => {
      if (!canWriteCatalog) {
        return;
      }
      setCancellingOfferId(offer.id);
      try {
        await offersService.remove(product.id, offer.id, effectiveTenantId);
        setConfirmCancelOfferId(null);
        if (editingOfferId === offer.id) {
          closeForm();
        }
        setOffers((prev) =>
          prev.map((item) =>
            item.id === offer.id
              ? { ...item, status: "CANCELLED", effectiveStatus: "CANCELLED" }
              : item,
          ),
        );
        showGlobalSuccess(
          `Oferta "${offer.name}" cancelada.`,
          "Oferta cancelada",
        );
        await onPricingChanged();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setCancellingOfferId(null);
      }
    },
    [
      canWriteCatalog,
      closeForm,
      editingOfferId,
      effectiveTenantId,
      onPricingChanged,
      product.id,
    ],
  );

  return {
    offers,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    refreshOffers,
    referencePrice,
    preview,
    // Form state
    formOpen,
    editingOfferId,
    openCreateForm,
    closeForm,
    startEditOffer,
    name,
    setName,
    type,
    setType,
    value,
    setValue,
    currency,
    setCurrency,
    activationMode,
    setActivationMode,
    startsAt,
    setStartsAt,
    endsAt,
    setEndsAt,
    maxUnits,
    setMaxUnits,
    minQuantity,
    setMinQuantity,
    badgeText,
    setBadgeText,
    savingOffer,
    handleSubmitOffer,
    // Lifecycle actions
    togglingOfferId,
    handleActivateOffer,
    handleDeactivateOffer,
    confirmCancelOfferId,
    setConfirmCancelOfferId,
    cancellingOfferId,
    handleCancelOffer,
  };
}
