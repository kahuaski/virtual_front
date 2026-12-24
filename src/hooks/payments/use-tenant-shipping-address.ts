"use client";

import { useCallback, useEffect, useState } from "react";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { tenantsService } from "@/services/tenants.service";
import type { TenantShippingAddress } from "@/types/api";

export interface UseTenantShippingAddressOptions {
  tenantId?: string;
  canEdit: boolean;
}

export function useTenantShippingAddress({
  tenantId,
  canEdit,
}: UseTenantShippingAddressOptions) {
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [isDefaultFallback, setIsDefaultFallback] = useState(true);
  const [label, setLabel] = useState("Base de repartición");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateProvince, setStateProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [countryCode, setCountryCode] = useState("EC");

  const hydrate = useCallback((address: TenantShippingAddress) => {
    setIsDefaultFallback(address.isDefaultFallback);
    setLabel(address.label ?? "");
    setLine1(address.line1);
    setLine2(address.line2 ?? "");
    setCity(address.city);
    setStateProvince(address.stateProvince ?? "");
    setPostalCode(address.postalCode ?? "");
    setCountryCode(address.countryCode || "EC");
  }, []);

  const requestKey = `${tenantId ?? "local"}:${reloadKey}`;

  useEffect(() => {
    const controller = new AbortController();

    tenantsService
      .getShippingAddress(tenantId, controller.signal)
      .then((address) => {
        if (!controller.signal.aborted) {
          hydrate(address);
          setError(null);
          setLoadedKey(requestKey);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        if (!controller.signal.aborted) {
          setError("No se pudo cargar la dirección base de repartición.");
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [hydrate, requestKey, tenantId]);

  const loading = loadedKey !== requestKey;

  const handleSave = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canEdit) {
        return;
      }

      const trimmedLine1 = line1.trim();
      const trimmedCity = city.trim();
      const trimmedCountry = countryCode.trim().toUpperCase() || "EC";
      const errors: string[] = [];

      if (trimmedLine1.length < 4) {
        errors.push("La dirección principal debe tener al menos 4 caracteres.");
      }
      if (trimmedCity.length < 2) {
        errors.push("La ciudad debe tener al menos 2 caracteres.");
      }
      if (!/^[A-Z]{2}$/.test(trimmedCountry)) {
        errors.push("El código de país debe tener 2 letras ISO (ej. EC).");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la dirección de repartición");
        return;
      }

      setSaving(true);
      try {
        const updated = await tenantsService.updateShippingAddress({
          tenantId,
          label: label.trim() || null,
          line1: trimmedLine1,
          line2: line2.trim() || null,
          city: trimmedCity,
          stateProvince: stateProvince.trim() || null,
          postalCode: postalCode.trim() || null,
          countryCode: trimmedCountry,
        });
        hydrate(updated);
        showGlobalSuccess(
          "Dirección base de repartición guardada para cotizaciones y guías Jetby.",
          "Dirección actualizada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSaving(false);
      }
    },
    [
      canEdit,
      city,
      countryCode,
      hydrate,
      label,
      line1,
      line2,
      postalCode,
      stateProvince,
      tenantId,
    ],
  );

  return {
    loading,
    error,
    saving,
    isDefaultFallback,
    label,
    setLabel,
    line1,
    setLine1,
    line2,
    setLine2,
    city,
    setCity,
    stateProvince,
    setStateProvince,
    postalCode,
    setPostalCode,
    countryCode,
    setCountryCode,
    handleSave,
    refresh: () => setReloadKey((current) => current + 1),
  };
}
