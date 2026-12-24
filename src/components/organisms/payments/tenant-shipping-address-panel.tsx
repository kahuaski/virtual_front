"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  PackageIcon,
  RefreshIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { StateCard } from "@/components/molecules/state-card";
import { useTenantShippingAddress } from "@/hooks/payments/use-tenant-shipping-address";

export interface TenantShippingAddressPanelProps {
  tenantId?: string;
  canEdit: boolean;
}

export function TenantShippingAddressPanel({
  tenantId,
  canEdit,
}: TenantShippingAddressPanelProps) {
  const {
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
    refresh,
  } = useTenantShippingAddress({ tenantId, canEdit });

  return (
    <Card padding="md" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <PackageIcon className="h-4 w-4 text-primary-strong" />
            <h2 className="font-display text-xl text-foreground sm:text-2xl">
              Dirección base de repartición (Jetby)
            </h2>
            {isDefaultFallback ? (
              <Badge variant="accent" size="sm">
                Dirección por defecto
              </Badge>
            ) : (
              <Badge variant="success" size="sm">
                Personalizada
              </Badge>
            )}
          </div>
          <p className="max-w-2xl text-xs leading-5 text-muted">
            Esta dirección se usa como punto de origen automático para cotizar
            tarifas de envío y generar guías Jetby para tu empresa.
          </p>
        </div>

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
      </div>

      {loading ? (
        <StateCard
          tone="primary"
          title="Cargando dirección"
          message="Obteniendo la dirección base de repartición de la empresa…"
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
            <div>
              <Label htmlFor="ship-addr-label">Etiqueta / Nombre de sede</Label>
              <Input
                id="ship-addr-label"
                placeholder="Ej. Bodega Principal"
                disabled={!canEdit}
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="ship-addr-line1">Dirección principal</Label>
              <Input
                id="ship-addr-line1"
                placeholder="Ej. La Ofelia, frente al estadio, casa blanca"
                disabled={!canEdit}
                value={line1}
                onChange={(event) => setLine1(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <Label htmlFor="ship-addr-line2">
                Referencia / Departamento / Piso (opcional)
              </Label>
              <Input
                id="ship-addr-line2"
                placeholder="Ej. Local 2, junto a la farmacia"
                disabled={!canEdit}
                value={line2}
                onChange={(event) => setLine2(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="ship-addr-city">Ciudad</Label>
              <Input
                id="ship-addr-city"
                placeholder="Quito"
                disabled={!canEdit}
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="ship-addr-state">Provincia / Estado</Label>
              <Input
                id="ship-addr-state"
                placeholder="Pichincha"
                disabled={!canEdit}
                value={stateProvince}
                onChange={(event) => setStateProvince(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="ship-addr-postal">Código postal</Label>
                <Input
                  id="ship-addr-postal"
                  placeholder="170303"
                  disabled={!canEdit}
                  value={postalCode}
                  onChange={(event) => setPostalCode(event.target.value)}
                  className="mt-1.5 font-mono"
                />
              </div>

              <div>
                <Label htmlFor="ship-addr-country">País (ISO)</Label>
                <Input
                  id="ship-addr-country"
                  maxLength={2}
                  placeholder="EC"
                  disabled={!canEdit}
                  value={countryCode}
                  onChange={(event) =>
                    setCountryCode(event.target.value.toUpperCase())
                  }
                  className="mt-1.5 font-mono uppercase"
                />
              </div>
            </div>
          </div>

          {canEdit ? (
            <div className="flex justify-end border-t border-line pt-4">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving}
              >
                <CheckCircleIcon className="h-3.5 w-3.5" />
                {saving
                  ? "Guardando dirección…"
                  : "Guardar dirección de despacho"}
              </Button>
            </div>
          ) : null}
        </form>
      )}
    </Card>
  );
}
