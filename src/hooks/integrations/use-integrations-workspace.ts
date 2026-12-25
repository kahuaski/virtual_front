"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  BULK_CSV_TEMPLATE,
  BULK_JSON_SAMPLE,
  parseBulkProductsCsv,
  parseBulkProductsJson,
} from "@/lib/catalog/bulk-products-parser";
import { getApiBaseUrl } from "@/lib/http/client";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { integrationsService } from "@/services/integrations.service";
import { productsService } from "@/services/products.service";
import { tenantsService } from "@/services/tenants.service";
import type {
  BulkProductItemInput,
  BulkUpsertProductsReport,
  CatalogFieldMapping,
  CatalogSyncAuthType,
  CatalogSyncSource,
  RunCatalogSyncResponse,
  Tenant,
  TenantApiKey,
  TenantApiKeyScope,
} from "@/types/api";

export type IntegrationsTab =
  "bulk" | "sources" | "api-keys" | "feeds" | "jetby";
export type BulkInputMode = "csv" | "json";

const BULK_CHUNK_SIZE = 200;

export const syncAuthTypeLabels: Record<CatalogSyncAuthType, string> = {
  NONE: "Sin autenticación (pública)",
  BEARER: "Bearer Token (Authorization)",
  API_KEY_HEADER: "Header API Key personalizado",
};

export interface SyncSourceFormState {
  name: string;
  sourceKey: string;
  endpointUrl: string;
  authType: CatalogSyncAuthType;
  authHeaderName: string;
  authSecret: string;
  itemsPath: string;
  autoCreateCategories: boolean;
  isActive: boolean;
  mapExternalId: string;
  mapName: string;
  mapDescription: string;
  mapPrice: string;
  mapStock: string;
  mapCurrency: string;
  mapDefaultCurrency: string;
  mapDefaultStock: string;
  mapCategoryName: string;
  mapImageUrl: string;
  mapWeightGrams: string;
}

const emptySourceForm: SyncSourceFormState = {
  name: "",
  sourceKey: "",
  endpointUrl: "",
  authType: "NONE",
  authHeaderName: "x-api-key",
  authSecret: "",
  itemsPath: "",
  autoCreateCategories: true,
  isActive: true,
  mapExternalId: "",
  mapName: "",
  mapDescription: "",
  mapPrice: "",
  mapStock: "",
  mapCurrency: "",
  mapDefaultCurrency: "USD",
  mapDefaultStock: "0",
  mapCategoryName: "",
  mapImageUrl: "",
  mapWeightGrams: "",
};

function toSourceForm(source: CatalogSyncSource): SyncSourceFormState {
  const m = source.fieldMapping ?? {};
  return {
    name: source.name,
    sourceKey: source.sourceKey,
    endpointUrl: source.endpointUrl,
    authType: source.authType,
    authHeaderName: source.authHeaderName ?? "x-api-key",
    authSecret: "",
    itemsPath: source.itemsPath ?? "",
    autoCreateCategories: source.autoCreateCategories,
    isActive: source.isActive,
    mapExternalId: m.externalId ?? "",
    mapName: m.name ?? "",
    mapDescription: m.description ?? "",
    mapPrice: m.price ?? "",
    mapStock: m.stock ?? "",
    mapCurrency: m.currency ?? "",
    mapDefaultCurrency: m.defaultCurrency ?? "USD",
    mapDefaultStock:
      m.defaultStock !== undefined ? String(m.defaultStock) : "0",
    mapCategoryName: m.categoryName ?? "",
    mapImageUrl: m.imageUrl ?? "",
    mapWeightGrams: m.weightGrams ?? "",
  };
}

