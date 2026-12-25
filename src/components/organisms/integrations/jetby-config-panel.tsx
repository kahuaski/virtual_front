"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  PackageIcon,
  RefreshIcon,
  SparklesIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { StateCard } from "@/components/molecules/state-card";
import { useJetbyConfig } from "@/hooks/integrations/use-jetby-config";

export interface JetbyConfigPanelProps {
  tenantId?: string;
  displayTenantId: string;
  canWrite: boolean;
  onCopyTenantId: (value: string, label: string) => void;
}

export function JetbyConfigPanel({
  tenantId,
  displayTenantId,
  canWrite,
  onCopyTenantId,
}: JetbyConfigPanelProps) {
  const {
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
    refresh,
  } = useJetbyConfig({ tenantId, displayTenantId, canWrite });

  return (
    <div className="space-y-5">
      <Card padding="md" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <PackageIcon className="h-4 w-4 text-primary-strong" />
              <h2 className="font-display text-xl text-foreground sm:text-2xl">
                Configuración de envíos Jetby
              </h2>
              {config?.configured && config.isActive && config.hasApiKey ? (
                <Badge variant="success" size="sm">
                  Activo
                </Badge>
              ) : config?.configured ? (
                <Badge variant="accent" size="sm">
                  Inactivo
                </Badge>
              ) : (
                <Badge variant="danger" size="sm">
                  Sin configurar
                </Badge>
              )}
            </div>
            <p className="max-w-2xl text-xs leading-5 text-muted">
              Guarda tu API Key de Jetby para habilitar cotizaciones en el
              checkout, búsqueda de ciudades y emisión de guías desde Órdenes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              Recargar
            </Button>
            {canWrite ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={testing || loading}
                onClick={handleTestConnection}
              >
                <SparklesIcon className="h-3.5 w-3.5" />
                {testing ? "Probando…" : "Probar conexión y bodegas"}
              </Button>
            ) : null}
          </div>
        </div>

        {/* Real tenantId banner to prevent "default" mistakes in storefront/API */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-ui border border-primary-line/70 bg-primary-soft/25 px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-foreground">
              ID real de esta empresa (`tenantId`):{" "}
            </span>
            <code className="font-mono font-bold text-primary-strong">
              {displayTenantId}
            </code>
            <p className="mt-0.5 text-[11px] text-muted">
              Usa este ID real (no <code>default</code>) en el storefront o en
              peticiones de cotización para aplicar la configuración y dirección
              de despacho de esta empresa.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onCopyTenantId(displayTenantId, "tenantId")}
            >
              Copiar tenantId
            </Button>
            <ButtonLink href="/payments" variant="ghost" size="sm">
              Dirección de despacho
            </ButtonLink>
          </div>
        </div>

        {loading ? (
          <StateCard
            tone="primary"
            title="Cargando Jetby"
            message="Consultando configuración de envíos de la empresa…"
          />
        ) : error ? (
          <StateCard
            tone="danger"
            title="No se pudo cargar"
            message={error}
            role="alert"
          />
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="jetby-api-key">API Key de Jetby</Label>
                  {config?.hasApiKey ? (
                    <Badge variant="success" size="sm">
                      API Key guardada
                    </Badge>
                  ) : null}
                </div>
                <Input
                  id="jetby-api-key"
                  type="password"
                  autoComplete="off"
                  disabled={!canWrite}
                  placeholder={
                    config?.hasApiKey
                      ? "Dejar vacío para conservar la clave actual"
                      : "Pega tu API Key de Jetby (jb_...)"
                  }
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  className="mt-1.5 font-mono"
                />
              </div>

              <div>
                <Label htmlFor="jetby-default-weight">
                  Peso por defecto (gramos)
                </Label>
                <Input
                  id="jetby-default-weight"
                  inputMode="numeric"
                  disabled={!canWrite}
                  placeholder="500"
                  value={defaultWeightGrams}
                  onChange={(event) =>
                    setDefaultWeightGrams(event.target.value)
                  }
                  className="mt-1.5 tabular-nums"
                />
              </div>

              <div>
                <Label htmlFor="jetby-warehouse-id">
                  ID Bodega Jetby (opcional)
                </Label>
                <Input
                  id="jetby-warehouse-id"
                  inputMode="numeric"
                  disabled={!canWrite}
                  placeholder="Ej. 14"
                  value={warehouseId}
                  onChange={(event) => setWarehouseId(event.target.value)}
                  className="mt-1.5 font-mono"
                />
              </div>

              <div>
                <Label htmlFor="jetby-origin-geo-id">
                  Origen Geo ID (opcional)
                </Label>
                <Input
                  id="jetby-origin-geo-id"
                  inputMode="numeric"
                  disabled={!canWrite}
                  placeholder="Ej. 1701"
                  value={originGeoId}
                  onChange={(event) => setOriginGeoId(event.target.value)}
                  className="mt-1.5 font-mono"
                />
              </div>

              <div>
                <Label htmlFor="jetby-origin-name">
                  Ciudad de origen (opcional)
                </Label>
                <Input
                  id="jetby-origin-name"
                  disabled={!canWrite}
                  placeholder="Ej. Quito (usa Dirección de despacho si está vacío)"
                  value={originName}
                  onChange={(event) => setOriginName(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="jetby-carriers">
                  Transportadoras por defecto (separadas por coma, opcional)
                </Label>
                <Input
                  id="jetby-carriers"
                  disabled={!canWrite}
                  placeholder="Ej. servientrega, laar, gintracom"
                  value={defaultCarriersText}
                  onChange={(event) =>
                    setDefaultCarriersText(event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="jetby-webhook-secret">
                    Webhook Secret (opcional)
                  </Label>
                  {config?.hasWebhookSecret ? (
                    <Badge variant="neutral" size="sm">
                      Guardado
                    </Badge>
                  ) : null}
                </div>
                <Input
                  id="jetby-webhook-secret"
                  type="password"
                  autoComplete="off"
                  disabled={!canWrite}
                  placeholder="Mínimo 16 caracteres"
                  value={webhookSecret}
                  onChange={(event) => setWebhookSecret(event.target.value)}
                  className="mt-1.5 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface p-2.5 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  disabled={!canWrite}
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                Integración Jetby activa para cotizaciones y guías
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface p-2.5 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  disabled={!canWrite}
                  checked={enableCod}
                  onChange={(event) => setEnableCod(event.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                Habilitar pago contra entrega (COD)
              </label>
            </div>

            {canWrite ? (
              <div className="flex justify-end border-t border-line pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={saving}
                >
                  <CheckCircleIcon className="h-3.5 w-3.5" />
                  {saving ? "Guardando Jetby…" : "Guardar configuración Jetby"}
                </Button>
              </div>
            ) : null}
          </form>
        )}
      </Card>

      {testResult ? (
        <Card padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <h3 className="font-display text-lg text-foreground">
                Resultado de conexión Jetby
              </h3>
              <p className="text-xs text-muted">
                Cliente: {testResult.ping.cliente ?? "Conectado"}
                {testResult.ping.requestsHoy != null &&
                testResult.ping.limiteDia != null
                  ? ` · Peticiones hoy: ${testResult.ping.requestsHoy}/${testResult.ping.limiteDia}`
                  : ""}
              </p>
            </div>
            <Badge
              variant={testResult.ping.ok ? "success" : "danger"}
              size="sm"
            >
              {testResult.ping.ok ? "Ping OK" : "Error ping"}
            </Badge>
          </div>

          {testResult.warehouses.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">
                Bodegas detectadas ({testResult.warehouses.length}) — haz clic
                para rellenar el formulario:
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {testResult.warehouses.map((warehouse) => (
                  <div
                    key={warehouse.id}
                    className="flex items-center justify-between gap-2 rounded-ui border border-line bg-surface p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        #{warehouse.id} · {warehouse.nombre}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {warehouse.direccion ?? "Sin dirección"}
                        {warehouse.geoId != null
                          ? ` · Geo ID ${warehouse.geoId}`
                          : ""}
                      </p>
                    </div>
                    {canWrite ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => applyWarehouse(warehouse)}
                      >
                        Usar
                      </Button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">
              Conexión verificada. No se listaron bodegas (puedes usar la ciudad
              de origen o Dirección de despacho).
            </p>
          )}
        </Card>
      ) : null}
    </div>
  );
}
