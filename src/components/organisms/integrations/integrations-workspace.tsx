"use client";

import { useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  FileTextIcon,
  KeyIcon,
  LayersIcon,
  PackageIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  SparklesIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Textarea } from "@/components/atoms/textarea";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { KpiCard } from "@/components/molecules/kpi-card";
import { StateCard } from "@/components/molecules/state-card";
import { JetbyConfigPanel } from "@/components/organisms/integrations/jetby-config-panel";
import {
  syncAuthTypeLabels,
  useIntegrationsWorkspace,
} from "@/hooks/integrations/use-integrations-workspace";
import type { BadgeVariant } from "@/lib/ui/variants";
import type {
  BulkProductRowAction,
  BulkUpsertProductsReport,
  CatalogSyncAuthType,
  TenantApiKey,
} from "@/types/api";

const rowActionLabels: Record<BulkProductRowAction, string> = {
  CREATED: "Creado",
  UPDATED: "Actualizado",
  WOULD_CREATE: "Se creará",
  WOULD_UPDATE: "Se actualizará",
  FAILED: "Error",
};

const rowActionVariant: Record<BulkProductRowAction, BadgeVariant> = {
  CREATED: "success",
  UPDATED: "primary",
  WOULD_CREATE: "success",
  WOULD_UPDATE: "primary",
  FAILED: "danger",
};

