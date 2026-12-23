"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  PlusIcon,
  RefreshIcon,
  SparklesIcon,
  TagIcon,
  TrashIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { StateCard } from "@/components/molecules/state-card";
import {
  useProductOffers,
  type OfferStatusFilter,
} from "@/hooks/catalog/use-product-offers";
import type {
  OfferActivationMode,
  OfferStatus,
  OfferType,
  Product,
  ProductOffer,
} from "@/types/api";

const offerStatusConfig: Record<
  OfferStatus,
  {
    label: string;
    variant: "success" | "primary" | "accent" | "neutral" | "danger";
  }
> = {
  ACTIVE: { label: "Activa", variant: "success" },
  SCHEDULED: { label: "Programada", variant: "primary" },
  PAUSED: { label: "Pausada", variant: "accent" },
  ENDED: { label: "Finalizada", variant: "neutral" },
  CANCELLED: { label: "Cancelada", variant: "danger" },
};

const activationModeLabels: Record<OfferActivationMode, string> = {
  DIRECT: "Directa",
  SCHEDULED: "Programada",
  MANUAL: "Manual",
};

const activationModeDescriptions: Record<OfferActivationMode, string> = {
  DIRECT: "Se activa inmediatamente al guardar (fecha de fin opcional).",
  SCHEDULED:
    "Se activa y finaliza automáticamente según el rango de fechas configurado.",
  MANUAL:
    "Se crea en pausa para que puedas activarla y pausarla cuando decidas.",
};

function formatOfferDiscount(offer: ProductOffer): string {
  if (offer.type === "PERCENTAGE") {
    const clean = Number(offer.value);
    return `${Number.isInteger(clean) ? clean : offer.value}% OFF`;
  }
  return `-${offer.value} ${offer.currency ?? ""}`.trim();
}

