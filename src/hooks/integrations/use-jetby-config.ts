"use client";

import { useCallback, useEffect, useState } from "react";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { shippingService } from "@/services/shipping.service";
import type {
  JetbyConfig,
  JetbyTestResponse,
  JetbyWarehouse,
} from "@/types/api";

export interface UseJetbyConfigOptions {
  tenantId?: string;
  displayTenantId: string;
  canWrite: boolean;
}

export function useJetbyConfig({
  tenantId,
  displayTenantId,
  canWrite,
}: UseJetbyConfigOptions) {
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<JetbyConfig | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Form fields
  const [apiKey, setApiKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [originGeoId, setOriginGeoId] = useState("");
  const [originName, setOriginName] = useState("");
  const [defaultCarriersText, setDefaultCarriersText] = useState("");
  const [defaultWeightGrams, setDefaultWeightGrams] = useState("500");
  const [enableCod, setEnableCod] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<JetbyTestResponse | null>(null);

  const hydrate = useCallback((loaded: JetbyConfig) => {
    setConfig(loaded);
    setApiKey("");
    setWebhookSecret("");
    setWarehouseId(
      loaded.warehouseId != null ? String(loaded.warehouseId) : "",
    );
    setOriginGeoId(
      loaded.originGeoId != null ? String(loaded.originGeoId) : "",
    );
    setOriginName(loaded.originName ?? "");
    setDefaultCarriersText(loaded.defaultCarriers.join(", "));
    setDefaultWeightGrams(String(loaded.defaultWeightGrams || 500));
    setEnableCod(loaded.enableCod);
    setIsActive(loaded.configured ? loaded.isActive : true);
  }, []);

  const requestKey = `${displayTenantId}:${reloadKey}`;

  useEffect(() => {
    if (!displayTenantId) {
      return;
    }

    const controller = new AbortController();

    shippingService
      .getJetbyConfig(tenantId, controller.signal)
      .then((loaded) => {
        if (!controller.signal.aborted) {
          hydrate(loaded);
          setTestResult(null);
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
          setError("No se pudo cargar la configuración de Jetby.");
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [displayTenantId, hydrate, requestKey, tenantId]);

  const loading = Boolean(displayTenantId) && loadedKey !== requestKey;

  const applyWarehouse = useCallback((warehouse: JetbyWarehouse) => {
    setWarehouseId(String(warehouse.id));
    if (warehouse.geoId != null) {
      setOriginGeoId(String(warehouse.geoId));
    }
    if (warehouse.nombre.trim()) {
      setOriginName(warehouse.nombre.trim());
    }
  }, []);

  const handleSave = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canWrite) {
        return;
      }

      const trimmedApiKey = apiKey.trim();
      const trimmedWebhook = webhookSecret.trim();
      const trimmedWarehouse = warehouseId.trim();
      const trimmedGeo = originGeoId.trim();
      const trimmedWeight = defaultWeightGrams.trim() || "500";
      const errors: string[] = [];

      if (!config?.hasApiKey && trimmedApiKey.length < 4) {
        errors.push(
          "Debes ingresar la API Key de Jetby (mínimo 4 caracteres) para activar la configuración inicial.",
        );
      }
      if (trimmedApiKey && trimmedApiKey.length < 4) {
        errors.push("La API Key de Jetby debe tener al menos 4 caracteres.");
      }
      if (trimmedWebhook && trimmedWebhook.length < 16) {
        errors.push("El webhookSecret debe tener al menos 16 caracteres.");
      }
      if (trimmedWarehouse && !/^[1-9]\d*$/.test(trimmedWarehouse)) {
        errors.push(
          "El ID de bodega (warehouseId) debe ser un entero positivo.",
        );
      }
      if (trimmedGeo && !/^[1-9]\d*$/.test(trimmedGeo)) {
        errors.push("El Geo ID de origen debe ser un entero positivo.");
      }
      if (
        !/^\d+$/.test(trimmedWeight) ||
        Number(trimmedWeight) < 10 ||
        Number(trimmedWeight) > 500_000
      ) {
        errors.push("El peso por defecto debe estar entre 10 y 500000 gramos.");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la configuración de Jetby");
        return;
      }

      const carriers = defaultCarriersText
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);

      setSaving(true);
      try {
        const saved = await shippingService.saveJetbyConfig({
          tenantId,
          ...(trimmedApiKey ? { apiKey: trimmedApiKey } : {}),
          ...(trimmedWebhook ? { webhookSecret: trimmedWebhook } : {}),
          warehouseId: trimmedWarehouse ? Number(trimmedWarehouse) : null,
          originGeoId: trimmedGeo ? Number(trimmedGeo) : null,
          originName: originName.trim() || null,
          defaultCarriers: carriers,
          defaultWeightGrams: Number(trimmedWeight),
          enableCod,
          isActive,
        });
        hydrate(saved);
        showGlobalSuccess(
          saved.isActive
            ? "Configuración de Jetby guardada y activa para esta empresa."
            : "Configuración de Jetby guardada (inactiva).",
          "Jetby configurado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSaving(false);
      }
    },
    [
      apiKey,
      canWrite,
      config?.hasApiKey,
      defaultCarriersText,
      defaultWeightGrams,
      enableCod,
      hydrate,
      isActive,
      originGeoId,
      originName,
      tenantId,
      warehouseId,
      webhookSecret,
    ],
  );

  const handleTestConnection = useCallback(async () => {
    if (!canWrite) {
      return;
    }
    setTesting(true);
    try {
      const response = await shippingService.testJetbyConnection(tenantId);
      setTestResult(response);
      showGlobalSuccess(
        `Conexión con Jetby verificada (${response.warehouses.length} bodega(s) disponibles).`,
        "Ping Jetby exitoso",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setTesting(false);
    }
  }, [canWrite, tenantId]);

  return {
    loading,
    error,
    config,
    apiKey,
    setApiKey,
    webhookSecret,
    setWebhookSecret,
    warehouseId,
    setWarehouseId,
    originGeoId,
    setOriginGeoId,
    originName,
    setOriginName,
    defaultCarriersText,
    setDefaultCarriersText,
    defaultWeightGrams,
    setDefaultWeightGrams,
    enableCod,
    setEnableCod,
    isActive,
    setIsActive,
    saving,
    testing,
    testResult,
    applyWarehouse,
    handleSave,
    handleTestConnection,
    refresh: () => setReloadKey((current) => current + 1),
  };
}