function formatDateTime(iso: string | null): string {
  if (!iso) {
    return "Nunca";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function BulkReportCard({
  report,
  title,
}: {
  report: BulkUpsertProductsReport;
  title: string;
}) {
  return (
    <Card padding="md" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h3 className="font-display text-lg text-foreground">{title}</h3>
          <p className="text-xs text-muted">
            {report.dryRun
              ? "Modo simulación (Dry Run): no se guardaron cambios en la base de datos."
              : "Cambios aplicados en el inventario de la empresa."}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="neutral" size="sm">
            Total: {report.total}
          </Badge>
          <Badge variant="success" size="sm">
            {report.dryRun ? "Crearían" : "Creados"}: {report.created}
          </Badge>
          <Badge variant="primary" size="sm">
            {report.dryRun ? "Actualizarían" : "Actualizados"}: {report.updated}
          </Badge>
          <Badge variant={report.failed > 0 ? "danger" : "neutral"} size="sm">
            Errores: {report.failed}
          </Badge>
        </div>
      </div>

      <div className="max-h-80 overflow-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold text-muted uppercase">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Identificador</th>
              <th className="px-3 py-2">Resultado</th>
              <th className="px-3 py-2">Detalle / Error</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {report.results.map((row) => (
              <tr key={`${row.index}-${row.identifier}`} className="bg-surface">
                <td className="px-3 py-2 font-mono text-muted">
                  {row.index + 1}
                </td>
                <td className="px-3 py-2 font-mono font-medium text-foreground">
                  {row.identifier}
                </td>
                <td className="px-3 py-2">
                  <Badge variant={rowActionVariant[row.action]} size="sm">
                    {rowActionLabels[row.action]}
                  </Badge>
                </td>
                <td className="px-3 py-2 text-muted">
                  {row.error ? (
                    <span className="font-medium text-danger">{row.error}</span>
                  ) : row.slug ? (
                    <span className="font-mono text-[11px]">{row.slug}</span>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function IntegrationsWorkspace() {
  const {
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
    dismissCreatedPlainKey,
    handleCreateApiKey,
    handleRevokeApiKey,
    feedBaseUrl,
    setFeedBaseUrl,
    feedLimit,
    setFeedLimit,
    feedUrls,
    copyToClipboard,
  } = useIntegrationsWorkspace();

  const activeSourcesCount = sources.filter((item) => item.isActive).length;
  const activeKeysCount = apiKeys.filter(
    (item) => item.isActive && !item.revokedAt,
  ).length;
  const [confirmRevokeKey, setConfirmRevokeKey] = useState<TenantApiKey | null>(
    null,
  );

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Carga Masiva e Integraciones
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Importa productos en lote desde CSV o JSON sin duplicados,
            sincroniza catálogos de proveedores por API, administra API Keys
            para ERPs y comparte feeds con Meta y WhatsApp Business.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Seleccionar empresa para carga e integraciones"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-52"
            >
              <option value="">Selecciona empresa…</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.slug})
                </option>
              ))}
            </Select>
          ) : null}

          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Productos en cola"
          value={parsedItems.length}
          tone="primary"
          icon={<UploadIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Fuentes API activas"
          value={activeSourcesCount}
          tone="success"
          icon={<RefreshIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="API Keys activas"
          value={canManageApiKeys ? activeKeysCount : "—"}
          tone="primary"
          icon={<KeyIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Feeds públicos"
          value={2}
          tone="accent"
          icon={<SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      <div
        role="tablist"
        aria-label="Canales de carga de productos e integraciones"
        className="flex flex-wrap gap-2 border-b border-line pb-3"
      >
        <Button
          role="tab"
          aria-selected={activeTab === "bulk"}
          variant={activeTab === "bulk" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("bulk")}
        >
          <UploadIcon className="h-3.5 w-3.5" />
          Carga masiva (CSV / JSON)
        </Button>

        <Button
          role="tab"
          aria-selected={activeTab === "sources"}
          variant={activeTab === "sources" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("sources")}
        >
          <RefreshIcon className="h-3.5 w-3.5" />
          Sincronización API (Pull)
        </Button>

        {canManageApiKeys ? (
          <Button
            role="tab"
            aria-selected={activeTab === "api-keys"}
            variant={activeTab === "api-keys" ? "primary" : "outline"}
            size="sm"
            onClick={() => setActiveTab("api-keys")}
          >
            <KeyIcon className="h-3.5 w-3.5" />
            API Keys y Push ERP
          </Button>
        ) : null}

        <Button
          role="tab"
          aria-selected={activeTab === "feeds"}
          variant={activeTab === "feeds" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("feeds")}
        >
          <LayersIcon className="h-3.5 w-3.5" />
          Feeds Meta / WhatsApp
        </Button>

        <Button
          role="tab"
          aria-selected={activeTab === "jetby"}
          variant={activeTab === "jetby" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("jetby")}
        >
          <PackageIcon className="h-3.5 w-3.5" />
          Envíos Jetby
        </Button>
      </div>

      {!effectiveTenantId ? (
        <StateCard
          tone="accent"
          title="Selecciona una empresa"
          message="Elige una empresa para importar productos, sincronizar APIs externas o gestionar claves de integración."
        />
      ) : activeTab === "bulk" ? (
        <div className="space-y-5">
          <Card padding="md" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Importación masiva idempotente (lotes de hasta 200)
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Sube un archivo CSV exportado desde Excel o un JSON completo
                  (con variantes y especificaciones). Si incluyes{" "}
                  <span className="font-mono">externalId</span>, volver a cargar
                  el archivo actualiza sin crear duplicados.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={downloadCsvTemplate}
                >
                  <FileTextIcon className="h-3.5 w-3.5" />
                  Descargar plantilla CSV
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={loadSampleBulkData}
                >
                  <SparklesIcon className="h-3.5 w-3.5" />
                  Cargar ejemplo {bulkMode.toUpperCase()}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="bulk-mode">Formato de entrada</Label>
                <div className="mt-1.5 flex gap-2">
                  <Button
                    type="button"
                    variant={bulkMode === "csv" ? "primary" : "outline"}
                    size="sm"
                    onClick={() => handleBulkModeChange("csv")}
                  >
                    CSV / Excel
                  </Button>
                  <Button
                    type="button"
                    variant={bulkMode === "json" ? "primary" : "outline"}
                    size="sm"
                    onClick={() => handleBulkModeChange("json")}
                  >
                    JSON (con variantes)
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="bulk-source-name">
                  Origen / Etiqueta (externalSource)
                </Label>
                <Input
                  id="bulk-source-name"
                  placeholder="EXCEL_PANEL"
                  value={bulkSourceName}
                  onChange={(event) => setBulkSourceName(event.target.value)}
                  className="mt-1.5 font-mono text-xs"
                />
              </div>

              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface px-3 py-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={autoCreateCategories}
                    onChange={(event) =>
                      setAutoCreateCategories(event.target.checked)
                    }
                    className="h-4 w-4 cursor-pointer accent-primary"
                  />
                  Crear categorías faltantes automáticamente
                </label>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="bulk-raw-input">
                  {bulkMode === "csv"
                    ? "Contenido CSV (o sube tu archivo .csv)"
                    : "Contenido JSON (arreglo de productos o { items: [...] })"}
                </Label>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary-line hover:bg-primary-soft/30">
                  <UploadIcon className="h-3.5 w-3.5" />
                  Subir archivo .{bulkMode}
                  <input
                    type="file"
                    accept=".csv,.json,text/csv,application/json"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      event.target.value = "";
                      void handleBulkFileSelected(file);
                    }}
                  />
                </label>
              </div>

              <Textarea
                id="bulk-raw-input"
                rows={7}
                placeholder={
                  bulkMode === "csv"
                    ? "externalId,name,description,kind,categoryName,price,currency,stock..."
                    : '[{ "externalId": "SKU-1", "name": "Producto", ... }]'
                }
                value={rawBulkText}
                onChange={(event) => handleBulkTextChange(event.target.value)}
                className="font-mono text-xs"
              />
            </div>

            {parseWarnings.length > 0 ? (
              <div className="rounded-ui border border-danger/40 bg-danger/5 p-3.5 text-xs text-danger">
                <p className="flex items-center gap-1.5 font-bold">
                  <AlertTriangleIcon className="h-4 w-4" />
                  Observaciones de lectura ({parseWarnings.length})
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {parseWarnings.slice(0, 8).map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {parsedItems.length > 0 ? (
              <div className="space-y-3 rounded-ui border border-line bg-primary-soft/15 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-foreground">
                    Vista previa lista para enviar ({parsedItems.length}{" "}
                    producto(s))
                  </p>
                  <Badge variant="primary" size="sm">
                    {Math.ceil(parsedItems.length / 200)} lote(s)
                  </Badge>
                </div>

                <div className="max-h-56 overflow-auto rounded-ui border border-line bg-surface">
                  <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-line bg-surface text-[11px] font-semibold text-muted uppercase">
                        <th className="px-3 py-2">ID externo</th>
                        <th className="px-3 py-2">Producto</th>
                        <th className="px-3 py-2">Categoría</th>
                        <th className="px-3 py-2 text-right">Precio</th>
                        <th className="px-3 py-2 text-right">Stock / Var.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {parsedItems.slice(0, 15).map((item, idx) => (
                        <tr key={`${item.externalId ?? item.name}-${idx}`}>
                          <td className="px-3 py-2 font-mono text-[11px] text-muted">
                            {item.externalId ?? "—"}
                          </td>
                          <td className="px-3 py-2 font-medium text-foreground">
                            {item.name}
                          </td>
                          <td className="px-3 py-2 text-muted">
                            {item.categoryName ?? item.categorySlug ?? "—"}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {item.inventory
                              ? `${item.inventory.currency} ${item.inventory.unitPriceAmount}`
                              : "Por variante"}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {item.variants && item.variants.length > 0
                              ? `${item.variants.length} var.`
                              : (item.inventory?.stock ?? 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {parsedItems.length > 15 ? (
                  <p className="text-[11px] text-muted">
                    Mostrando las primeras 15 filas de {parsedItems.length}.
                  </p>
                ) : null}
              </div>
            ) : null}

            {canWriteCatalog ? (
              <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={runningBulk || parsedItems.length === 0}
                  onClick={() => executeBulkUpsert(true)}
                >
                  {runningBulk ? "Procesando…" : "Simular (Dry Run)"}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={runningBulk || parsedItems.length === 0}
                  onClick={() => executeBulkUpsert(false)}
                >
                  <UploadIcon className="h-3.5 w-3.5" />
                  {runningBulk
                    ? "Importando productos…"
                    : `Importar ${parsedItems.length} producto(s)`}
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted">
                Necesitas permiso de escritura en productos para ejecutar cargas
                masivas.
              </p>
            )}
          </Card>

          {bulkReport ? (
            <BulkReportCard
              report={bulkReport}
              title={
                bulkReport.dryRun
                  ? "Resultado de la simulación (Dry Run)"
                  : "Reporte de carga masiva"
              }
            />
          ) : null}
        </div>
      ) : activeTab === "sources" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl text-foreground">
                Fuentes de catálogo externas (Pull)
              </h2>
              <p className="text-xs text-muted">
                Conecta endpoints REST públicos o protegidos con Bearer / API
                Key de proveedores y mapea sus campos JSON al formato de tu
                tienda.
              </p>
            </div>
            {canWriteCatalog ? (
              <Button
                type="button"
                variant={sourceEditorOpen ? "secondary" : "primary"}
                size="sm"
                onClick={
                  sourceEditorOpen ? closeSourceEditor : openCreateSource
                }
              >
                {sourceEditorOpen ? (
                  <>
                    <XIcon className="h-3.5 w-3.5" />
                    Cerrar editor
                  </>
                ) : (
                  <>
                    <PlusIcon className="h-3.5 w-3.5" />
                    Nueva fuente API
                  </>
                )}
              </Button>
            ) : null}
          </div>

          {sourceEditorOpen && canWriteCatalog ? (
            <Card tone="primary" padding="md">
              <form onSubmit={handleSaveSource} className="space-y-5">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <h3 className="font-display text-lg text-foreground">
                    {editingSourceId
                      ? "Editar fuente de sincronización"
                      : "Registrar nueva fuente de API externa"}
                  </h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={closeSourceEditor}
                    aria-label="Cerrar editor de fuente"
                  >
                    <XIcon className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label htmlFor="src-name">Nombre visible</Label>
                    <Input
                      id="src-name"
                      placeholder="Proveedor Moda Norte"
                      value={sourceForm.name}
                      onChange={(event) =>
                        updateSourceField("name", event.target.value)
                      }
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="src-key">Código único (sourceKey)</Label>
                    <Input
                      id="src-key"
                      placeholder="PROV_MODA_NORTE"
                      disabled={Boolean(editingSourceId)}
                      value={sourceForm.sourceKey}
                      onChange={(event) =>
                        updateSourceField("sourceKey", event.target.value)
                      }
                      className="mt-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <Label htmlFor="src-url">URL del endpoint JSON</Label>
                    <Input
                      id="src-url"
                      type="url"
                      placeholder="https://api.proveedor.com/v1/products"
                      value={sourceForm.endpointUrl}
                      onChange={(event) =>
                        updateSourceField("endpointUrl", event.target.value)
                      }
                      className="mt-1.5"
                    />
                  </div>

                  <div>
                    <Label htmlFor="src-auth-type">Autenticación</Label>
                    <Select
                      id="src-auth-type"
                      tone="default"
                      controlSize="sm"
                      value={sourceForm.authType}
                      onChange={(event) =>
                        updateSourceField(
                          "authType",
                          event.target.value as CatalogSyncAuthType,
                        )
                      }
                      className="mt-1.5"
                    >
                      {(
                        Object.keys(syncAuthTypeLabels) as CatalogSyncAuthType[]
                      ).map((key) => (
                        <option key={key} value={key}>
                          {syncAuthTypeLabels[key]}
                        </option>
                      ))}
                    </Select>
                  </div>

                  {sourceForm.authType === "API_KEY_HEADER" ? (
                    <div>
                      <Label htmlFor="src-auth-header">Nombre del header</Label>
                      <Input
                        id="src-auth-header"
                        placeholder="x-api-key"
                        value={sourceForm.authHeaderName}
                        onChange={(event) =>
                          updateSourceField(
                            "authHeaderName",
                            event.target.value,
                          )
                        }
                        className="mt-1.5 font-mono text-xs"
                      />
                    </div>
                  ) : null}

                  {sourceForm.authType !== "NONE" ? (
                    <div>
                      <Label htmlFor="src-auth-secret">
                        Token / Secreto{" "}
                        {editingSourceId ? "(dejar vacío para conservar)" : ""}
                      </Label>
                      <Input
                        id="src-auth-secret"
                        type="password"
                        placeholder="••••••••••••"
                        value={sourceForm.authSecret}
                        onChange={(event) =>
                          updateSourceField("authSecret", event.target.value)
                        }
                        className="mt-1.5"
                      />
                    </div>
                  ) : null}

                  <div>
                    <Label htmlFor="src-items-path">
                      Ruta del arreglo JSON (itemsPath, opcional)
                    </Label>
                    <Input
                      id="src-items-path"
                      placeholder="Ej. data.items (vacío si la raíz es array)"
                      value={sourceForm.itemsPath}
                      onChange={(event) =>
                        updateSourceField("itemsPath", event.target.value)
                      }
                      className="mt-1.5 font-mono text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                      <input
                        type="checkbox"
                        checked={sourceForm.autoCreateCategories}
                        onChange={(event) =>
                          updateSourceField(
                            "autoCreateCategories",
                            event.target.checked,
                          )
                        }
                        className="h-4 w-4 cursor-pointer accent-primary"
                      />
                      Auto-crear categorías
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                      <input
                        type="checkbox"
                        checked={sourceForm.isActive}
                        onChange={(event) =>
                          updateSourceField("isActive", event.target.checked)
                        }
                        className="h-4 w-4 cursor-pointer accent-primary"
                      />
                      Fuente activa
                    </label>
                  </div>
                </div>

                <div className="space-y-3 rounded-ui border border-line bg-surface p-4">
                  <div>
                    <p className="text-xs font-bold text-foreground uppercase">
                      Mapeo de campos (fieldMapping, opcional)
                    </p>
                    <p className="text-[11px] text-muted">
                      Indica las propiedades del JSON externo (soporta rutas con
                      punto como `pricing.amount`).
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    <div>
                      <Label htmlFor="map-ext">externalId</Label>
                      <Input
                        id="map-ext"
                        placeholder="id / sku"
                        value={sourceForm.mapExternalId}
                        onChange={(event) =>
                          updateSourceField("mapExternalId", event.target.value)
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-name">name</Label>
                      <Input
                        id="map-name"
                        placeholder="title / name"
                        value={sourceForm.mapName}
                        onChange={(event) =>
                          updateSourceField("mapName", event.target.value)
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-desc">description</Label>
                      <Input
                        id="map-desc"
                        placeholder="description"
                        value={sourceForm.mapDescription}
                        onChange={(event) =>
                          updateSourceField(
                            "mapDescription",
                            event.target.value,
                          )
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-price">price</Label>
                      <Input
                        id="map-price"
                        placeholder="price"
                        value={sourceForm.mapPrice}
                        onChange={(event) =>
                          updateSourceField("mapPrice", event.target.value)
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-stock">stock</Label>
                      <Input
                        id="map-stock"
                        placeholder="stock / qty"
                        value={sourceForm.mapStock}
                        onChange={(event) =>
                          updateSourceField("mapStock", event.target.value)
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-cat">categoryName</Label>
                      <Input
                        id="map-cat"
                        placeholder="category"
                        value={sourceForm.mapCategoryName}
                        onChange={(event) =>
                          updateSourceField(
                            "mapCategoryName",
                            event.target.value,
                          )
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-img">imageUrl</Label>
                      <Input
                        id="map-img"
                        placeholder="image / thumbnail"
                        value={sourceForm.mapImageUrl}
                        onChange={(event) =>
                          updateSourceField("mapImageUrl", event.target.value)
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="map-cur">Moneda por defecto</Label>
                      <Input
                        id="map-cur"
                        maxLength={3}
                        value={sourceForm.mapDefaultCurrency}
                        onChange={(event) =>
                          updateSourceField(
                            "mapDefaultCurrency",
                            event.target.value.toUpperCase(),
                          )
                        }
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={closeSourceEditor}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={savingSource}
                  >
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    {savingSource ? "Guardando…" : "Guardar fuente"}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          {sourcesLoading ? (
            <StateCard
              tone="primary"
              title="Cargando fuentes"
              message="Consultando integraciones externas de la empresa…"
            />
          ) : sources.length === 0 ? (
            <StateCard
              tone="default"
              title="Sin fuentes externas configuradas"
              message="Registra la URL JSON de un proveedor o ERP para importar su catálogo en un clic con protección SSRF."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {sources.map((source) => (
                <Card key={source.id} padding="md" className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg text-foreground">
                        {source.name}
                      </h3>
                      <p className="font-mono text-[11px] text-primary-strong">
                        {source.sourceKey}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant={source.isActive ? "success" : "neutral"}
                        size="sm"
                      >
                        {source.isActive ? "Activa" : "Inactiva"}
                      </Badge>
                      <Badge variant="neutral" size="sm">
                        {source.authType}
                      </Badge>
                    </div>
                  </div>

                  <p className="truncate rounded-ui border border-line bg-background/60 px-2.5 py-1.5 font-mono text-[11px] text-muted">
                    {source.endpointUrl}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span>
                      Última sync: {formatDateTime(source.lastSyncedAt)}
                    </span>
                    {source.lastSyncStatus ? (
                      <Badge
                        variant={
                          source.lastSyncStatus === "SUCCESS"
                            ? "success"
                            : "accent"
                        }
                        size="sm"
                      >
                        {source.lastSyncStatus}
                      </Badge>
                    ) : null}
                  </div>

                  {canWriteCatalog ? (
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={syncingSourceId === source.id}
                        onClick={() => handleRunSourceSync(source, true)}
                      >
                        Simular
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={syncingSourceId === source.id}
                        onClick={() => handleRunSourceSync(source, false)}
                      >
                        <RefreshIcon className="h-3.5 w-3.5" />
                        {syncingSourceId === source.id
                          ? "Sincronizando…"
                          : "Sincronizar"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditSource(source)}
                      >
                        Editar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Eliminar fuente ${source.name}`}
                        disabled={deletingSourceId === source.id}
                        onClick={() => handleDeleteSource(source)}
                        className="text-danger hover:bg-danger/10 hover:text-danger"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null}
                </Card>
              ))}
            </div>
          )}

          {lastSyncResponse ? (
            <BulkReportCard
              report={lastSyncResponse.report}
              title={`Sincronización ${lastSyncResponse.sourceKey} (${lastSyncResponse.fetchedCount} leídos)`}
            />
          ) : null}
        </div>
      ) : activeTab === "api-keys" && canManageApiKeys ? (
        <div className="space-y-5">
          {createdPlainKey ? (
            <Card tone="accent" padding="md" className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Guarda tu nueva API Key: {createdPlainKey.name}
                  </p>
                  <p className="text-xs text-muted">
                    Por seguridad, esta clave completa solo se muestra una vez.
                    Envíala en el header{" "}
                    <span className="font-mono">x-api-key</span>.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={dismissCreatedPlainKey}
                  aria-label="Ocultar API Key generada"
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  readOnly
                  value={createdPlainKey.plainKey}
                  aria-label="API Key generada"
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(createdPlainKey.plainKey, "API Key")
                  }
                >
                  Copiar clave
                </Button>
              </div>
            </Card>
          ) : null}

          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Generar nueva API Key de empresa
                </h2>
                <p className="text-xs text-muted">
                  Permite a sistemas externos (Odoo, Contífico, Siigo, Alegra,
                  n8n) enviar o consultar productos sin depender de sesión JWT.
                </p>
              </div>
              <Badge variant="primary" size="sm">
                <ShieldIcon className="h-3.5 w-3.5" />
                SHA-256
              </Badge>
            </div>

            <form
              onSubmit={handleCreateApiKey}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <Label htmlFor="key-name">Nombre / Sistema</Label>
                <Input
                  id="key-name"
                  placeholder="Ej. Integración Odoo / n8n"
                  value={newKeyName}
                  onChange={(event) => setNewKeyName(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="key-expires">Expiración (opcional)</Label>
                <Input
                  id="key-expires"
                  type="date"
                  value={newKeyExpiresAt}
                  onChange={(event) => setNewKeyExpiresAt(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="flex flex-col justify-end gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={newKeyReadScope}
                    onChange={(event) =>
                      setNewKeyReadScope(event.target.checked)
                    }
                    className="h-4 w-4 cursor-pointer accent-primary"
                  />
                  Lectura de productos (catalog:read)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={newKeyWriteScope}
                    onChange={(event) =>
                      setNewKeyWriteScope(event.target.checked)
                    }
                    className="h-4 w-4 cursor-pointer accent-primary"
                  />
                  Carga masiva Push (catalog:write)
                </label>
              </div>

              <div className="flex items-end justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  fullWidth
                  disabled={creatingApiKey}
                >
                  <KeyIcon className="h-3.5 w-3.5" />
                  {creatingApiKey ? "Generando…" : "Generar API Key"}
                </Button>
              </div>
            </form>
          </Card>

          {apiKeysLoading ? (
            <StateCard
              tone="primary"
              title="Cargando API Keys"
              message="Consultando claves activas de la empresa…"
            />
          ) : apiKeys.length === 0 ? (
            <StateCard
              tone="default"
              title="Sin API Keys emitidas"
              message="Genera una clave cuando necesites conectar un ERP, automatización n8n o script externo."
            />
          ) : (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold text-muted uppercase">
                      <th className="px-4 py-3">Nombre</th>
                      <th className="px-4 py-3">Prefijo</th>
                      <th className="px-4 py-3">Permisos</th>
                      <th className="px-4 py-3">Último uso</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {apiKeys.map((key) => {
                      const revoked = Boolean(key.revokedAt) || !key.isActive;
                      return (
                        <tr key={key.id} className="bg-surface">
                          <td className="px-4 py-3 font-semibold text-foreground">
                            {key.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-primary-strong">
                            {key.keyPrefix}…
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {key.scopes.map((scope) => (
                                <Badge key={scope} variant="neutral" size="sm">
                                  {scope}
                                </Badge>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {formatDateTime(key.lastUsedAt)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={revoked ? "danger" : "success"}
                              size="sm"
                            >
                              {revoked ? "Revocada" : "Activa"}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {!revoked ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={revokingKeyId === key.id}
                                onClick={() => setConfirmRevokeKey(key)}
                                className="border-danger/50 text-danger hover:border-danger hover:bg-danger/10"
                              >
                                {revokingKeyId === key.id
                                  ? "Revocando…"
                                  : "Revocar"}
                              </Button>
                            ) : (
                              <span className="text-[11px] text-muted">
                                {formatDateTime(key.revokedAt)}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          <Card padding="md" className="space-y-2.5">
            <h3 className="text-sm font-bold text-foreground">
              Endpoints Push / Pull para ERP y n8n
            </h3>
            <p className="text-xs text-muted">
              Envía tu clave en el header{" "}
              <span className="font-mono font-semibold text-foreground">
                x-api-key: tvfl_live_...
              </span>
              . El servidor asocia automáticamente los productos a tu empresa
              (límite 60 req/min).
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-ui border border-line bg-background/60 p-3">
                <p className="text-[11px] font-bold text-primary-strong uppercase">
                  POST — Push masivo (catalog:write)
                </p>
                <p className="mt-1 truncate font-mono text-xs text-foreground">
                  {feedUrls.externalPushUrl}
                </p>
              </div>
              <div className="rounded-ui border border-line bg-background/60 p-3">
                <p className="text-[11px] font-bold text-primary-strong uppercase">
                  GET — Consultar productos (catalog:read)
                </p>
                <p className="mt-1 truncate font-mono text-xs text-foreground">
                  {feedUrls.externalPullUrl}
                </p>
              </div>
            </div>
          </Card>
        </div>
      ) : activeTab === "jetby" ? (
        <JetbyConfigPanel
          tenantId={isSuperAdmin ? effectiveTenantId : undefined}
          displayTenantId={effectiveTenantId}
          canWrite={canWriteCatalog}
          onCopyTenantId={copyToClipboard}
        />
      ) : (
        <div className="space-y-5">
          <Card padding="md" className="space-y-4">
            <div className="border-b border-line pb-3">
              <h2 className="font-display text-xl text-foreground">
                Feeds públicos de catálogo (Meta, Instagram, WhatsApp y JSON)
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                Expande automáticamente las variantes activas (color, talla,
                foto y oferta vigente) para sincronizar con Meta Commerce
                Manager, Google Shopping o tiendas aliadas.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="feed-base-url">
                  URL pública de la tienda (para enlaces de producto)
                </Label>
                <Input
                  id="feed-base-url"
                  type="url"
                  value={feedBaseUrl}
                  onChange={(event) => setFeedBaseUrl(event.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="feed-limit">Límite de productos (1–1000)</Label>
                <Input
                  id="feed-limit"
                  inputMode="numeric"
                  value={feedLimit}
                  onChange={(event) => setFeedLimit(event.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-3 rounded-ui border border-primary-line bg-primary-soft/15 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">
                    Feed CSV — Meta / WhatsApp Business
                  </p>
                  <Badge variant="primary" size="sm">
                    text/csv
                  </Badge>
                </div>
                <p className="text-xs text-muted">
                  Pega esta URL en Meta Commerce Manager → Catálogo → Orígenes
                  de datos → Lista programada.
                </p>
                <Input
                  readOnly
                  value={feedUrls.metaCsvUrl}
                  aria-label="URL Feed CSV Meta"
                  className="font-mono text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(feedUrls.metaCsvUrl, "URL Feed CSV Meta")
                    }
                  >
                    Copiar URL CSV
                  </Button>
                  <a
                    href={feedUrls.metaCsvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary-line"
                  >
                    Abrir / Descargar
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="space-y-3 rounded-ui border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">
                    Feed JSON normalizado
                  </p>
                  <Badge variant="neutral" size="sm">
                    application/json
                  </Badge>
                </div>
                <p className="text-xs text-muted">
                  Ideal para marketplaces aliados, bots de WhatsApp y
                  comparadores de precios.
                </p>
                <Input
                  readOnly
                  value={feedUrls.catalogJsonUrl}
                  aria-label="URL Feed JSON"
                  className="font-mono text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(feedUrls.catalogJsonUrl, "URL Feed JSON")
                    }
                  >
                    Copiar URL JSON
                  </Button>
                  <a
                    href={feedUrls.catalogJsonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary-line"
                  >
                    Abrir JSON
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmRevokeKey)}
        title="¿Revocar esta API Key?"
        description={
          confirmRevokeKey
            ? `La clave "${confirmRevokeKey.name}" (${confirmRevokeKey.keyPrefix}…) dejará de funcionar inmediatamente en todos los sistemas ERP/n8n conectados.`
            : ""
        }
        confirmLabel="Sí, revocar clave"
        tone="danger"
        busy={
          Boolean(confirmRevokeKey) && revokingKeyId === confirmRevokeKey?.id
        }
        onCancel={() => setConfirmRevokeKey(null)}
        onConfirm={async () => {
          if (!confirmRevokeKey) {
            return;
          }
          const target = confirmRevokeKey;
          setConfirmRevokeKey(null);
          await handleRevokeApiKey(target);
        }}
      />
    </section>
  );
}