function buildFieldMapping(
  form: SyncSourceFormState,
): CatalogFieldMapping | null {
  const mapping: CatalogFieldMapping = {};
  if (form.mapExternalId.trim()) mapping.externalId = form.mapExternalId.trim();
  if (form.mapName.trim()) mapping.name = form.mapName.trim();
  if (form.mapDescription.trim())
    mapping.description = form.mapDescription.trim();
  if (form.mapPrice.trim()) mapping.price = form.mapPrice.trim();
  if (form.mapStock.trim()) mapping.stock = form.mapStock.trim();
  if (form.mapCurrency.trim()) mapping.currency = form.mapCurrency.trim();
  if (/^[A-Z]{3}$/.test(form.mapDefaultCurrency.trim().toUpperCase())) {
    mapping.defaultCurrency = form.mapDefaultCurrency.trim().toUpperCase();
  }
  if (/^\d+$/.test(form.mapDefaultStock.trim())) {
    mapping.defaultStock = Number(form.mapDefaultStock.trim());
  }
  if (form.mapCategoryName.trim())
    mapping.categoryName = form.mapCategoryName.trim();
  if (form.mapImageUrl.trim()) mapping.imageUrl = form.mapImageUrl.trim();
  if (form.mapWeightGrams.trim())
    mapping.weightGrams = form.mapWeightGrams.trim();

  return Object.keys(mapping).length > 0 ? mapping : null;
}

