"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { PlusIcon, RefreshIcon } from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  MANUAL_UNIT_STATUS_OPTIONS,
  productUnitStatusLabels,
  useProductUnits,
} from "@/hooks/catalog/use-product-units";
import type { BadgeVariant } from "@/lib/ui/variants";
import type { ManualProductUnitStatus, ProductUnitStatus } from "@/types/api";

const unitStatusVariants: Record<ProductUnitStatus, BadgeVariant> = {
  AVAILABLE: "success",
  RESERVED: "accent",
  SOLD: "primary",
  DAMAGED: "danger",
  RETURNED: "neutral",
};

interface ProductUnitsPanelProps {
  productId: string;
  tenantId?: string;
  canWrite: boolean;
}

export function ProductUnitsPanel({
  productId,
  tenantId,
  canWrite,
}: ProductUnitsPanelProps) {
  const {
    items,
    total,
    loading,
    error,
    statusFilter,
    setStatusFilter,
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
    goToPreviousPage,
    goToNextPage,
  } = useProductUnits(productId, tenantId);

  return (
    <div className="space-y-5">
      {canWrite ? (
        <Card tone="primary" padding="md">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
            <div>
              <h2 className="font-display text-xl text-foreground">
                Registrar unidad física (UNIQUE)
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Cada unidad cuenta con código de serie único y estado individual
                en inventario.
              </p>
            </div>
            <Badge variant="primary" size="sm">
              {total} registrada(s)
            </Badge>
          </div>

          <form
            onSubmit={handleCreateUnit}
            noValidate
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <Label htmlFor="unit-code">Código / Serie único</Label>
              <Input
                id="unit-code"
                placeholder="Ej. IMEI-88912 o SERIE-001"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                className="mt-1.5 font-mono"
              />
            </div>

            <div className="sm:col-span-3">
              <Label htmlFor="unit-price">Precio unitario</Label>
              <Input
                id="unit-price"
                inputMode="decimal"
                placeholder="149.90"
                value={unitPriceAmount}
                onChange={(event) => setUnitPriceAmount(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="unit-currency">Divisa</Label>
              <Input
                id="unit-currency"
                maxLength={3}
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value.toUpperCase())
                }
                className="mt-1.5 font-mono"
              />
            </div>

            <div className="flex items-end sm:col-span-2">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                fullWidth
                disabled={creating}
              >
                <PlusIcon className="h-3.5 w-3.5" />
                {creating ? "Creando…" : "Agregar"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold text-foreground">
              Unidades físicas
            </p>
            <Badge variant="neutral" size="sm">
              {total} total
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar unidades por estado"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as "ALL" | ProductUnitStatus,
                )
              }
              className="w-44"
            >
              <option value="ALL">Todos los estados</option>
              <option value="AVAILABLE">Disponibles</option>
              <option value="RESERVED">Reservadas</option>
              <option value="SOLD">Vendidas</option>
              <option value="DAMAGED">Dañadas</option>
              <option value="RETURNED">Devueltas</option>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              Actualizar
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <StateCard message="Cargando unidades físicas…" role="status" />
      ) : error ? (
        <StateCard tone="danger" message={error} role="alert" />
      ) : items.length === 0 ? (
        <StateCard message="Aún no hay unidades físicas registradas para este filtro." />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                  <th className="px-4 py-2.5">Código / Serie</th>
                  <th className="px-4 py-2.5 text-right">Precio</th>
                  <th className="px-4 py-2.5">Estado</th>
                  <th className="px-4 py-2.5">Registro</th>
                  {canWrite ? (
                    <th className="px-4 py-2.5 text-right">
                      Cambio manual de estado
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((unit) => {
                  const isSystemLocked =
                    unit.status === "RESERVED" || unit.status === "SOLD";
                  return (
                    <tr
                      key={unit.id}
                      className="bg-surface hover:bg-primary-soft/20"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-foreground">
                        {unit.code}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-foreground tabular-nums">
                        {unit.currency} {unit.unitPriceAmount}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={unitStatusVariants[unit.status]}
                          size="sm"
                        >
                          {productUnitStatusLabels[unit.status]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted">
                        {new Date(unit.createdAt).toLocaleDateString("es-EC")}
                      </td>
                      {canWrite ? (
                        <td className="px-4 py-3 text-right">
                          {isSystemLocked ? (
                            <span className="text-[11px] text-muted">
                              Gestionada por orden
                            </span>
                          ) : (
                            <Select
                              tone="default"
                              controlSize="sm"
                              aria-label={`Cambiar estado de unidad ${unit.code}`}
                              value={unit.status}
                              disabled={updatingUnitId === unit.id}
                              onChange={(event) =>
                                void handleTransitionStatus(
                                  unit,
                                  event.target.value as ManualProductUnitStatus,
                                )
                              }
                              className="ml-auto w-36"
                            >
                              {MANUAL_UNIT_STATUS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {productUnitStatusLabels[opt]}
                                </option>
                              ))}
                            </Select>
                          )}
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-line px-4 py-3">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          </div>
        </Card>
      )}
    </div>
  );
}