function formatDateTime(iso: string | null): string {
  if (!iso) {
    return "Sin límite";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString("es-EC", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export interface ProductOffersPanelProps {
  product: Product;
  effectiveTenantId?: string;
  canWriteCatalog: boolean;
  onPricingChanged: () => void | Promise<void>;
}

export function ProductOffersPanel({
  product,
  effectiveTenantId,
  canWriteCatalog,
  onPricingChanged,
}: ProductOffersPanelProps) {
  const {
    offers,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    refreshOffers,
    referencePrice,
    preview,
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
    togglingOfferId,
    handleActivateOffer,
    handleDeactivateOffer,
    confirmCancelOfferId,
    setConfirmCancelOfferId,
    cancellingOfferId,
    handleCancelOffer,
  } = useProductOffers({
    product,
    effectiveTenantId,
    canWriteCatalog,
    onPricingChanged,
  });

  const activePricing = product.pricing;

  return (
    <div className="space-y-5">
      {/* Current effective pricing summary */}
      <Card
        padding="md"
        tone={activePricing ? "accent" : "default"}
        className="space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <TagIcon className="h-4 w-4 text-primary-strong" />
              <h2 className="font-display text-xl text-foreground">
                Precio vigente en tienda
              </h2>
              {activePricing ? (
                <Badge variant="success" size="sm">
                  Descuento activo
                </Badge>
              ) : (
                <Badge variant="neutral" size="sm">
                  Sin descuento activo
                </Badge>
              )}
              {activePricing?.badgeText ? (
                <Badge variant="primary" size="sm">
                  {activePricing.badgeText}
                </Badge>
              ) : null}
            </div>
            <p className="text-xs text-muted">
              El servidor calcula automáticamente el precio final y aplica el
              descuento al registrar órdenes si se cumplen las condiciones de
              vigencia, cupo y cantidad mínima.
            </p>
          </div>

          <div className="text-right tabular-nums">
            {activePricing ? (
              <div>
                <p className="text-xs text-muted line-through">
                  Base: {activePricing.basePrice} {activePricing.currency}
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {activePricing.finalPrice}{" "}
                  <span className="text-sm font-semibold text-muted">
                    {activePricing.currency}
                  </span>
                </p>
                <p className="text-xs font-semibold text-success">
                  Ahorro: -{activePricing.discountAmount}{" "}
                  {activePricing.currency}
                </p>
              </div>
            ) : referencePrice.amount ? (
              <div>
                <p className="text-xs text-muted">Precio regular</p>
                <p className="text-2xl font-bold text-foreground">
                  {referencePrice.amount}{" "}
                  <span className="text-sm font-semibold text-muted">
                    {referencePrice.currency}
                  </span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted">
                Configura el precio base en Inventario o Variantes.
              </p>
            )}
          </div>
        </div>

        {activePricing ? (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3 text-xs text-muted tabular-nums">
            {activePricing.minQuantity && activePricing.minQuantity > 1 ? (
              <span className="rounded-ui border border-line bg-surface px-2.5 py-1">
                Aplica desde{" "}
                <strong className="text-foreground">
                  {activePricing.minQuantity} unidades
                </strong>{" "}
                por compra
              </span>
            ) : (
              <span className="rounded-ui border border-line bg-surface px-2.5 py-1">
                Aplica desde 1 unidad
              </span>
            )}
            {activePricing.maxUnits != null ? (
              <span className="rounded-ui border border-line bg-surface px-2.5 py-1">
                Cupo restante:{" "}
                <strong className="text-foreground">
                  {activePricing.remainingOfferUnits ?? 0} /{" "}
                  {activePricing.maxUnits} u.
                </strong>
              </span>
            ) : null}
          </div>
        ) : null}
      </Card>

      {/* Offers management header + form */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl text-foreground">
              Ofertas y descuentos ({offers.length})
            </h2>
            <p className="text-xs text-muted">
              No se permiten ofertas activas o programadas solapadas en el mismo
              rango de tiempo para un mismo producto.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar ofertas por estado"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as OfferStatusFilter)
              }
              className="w-auto font-medium"
            >
              <option value="ALL">Todos los estados</option>
              <option value="ACTIVE">Activas</option>
              <option value="SCHEDULED">Programadas</option>
              <option value="PAUSED">Pausadas</option>
              <option value="ENDED">Finalizadas</option>
              <option value="CANCELLED">Canceladas</option>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refreshOffers}
              disabled={loading}
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              Actualizar
            </Button>

            {canWriteCatalog ? (
              <Button
                type="button"
                variant={formOpen ? "outline" : "primary"}
                size="sm"
                onClick={formOpen ? closeForm : openCreateForm}
              >
                {formOpen ? (
                  <>
                    <XIcon className="h-3.5 w-3.5" />
                    Cerrar formulario
                  </>
                ) : (
                  <>
                    <PlusIcon className="h-3.5 w-3.5" />
                    Nueva oferta
                  </>
                )}
              </Button>
            ) : null}
          </div>
        </div>

        {formOpen && canWriteCatalog ? (
          <form
            onSubmit={handleSubmitOffer}
            className="space-y-4 rounded-ui border border-primary-line bg-primary-soft/20 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-wider text-primary-strong uppercase">
                {editingOfferId ? "Editar oferta" : "Crear nueva oferta"}
              </p>
              {editingOfferId ? (
                <Badge variant="neutral" size="sm">
                  Modo {activationModeLabels[activationMode]} (fijo)
                </Badge>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <Label htmlFor="offer-name">Nombre de la oferta</Label>
                <Input
                  id="offer-name"
                  placeholder="Ej. Promo Fin de Semana"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="offer-type">Tipo de descuento</Label>
                <Select
                  id="offer-type"
                  tone="default"
                  controlSize="sm"
                  value={type}
                  onChange={(event) => setType(event.target.value as OfferType)}
                  className="mt-1"
                >
                  <option value="PERCENTAGE">Porcentaje (%)</option>
                  <option value="FIXED_AMOUNT">Monto fijo</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="offer-value">
                  {type === "PERCENTAGE"
                    ? "Porcentaje (1 - 100)"
                    : "Monto a descontar"}
                </Label>
                <Input
                  id="offer-value"
                  inputMode="decimal"
                  placeholder={type === "PERCENTAGE" ? "15" : "5.00"}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  className="mt-1 tabular-nums"
                />
              </div>

              {type === "FIXED_AMOUNT" ? (
                <div>
                  <Label htmlFor="offer-currency">Moneda (ISO)</Label>
                  <Input
                    id="offer-currency"
                    maxLength={3}
                    placeholder="USD"
                    value={currency}
                    onChange={(event) =>
                      setCurrency(event.target.value.toUpperCase())
                    }
                    className="mt-1 font-mono uppercase"
                  />
                </div>
              ) : null}

              <div>
                <Label htmlFor="offer-mode">Modo de activación</Label>
                <Select
                  id="offer-mode"
                  tone="default"
                  controlSize="sm"
                  disabled={Boolean(editingOfferId)}
                  value={activationMode}
                  onChange={(event) =>
                    setActivationMode(event.target.value as OfferActivationMode)
                  }
                  className="mt-1"
                >
                  <option value="DIRECT">Directa (activa al crear)</option>
                  <option value="SCHEDULED">Programada (por fechas)</option>
                  <option value="MANUAL">Manual (activar/pausar)</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="offer-min-qty">Cantidad mínima</Label>
                <Input
                  id="offer-min-qty"
                  inputMode="numeric"
                  placeholder="1"
                  value={minQuantity}
                  onChange={(event) => setMinQuantity(event.target.value)}
                  className="mt-1 tabular-nums"
                />
              </div>

              <div>
                <Label htmlFor="offer-max-units">Cupo máximo (opcional)</Label>
                <Input
                  id="offer-max-units"
                  inputMode="numeric"
                  placeholder="Sin límite"
                  value={maxUnits}
                  onChange={(event) => setMaxUnits(event.target.value)}
                  className="mt-1 tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="offer-badge">
                  Etiqueta promocional (opcional, máx. 60)
                </Label>
                <Input
                  id="offer-badge"
                  maxLength={60}
                  placeholder="Ej. 20% OFF · OFERTA FLASH"
                  value={badgeText}
                  onChange={(event) => setBadgeText(event.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="offer-starts-at">
                  Inicio{" "}
                  {activationMode === "SCHEDULED"
                    ? "(obligatorio)"
                    : "(opcional)"}
                </Label>
                <Input
                  id="offer-starts-at"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(event) => setStartsAt(event.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="offer-ends-at">
                  Fin{" "}
                  {activationMode === "SCHEDULED"
                    ? "(obligatorio)"
                    : "(opcional)"}
                </Label>
                <Input
                  id="offer-ends-at"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(event) => setEndsAt(event.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <p className="text-xs text-muted">
              {activationModeDescriptions[activationMode]}
            </p>

            {preview ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-ui border border-line bg-surface px-3.5 py-2.5 text-xs tabular-nums">
                <div className="flex items-center gap-2 text-muted">
                  <SparklesIcon className="h-3.5 w-3.5 text-primary-strong" />
                  <span>
                    Vista previa del precio unitario
                    {Number(minQuantity) > 1
                      ? ` (llevando ${minQuantity}+ u.)`
                      : ""}
                    :
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-muted line-through">
                    {preview.basePrice} {preview.currency}
                  </span>
                  <span className="font-semibold text-success">
                    -{preview.discountAmount} {preview.currency}
                  </span>
                  <span className="font-bold text-foreground">
                    {preview.finalPrice} {preview.currency}
                  </span>
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeForm}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingOffer}
              >
                <CheckCircleIcon className="h-3.5 w-3.5" />
                {savingOffer
                  ? "Guardando…"
                  : editingOfferId
                    ? "Guardar cambios"
                    : "Crear oferta"}
              </Button>
            </div>
          </form>
        ) : null}

        {loading ? (
          <StateCard
            tone="primary"
            title="Cargando ofertas"
            message="Consultando promociones y descuentos del producto…"
          />
        ) : error ? (
          <StateCard
            tone="danger"
            title="Error al cargar ofertas"
            message={error}
            role="alert"
          />
        ) : offers.length === 0 ? (
          <div className="rounded-ui border border-dashed border-line bg-surface px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              Este producto no tiene ofertas registradas
              {statusFilter !== "ALL" ? " para este estado" : ""}.
            </p>
            <p className="mt-1 text-xs text-muted">
              Crea un descuento por porcentaje o monto fijo con activación
              directa, programada o manual.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-ui border border-line">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                  <th className="px-4 py-3">Oferta</th>
                  <th className="px-4 py-3">Descuento</th>
                  <th className="px-4 py-3">Modo / Estado</th>
                  <th className="px-4 py-3">Vigencia</th>
                  <th className="px-4 py-3 text-right">Cupo / Mínimo</th>
                  {canWriteCatalog ? (
                    <th className="px-4 py-3 text-right">Acciones</th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-line tabular-nums">
                {offers.map((offer) => {
                  const statusMeta = offerStatusConfig[offer.effectiveStatus];
                  const isTerminal =
                    offer.effectiveStatus === "CANCELLED" ||
                    offer.effectiveStatus === "ENDED";
                  const isManual = offer.activationMode === "MANUAL";
                  const canActivate =
                    isManual && offer.effectiveStatus === "PAUSED";
                  const canDeactivate =
                    isManual && offer.effectiveStatus === "ACTIVE";
                  const isBusy =
                    togglingOfferId === offer.id ||
                    cancellingOfferId === offer.id;

                  return (
                    <tr
                      key={offer.id}
                      className="bg-surface transition-colors duration-150 hover:bg-primary-soft/20"
                    >
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-semibold text-foreground">
                            {offer.name}
                          </p>
                          {offer.badgeText ? (
                            <Badge variant="primary" size="sm">
                              {offer.badgeText}
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted">
                          Zona horaria: {offer.timezone}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-bold text-primary-strong">
                          {formatOfferDiscount(offer)}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={statusMeta.variant} size="sm">
                            {statusMeta.label}
                          </Badge>
                          <Badge variant="neutral" size="sm">
                            {activationModeLabels[offer.activationMode]}
                          </Badge>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-muted">
                        <p>Inicio: {formatDateTime(offer.startsAt)}</p>
                        <p>Fin: {formatDateTime(offer.endsAt)}</p>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <p className="font-semibold text-foreground">
                          {offer.maxUnits != null
                            ? `${offer.soldUnits ?? 0}/${offer.maxUnits} u. (rest. ${offer.remainingUnits ?? 0})`
                            : `${offer.soldUnits ?? 0} vendidas · sin cupo`}
                        </p>
                        <p className="text-[11px] text-muted">
                          Mín. {offer.minQuantity ?? 1} u. por compra
                        </p>
                      </td>

                      {canWriteCatalog ? (
                        <td className="px-4 py-3 text-right">
                          {isTerminal ? (
                            <span className="text-[11px] text-muted">
                              Sin acciones
                            </span>
                          ) : confirmCancelOfferId === offer.id ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleCancelOffer(offer)}
                                className="border-danger/40 text-danger hover:bg-danger/10 hover:text-danger"
                              >
                                Confirmar cancelar
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => setConfirmCancelOfferId(null)}
                              >
                                Volver
                              </Button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {canActivate ? (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => handleActivateOffer(offer)}
                                >
                                  Activar
                                </Button>
                              ) : null}
                              {canDeactivate ? (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => handleDeactivateOffer(offer)}
                                >
                                  Pausar
                                </Button>
                              ) : null}
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => startEditOffer(offer)}
                              >
                                Editar
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Cancelar oferta ${offer.name}`}
                                disabled={isBusy}
                                onClick={() =>
                                  setConfirmCancelOfferId(offer.id)
                                }
                                className="text-danger hover:bg-danger/10 hover:text-danger"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