export function useIntegrationsWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteCatalog = hasPermission("catalog:write");
  const canManageApiKeys =
    hasPermission("settings:read") &&
    (isSuperAdmin || user?.role === "TENANT_ADMIN");

  const [activeTab, setActiveTab] = useState<IntegrationsTab>("bulk");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState(
    user?.tenantId ?? "",
  );
  const [reloadKey, setReloadKey] = useState(0);

  // Tab 1: Bulk upsert (WI-049)
  const [bulkMode, setBulkMode] = useState<BulkInputMode>("csv");
  const [bulkSourceName, setBulkSourceName] = useState("EXCEL_PANEL");
  const [autoCreateCategories, setAutoCreateCategories] = useState(true);
  const [rawBulkText, setRawBulkText] = useState("");
  const [parsedItems, setParsedItems] = useState<BulkProductItemInput[]>([]);
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [runningBulk, setRunningBulk] = useState(false);
  const [bulkReport, setBulkReport] = useState<BulkUpsertProductsReport | null>(
    null,
  );

  // Tab 2: Pull sync sources (WI-050)
  const [sources, setSources] = useState<CatalogSyncSource[]>([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [sourceEditorOpen, setSourceEditorOpen] = useState(false);
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [sourceForm, setSourceForm] =
    useState<SyncSourceFormState>(emptySourceForm);
  const [savingSource, setSavingSource] = useState(false);
  const [syncingSourceId, setSyncingSourceId] = useState<string | null>(null);
  const [deletingSourceId, setDeletingSourceId] = useState<string | null>(null);
  const [lastSyncResponse, setLastSyncResponse] =
    useState<RunCatalogSyncResponse | null>(null);

  // Tab 3: API keys (WI-051)
  const [apiKeys, setApiKeys] = useState<TenantApiKey[]>([]);
  const [apiKeysLoading, setApiKeysLoading] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyReadScope, setNewKeyReadScope] = useState(true);
  const [newKeyWriteScope, setNewKeyWriteScope] = useState(true);
  const [newKeyExpiresAt, setNewKeyExpiresAt] = useState("");
  const [creatingApiKey, setCreatingApiKey] = useState(false);
  const [revokingKeyId, setRevokingKeyId] = useState<string | null>(null);
  const [createdPlainKey, setCreatedPlainKey] = useState<{
    name: string;
    plainKey: string;
  } | null>(null);

  // Tab 4: Public feeds (WI-052)
  const [feedBaseUrl, setFeedBaseUrl] = useState(
    "https://e-commerce-ciem.vercel.app",
  );
  const [feedLimit, setFeedLimit] = useState("250");

  const effectiveTenantId = isSuperAdmin
    ? selectedTenantId
    : (user?.tenantId ?? "");

  const selectedTenant = useMemo(
    () => tenants.find((item) => item.id === effectiveTenantId) ?? null,
    [effectiveTenantId, tenants],
  );

  useEffect(() => {
    if (!isSuperAdmin) {
      return;
    }

    const controller = new AbortController();
    tenantsService
      .list({ page: 1, limit: 100 })
      .then((response) => {
        if (!controller.signal.aborted) {
          setTenants(response.items);
          setSelectedTenantId(
            (current) => current || response.items[0]?.id || "",
          );
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
      });

    return () => controller.abort();
  }, [isSuperAdmin]);

  // Load pull sync sources
  useEffect(() => {
    if (!effectiveTenantId) {
      return;
    }

    const controller = new AbortController();
    const tenantParam = isSuperAdmin ? effectiveTenantId : undefined;

    integrationsService
      .listCatalogSources(tenantParam, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setSources(response.items);
          setSourcesLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        setSourcesLoading(false);
      });

    return () => controller.abort();
  }, [effectiveTenantId, isSuperAdmin, reloadKey]);

  // Load API keys
  useEffect(() => {
    if (!canManageApiKeys || !effectiveTenantId) {
      return;
    }

    const controller = new AbortController();
    const tenantParam = isSuperAdmin ? effectiveTenantId : undefined;

    integrationsService
      .listApiKeys(tenantParam, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setApiKeys(response.items);
          setApiKeysLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        setApiKeysLoading(false);
      });

    return () => controller.abort();
  }, [canManageApiKeys, effectiveTenantId, isSuperAdmin, reloadKey]);

  const refresh = useCallback(() => {
    setSourcesLoading(true);
    if (canManageApiKeys) {
      setApiKeysLoading(true);
    }
    setReloadKey((current) => current + 1);
  }, [canManageApiKeys]);

  // Tab 1 handlers
  const handleBulkTextChange = useCallback(
    (nextText: string, modeOverride?: BulkInputMode) => {
      const mode = modeOverride ?? bulkMode;
      setRawBulkText(nextText);
      setBulkReport(null);

      if (!nextText.trim()) {
        setParsedItems([]);
        setParseWarnings([]);
        return;
      }

      const parsed =
        mode === "csv"
          ? parseBulkProductsCsv(nextText)
          : parseBulkProductsJson(nextText);
      setParsedItems(parsed.items);
      setParseWarnings(parsed.warnings);
    },
    [bulkMode],
  );

  const handleBulkModeChange = useCallback((nextMode: BulkInputMode) => {
    setBulkMode(nextMode);
    setRawBulkText("");
    setParsedItems([]);
    setParseWarnings([]);
    setBulkReport(null);
  }, []);

  const handleBulkFileSelected = useCallback(
    async (file: File | null) => {
      if (!file) {
        return;
      }
      const detectedMode: BulkInputMode = file.name
        .toLowerCase()
        .endsWith(".json")
        ? "json"
        : "csv";
      setBulkMode(detectedMode);
      const content = await file.text();
      handleBulkTextChange(content, detectedMode);
    },
    [handleBulkTextChange],
  );

  const loadSampleBulkData = useCallback(() => {
    if (bulkMode === "csv") {
      handleBulkTextChange(BULK_CSV_TEMPLATE, "csv");
    } else {
      handleBulkTextChange(BULK_JSON_SAMPLE, "json");
    }
  }, [bulkMode, handleBulkTextChange]);

  const downloadCsvTemplate = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    const blob = new Blob([BULK_CSV_TEMPLATE], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "plantilla-productos-masiva.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, []);

  const executeBulkUpsert = useCallback(
    async (dryRun: boolean) => {
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      if (parsedItems.length === 0) {
        showGlobalValidationAlert([
          "Carga un archivo CSV/JSON o pega datos válidos antes de ejecutar la importación.",
        ]);
        return;
      }

      setRunningBulk(true);
      setBulkReport(null);

      try {
        const aggregated: BulkUpsertProductsReport = {
          dryRun,
          total: 0,
          created: 0,
          updated: 0,
          failed: 0,
          results: [],
        };

        for (
          let offset = 0;
          offset < parsedItems.length;
          offset += BULK_CHUNK_SIZE
        ) {
          const chunk = parsedItems.slice(offset, offset + BULK_CHUNK_SIZE);
          const response = await productsService.bulkUpsert({
            tenantId: isSuperAdmin ? effectiveTenantId : undefined,
            externalSource: bulkSourceName.trim() || "BULK",
            autoCreateCategories,
            dryRun,
            items: chunk,
          });

          aggregated.total += response.total;
          aggregated.created += response.created;
          aggregated.updated += response.updated;
          aggregated.failed += response.failed;
          aggregated.results.push(
            ...response.results.map((row) => ({
              ...row,
              index: offset + row.index,
            })),
          );
        }

        setBulkReport(aggregated);
        showGlobalSuccess(
          dryRun
            ? `Simulación completada: ${aggregated.created} por crear, ${aggregated.updated} por actualizar, ${aggregated.failed} con error.`
            : `Carga completada: ${aggregated.created} creados, ${aggregated.updated} actualizados, ${aggregated.failed} fallidos.`,
          dryRun ? "Simulación (Dry Run)" : "Carga masiva finalizada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setRunningBulk(false);
      }
    },
    [
      autoCreateCategories,
      bulkSourceName,
      canWriteCatalog,
      effectiveTenantId,
      isSuperAdmin,
      parsedItems,
    ],
  );

  // Tab 2 handlers (Pull sync sources)
  const updateSourceField = useCallback(
    <K extends keyof SyncSourceFormState>(
      field: K,
      value: SyncSourceFormState[K],
    ) => {
      setSourceForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const openCreateSource = useCallback(() => {
    setEditingSourceId(null);
    setSourceForm(emptySourceForm);
    setSourceEditorOpen(true);
  }, []);

  const openEditSource = useCallback((source: CatalogSyncSource) => {
    setEditingSourceId(source.id);
    setSourceForm(toSourceForm(source));
    setSourceEditorOpen(true);
  }, []);

  const closeSourceEditor = useCallback(() => {
    setSourceEditorOpen(false);
    setEditingSourceId(null);
    setSourceForm(emptySourceForm);
  }, []);

  const handleSaveSource = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      const errors: string[] = [];
      if (sourceForm.name.trim().length < 2) {
        errors.push("El nombre de la fuente debe tener al menos 2 caracteres.");
      }
      if (
        !editingSourceId &&
        !/^[A-Za-z0-9_-]{2,64}$/.test(sourceForm.sourceKey.trim())
      ) {
        errors.push(
          "El código sourceKey solo permite letras, números, guion y guion bajo (2–64 caracteres).",
        );
      }
      try {
        const parsedUrl = new URL(sourceForm.endpointUrl.trim());
        if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
          errors.push(
            "La URL del endpoint debe iniciar con http:// o https://.",
          );
        }
      } catch {
        errors.push("Ingresa una URL externa válida.");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la fuente de sincronización");
        return;
      }

      const fieldMapping = buildFieldMapping(sourceForm);

      setSavingSource(true);
      try {
        if (editingSourceId) {
          const updated = await integrationsService.updateCatalogSource(
            editingSourceId,
            {
              tenantId: isSuperAdmin ? effectiveTenantId : undefined,
              name: sourceForm.name.trim(),
              endpointUrl: sourceForm.endpointUrl.trim(),
              authType: sourceForm.authType,
              authHeaderName:
                sourceForm.authType === "API_KEY_HEADER"
                  ? sourceForm.authHeaderName.trim() || "x-api-key"
                  : null,
              ...(sourceForm.authSecret.trim()
                ? { authSecret: sourceForm.authSecret.trim() }
                : {}),
              itemsPath: sourceForm.itemsPath.trim() || null,
              fieldMapping,
              autoCreateCategories: sourceForm.autoCreateCategories,
              isActive: sourceForm.isActive,
            },
          );
          setSources((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          showGlobalSuccess(
            `Fuente "${updated.name}" actualizada.`,
            "Fuente guardada",
          );
        } else {
          const created = await integrationsService.createCatalogSource({
            tenantId: isSuperAdmin ? effectiveTenantId : undefined,
            name: sourceForm.name.trim(),
            sourceKey: sourceForm.sourceKey.trim(),
            endpointUrl: sourceForm.endpointUrl.trim(),
            authType: sourceForm.authType,
            authHeaderName:
              sourceForm.authType === "API_KEY_HEADER"
                ? sourceForm.authHeaderName.trim() || "x-api-key"
                : null,
            authSecret:
              sourceForm.authType !== "NONE"
                ? sourceForm.authSecret.trim() || null
                : null,
            itemsPath: sourceForm.itemsPath.trim() || null,
            fieldMapping,
            autoCreateCategories: sourceForm.autoCreateCategories,
            isActive: sourceForm.isActive,
          });
          setSources((prev) => [created, ...prev]);
          showGlobalSuccess(
            `Fuente externa "${created.name}" creada.`,
            "Fuente registrada",
          );
        }

        closeSourceEditor();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSavingSource(false);
      }
    },
    [
      canWriteCatalog,
      closeSourceEditor,
      editingSourceId,
      effectiveTenantId,
      isSuperAdmin,
      sourceForm,
    ],
  );

  const handleRunSourceSync = useCallback(
    async (source: CatalogSyncSource, dryRun: boolean) => {
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      setSyncingSourceId(source.id);
      setLastSyncResponse(null);
      try {
        const result = await integrationsService.runCatalogSync(source.id, {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          dryRun,
        });
        setLastSyncResponse(result);
        showGlobalSuccess(
          dryRun
            ? `Simulación de "${source.name}": ${result.fetchedCount} registros leídos (${result.report.created} crear, ${result.report.updated} actualizar).`
            : `Sincronización de "${source.name}" completada (${result.report.created} creados, ${result.report.updated} actualizados, ${result.report.failed} fallidos).`,
          dryRun ? "Simulación Pull" : "Sincronización Pull completada",
        );
        refresh();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSyncingSourceId(null);
      }
    },
    [canWriteCatalog, effectiveTenantId, isSuperAdmin, refresh],
  );

  const handleDeleteSource = useCallback(
    async (source: CatalogSyncSource) => {
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      setDeletingSourceId(source.id);
      try {
        await integrationsService.removeCatalogSource(
          source.id,
          isSuperAdmin ? effectiveTenantId : undefined,
        );
        setSources((prev) => prev.filter((item) => item.id !== source.id));
        showGlobalSuccess(
          `Fuente "${source.name}" eliminada.`,
          "Fuente eliminada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDeletingSourceId(null);
      }
    },
    [canWriteCatalog, effectiveTenantId, isSuperAdmin],
  );

  // Tab 3 handlers (API Keys)
  const handleCreateApiKey = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canManageApiKeys || !effectiveTenantId) {
        return;
      }

      const scopes: TenantApiKeyScope[] = [];
      if (newKeyReadScope) scopes.push("catalog:read");
      if (newKeyWriteScope) scopes.push("catalog:write");

      const errors: string[] = [];
      if (newKeyName.trim().length < 2) {
        errors.push("Indica un nombre descriptivo para la API Key.");
      }
      if (scopes.length === 0) {
        errors.push("Selecciona al menos un permiso (lectura o escritura).");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la nueva API Key");
        return;
      }

      setCreatingApiKey(true);
      try {
        const result = await integrationsService.createApiKey({
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          name: newKeyName.trim(),
          scopes,
          expiresAt: newKeyExpiresAt
            ? new Date(`${newKeyExpiresAt}T23:59:59.000Z`).toISOString()
            : null,
        });
        setApiKeys((prev) => [result.apiKey, ...prev]);
        setCreatedPlainKey({
          name: result.apiKey.name,
          plainKey: result.plainKey,
        });
        setNewKeyName("");
        setNewKeyExpiresAt("");
        showGlobalSuccess(
          "API Key generada. Cópiala ahora porque no volverá a mostrarse.",
          "API Key creada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setCreatingApiKey(false);
      }
    },
    [
      canManageApiKeys,
      effectiveTenantId,
      isSuperAdmin,
      newKeyExpiresAt,
      newKeyName,
      newKeyReadScope,
      newKeyWriteScope,
    ],
  );

  const handleRevokeApiKey = useCallback(
    async (apiKey: TenantApiKey) => {
      if (!canManageApiKeys || !effectiveTenantId) {
        return;
      }

      setRevokingKeyId(apiKey.id);
      try {
        await integrationsService.revokeApiKey(
          apiKey.id,
          isSuperAdmin ? effectiveTenantId : undefined,
        );
        const nowIso = new Date().toISOString();
        setApiKeys((prev) =>
          prev.map((item) =>
            item.id === apiKey.id
              ? { ...item, isActive: false, revokedAt: nowIso }
              : item,
          ),
        );
        showGlobalSuccess(
          `API Key "${apiKey.name}" revocada al instante.`,
          "Clave revocada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setRevokingKeyId(null);
      }
    },
    [canManageApiKeys, effectiveTenantId, isSuperAdmin],
  );

  // Tab 4 computed URLs
  const feedUrls = useMemo(() => {
    const apiBase = getApiBaseUrl();
    const params = new URLSearchParams();
    if (selectedTenant?.slug) {
      params.set("tenantSlug", selectedTenant.slug);
    } else if (effectiveTenantId) {
      params.set("tenantId", effectiveTenantId);
    }
    if (feedBaseUrl.trim()) {
      params.set("baseUrl", feedBaseUrl.trim());
    }
    const parsedLimit = Number.parseInt(feedLimit, 10);
    if (
      Number.isInteger(parsedLimit) &&
      parsedLimit >= 1 &&
      parsedLimit <= 1000
    ) {
      params.set("limit", String(parsedLimit));
    }

    const qs = params.toString();
    const suffix = qs ? `?${qs}` : "";

    return {
      metaCsvUrl: `${apiBase}/storefront/feeds/meta.csv${suffix}`,
      catalogJsonUrl: `${apiBase}/storefront/feeds/catalog.json${suffix}`,
      externalPushUrl: `${apiBase}/external/catalog/products/bulk`,
      externalPullUrl: `${apiBase}/external/catalog/products`,
    };
  }, [effectiveTenantId, feedBaseUrl, feedLimit, selectedTenant]);

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      showGlobalValidationAlert([
        "El navegador no permite copiar automáticamente; selecciona y copia el texto manualmente.",
      ]);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      showGlobalSuccess(`${label} copiado al portapapeles.`, "Copiado");
    } catch {
      showGlobalValidationAlert([
        "No se pudo copiar automáticamente al portapapeles.",
      ]);
    }
  }, []);

  return {
    isSuperAdmin,
    canWriteCatalog,
    canManageApiKeys,
    activeTab,
    setActiveTab,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    effectiveTenantId,
    refresh,
    // Bulk
    bulkMode,
    handleBulkModeChange,
    bulkSourceName,
    setBulkSourceName,
    autoCreateCategories,
    setAutoCreateCategories,
    rawBulkText,
    handleBulkTextChange,
    handleBulkFileSelected,
    loadSampleBulkData,
    downloadCsvTemplate,
    parsedItems,
    parseWarnings,
    runningBulk,
    bulkReport,
    executeBulkUpsert,
    // Pull sources
    sources,
    sourcesLoading,
    sourceEditorOpen,
    editingSourceId,
    sourceForm,
    updateSourceField,
    savingSource,
    syncingSourceId,
    deletingSourceId,
    lastSyncResponse,
    openCreateSource,
    openEditSource,
    closeSourceEditor,
    handleSaveSource,
    handleRunSourceSync,
    handleDeleteSource,
    // API keys
    apiKeys,
    apiKeysLoading,
    newKeyName,
    setNewKeyName,
    newKeyReadScope,
    setNewKeyReadScope,
    newKeyWriteScope,
    setNewKeyWriteScope,
    newKeyExpiresAt,
    setNewKeyExpiresAt,
    creatingApiKey,
    revokingKeyId,
    createdPlainKey,
    dismissCreatedPlainKey: () => setCreatedPlainKey(null),
    handleCreateApiKey,
    handleRevokeApiKey,
    // Feeds
    feedBaseUrl,
    setFeedBaseUrl,
    feedLimit,
    setFeedLimit,
    feedUrls,
    copyToClipboard,
  };
}
