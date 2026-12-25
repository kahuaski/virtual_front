"use client";

import { useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  LayersIcon,
  PackageIcon,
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
import { Textarea } from "@/components/atoms/textarea";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { StateCard } from "@/components/molecules/state-card";
import { ProductMediaInventoryBar } from "@/components/organisms/catalog/product-media-inventory-bar";
import { ProductOffersPanel } from "@/components/organisms/catalog/product-offers-panel";
import { ProductUnitsPanel } from "@/components/organisms/catalog/product-units-panel";
import {
  useProductDetailWorkspace,
  type ProductDetailTab,
} from "@/hooks/catalog/use-product-detail-workspace";
import type { ProductVariant, ProductVariantOptionType } from "@/types/api";

const axisTypeLabels: Record<ProductVariantOptionType, string> = {
  text: "Texto",
  color: "Color",
  size: "Talla",
  weight: "Peso",
};

export function ProductDetailWorkspace({
  productId,
  initialTab = "details",
}: {
  productId: string;
  initialTab?: ProductDetailTab;
}) {
  const {
    canWriteCatalog,
    effectiveTenantId,
    activeTab,
    setActiveTab,
    product,
    categories,
    selectedCategory,
    variants,
    loading,
    error,
    refresh,
    refreshProductPricing,
    name,
    setName,
    description,
    setDescription,
    categoryId,
    setCategoryId,
    weightGrams,
    setWeightGrams,
    isActive,
    setIsActive,
    isFeatured,
    setIsFeatured,
    featuredPosition,
    setFeaturedPosition,
    templateSpecValues,
    updateTemplateSpec,
    customSpecs,
    addCustomSpec,
    updateCustomSpec,
    removeCustomSpec,
    variantAxes,
    addVariantAxis,
    updateVariantAxis,
    removeVariantAxis,
    importAxesFromCategory,
    savingProduct,
    handleSaveProduct,
    singleOpen,
    toggleSingleOpen,
    singleSku,
    setSingleSku,
    singleTitle,
    setSingleTitle,
    singlePrice,
    setSinglePrice,
    singleCurrency,
    setSingleCurrency,
    singleStock,
    setSingleStock,
    singleMinStock,
    setSingleMinStock,
    singleWeight,
    setSingleWeight,
    singleImageId,
    setSingleImageId,
    singleOptions,
    addSingleOptionRow,
    updateSingleOptionRow,
    removeSingleOptionRow,
    creatingSingle,
    handleCreateSingleVariant,
    bulkRows,
    generateBulkMatrix,
    updateBulkRow,
    removeBulkRow,
    clearBulkRows,
    creatingBulk,
    handleBulkCreateVariants,
    editingVariantId,
    editSku,
    setEditSku,
    editTitle,
    setEditTitle,
    editPrice,
    setEditPrice,
    editCurrency,
    setEditCurrency,
    editStock,
    setEditStock,
    editMinStock,
    setEditMinStock,
    editWeight,
    setEditWeight,
    editImageId,
    setEditImageId,
    editActive,
    setEditActive,
    savingVariant,
    deletingVariantId,
    startEditVariant,
    cancelEditVariant,
    handleSaveVariantEdit,
    handleDeleteVariant,
  } = useProductDetailWorkspace(productId, initialTab);

  const [confirmDeleteVariant, setConfirmDeleteVariant] =
    useState<ProductVariant | null>(null);

  if (loading) {
    return (
      <section className="space-y-4">
        <StateCard
          tone="primary"
          title="Cargando producto"
          message="Obteniendo ficha técnica, especificaciones y variantes…"
        />
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="space-y-4">
        <ButtonLink href="/catalog" variant="ghost" size="sm">
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Volver a productos
        </ButtonLink>
        <StateCard
          tone="danger"
          title="No se pudo cargar el producto"
          message={error ?? "Producto no encontrado."}
          role="alert"
        />
      </section>
    );
  }

  const totalVariantStock = variants.reduce((sum, item) => sum + item.stock, 0);

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <ButtonLink
            href="/catalog"
            variant="ghost"
            size="sm"
            className="mb-2 -ml-3"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Volver a productos
          </ButtonLink>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <Badge variant={product.isActive ? "success" : "neutral"} size="sm">
              {product.isActive ? "Activo" : "Inactivo"}
            </Badge>
            <Badge variant="primary" size="sm">
              {product.kind}
            </Badge>
            {product.pricing ? (
              <Badge variant="success" size="sm">
                {product.pricing.badgeText ?? "En oferta"} ·{" "}
                {product.pricing.finalPrice} {product.pricing.currency}
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 font-mono text-xs text-muted">{product.slug}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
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

      <div
        role="tablist"
        aria-label="Secciones del producto"
        className="flex flex-wrap gap-2 border-b border-line pb-3"
      >
        <Button
          role="tab"
          aria-selected={activeTab === "details"}
          variant={activeTab === "details" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("details")}
        >
          <PackageIcon className="h-3.5 w-3.5" />
          Ficha y especificaciones
        </Button>
        {product.kind === "UNIQUE" ? (
          <Button
            role="tab"
            aria-selected={activeTab === "units" || activeTab === "variants"}
            variant={
              activeTab === "units" || activeTab === "variants"
                ? "primary"
                : "outline"
            }
            size="sm"
            onClick={() => setActiveTab("units")}
          >
            <LayersIcon className="h-3.5 w-3.5" />
            Unidades físicas
          </Button>
        ) : (
          <Button
            role="tab"
            aria-selected={activeTab === "variants"}
            variant={activeTab === "variants" ? "primary" : "outline"}
            size="sm"
            onClick={() => setActiveTab("variants")}
          >
            <LayersIcon className="h-3.5 w-3.5" />
            Variantes ({variants.length})
          </Button>
        )}
        <Button
          role="tab"
          aria-selected={activeTab === "offers"}
          variant={activeTab === "offers" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("offers")}
        >
          <TagIcon className="h-3.5 w-3.5" />
          Ofertas y descuentos
          {product.pricing ? (
            <span className="ml-1 inline-block h-2 w-2 rounded-full bg-success" />
          ) : null}
        </Button>
      </div>

      {activeTab === "details" ? (
        <div className="space-y-5">
          <ProductMediaInventoryBar
            key={`${product.id}:${product.inventory?.unitPriceAmount ?? ""}:${product.inventory?.currency ?? ""}:${product.inventory?.stock ?? ""}:${product.inventory?.minStock ?? ""}`}
            product={product}
            effectiveTenantId={effectiveTenantId}
            canWriteCatalog={canWriteCatalog}
            onInventorySaved={refresh}
          />
          <form onSubmit={handleSaveProduct} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card padding="md" className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-xl text-foreground">
                Información general
              </h2>

              <div>
                <Label htmlFor="edit-prod-name">Nombre del producto</Label>
                <Input
                  id="edit-prod-name"
                  disabled={!canWriteCatalog}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="edit-prod-description">Descripción</Label>
                <Textarea
                  id="edit-prod-description"
                  rows={4}
                  disabled={!canWriteCatalog}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="edit-prod-category">Categoría</Label>
                  <Select
                    id="edit-prod-category"
                    tone="default"
                    controlSize="sm"
                    disabled={!canWriteCatalog}
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    className="mt-1.5"
                  >
                    <option value="">Sin categoría</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="edit-prod-weight">
                    Peso base en gramos (opcional)
                  </Label>
                  <Input
                    id="edit-prod-weight"
                    inputMode="numeric"
                    placeholder="Ej. 450"
                    disabled={!canWriteCatalog}
                    value={weightGrams}
                    onChange={(event) => setWeightGrams(event.target.value)}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface p-2.5 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    disabled={!canWriteCatalog}
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-primary"
                  />
                  Activo en tienda
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface p-2.5 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    disabled={!canWriteCatalog}
                    checked={isFeatured}
                    onChange={(event) => setIsFeatured(event.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-primary"
                  />
                  Destacado
                </label>

                <div>
                  <Label htmlFor="edit-prod-featured-pos">
                    Orden destacado
                  </Label>
                  <Input
                    id="edit-prod-featured-pos"
                    inputMode="numeric"
                    disabled={!canWriteCatalog || !isFeatured}
                    value={featuredPosition}
                    onChange={(event) =>
                      setFeaturedPosition(event.target.value)
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </Card>

            <Card padding="md" className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TagIcon className="h-4 w-4 text-primary-strong" />
                  <h2 className="font-display text-xl text-foreground">
                    Especificaciones dinámicas
                  </h2>
                </div>
                {canWriteCatalog ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addCustomSpec}
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Atributo
                  </Button>
                ) : null}
              </div>

              {(selectedCategory?.attributeSchema?.fields.length ?? 0) > 0 ? (
                <div className="space-y-3 rounded-ui border border-line bg-primary-soft/15 p-3.5">
                  <p className="text-[11px] font-bold tracking-wider text-primary-strong uppercase">
                    Plantilla: {selectedCategory?.name}
                  </p>
                  {selectedCategory?.attributeSchema?.fields.map((field) => {
                    const rawVal = templateSpecValues[field.key];
                    const strVal = typeof rawVal === "string" ? rawVal : "";

                    if (field.type === "boolean") {
                      return (
                        <label
                          key={field.key}
                          className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground"
                        >
                          <input
                            type="checkbox"
                            disabled={!canWriteCatalog}
                            checked={rawVal === true}
                            onChange={(event) =>
                              updateTemplateSpec(
                                field.key,
                                event.target.checked,
                              )
                            }
                            className="h-4 w-4 cursor-pointer accent-primary"
                          />
                          {field.label}
                        </label>
                      );
                    }

                    if (
                      field.type === "select" &&
                      (field.options?.length ?? 0) > 0
                    ) {
                      return (
                        <div key={field.key}>
                          <Label htmlFor={`det-spec-${field.key}`}>
                            {field.label}
                            {field.unit ? ` (${field.unit})` : ""}
                          </Label>
                          <Select
                            id={`det-spec-${field.key}`}
                            tone="default"
                            controlSize="sm"
                            disabled={!canWriteCatalog}
                            value={strVal}
                            onChange={(event) =>
                              updateTemplateSpec(field.key, event.target.value)
                            }
                            className="mt-1"
                          >
                            <option value="">Seleccionar…</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </Select>
                        </div>
                      );
                    }

                    return (
                      <div key={field.key}>
                        <Label htmlFor={`det-spec-${field.key}`}>
                          {field.label}
                          {field.unit ? ` (${field.unit})` : ""}
                        </Label>
                        <Input
                          id={`det-spec-${field.key}`}
                          type={field.type === "number" ? "number" : "text"}
                          disabled={!canWriteCatalog}
                          value={strVal}
                          onChange={(event) =>
                            updateTemplateSpec(field.key, event.target.value)
                          }
                          className="mt-1"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {customSpecs.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                    Atributos personalizados
                  </p>
                  {customSpecs.map((row, index) => (
                    <div
                      key={row.localKey}
                      className="grid grid-cols-[1fr_1fr_auto] gap-2"
                    >
                      <Input
                        aria-label={`Clave especificación ${index + 1}`}
                        placeholder="Clave"
                        disabled={!canWriteCatalog}
                        value={row.key}
                        onChange={(event) =>
                          updateCustomSpec(
                            row.localKey,
                            "key",
                            event.target.value,
                          )
                        }
                      />
                      <Input
                        aria-label={`Valor especificación ${index + 1}`}
                        placeholder="Valor"
                        disabled={!canWriteCatalog}
                        value={row.value}
                        onChange={(event) =>
                          updateCustomSpec(
                            row.localKey,
                            "value",
                            event.target.value,
                          )
                        }
                      />
                      {canWriteCatalog ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar especificación ${index + 1}`}
                          onClick={() => removeCustomSpec(row.localKey)}
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (selectedCategory?.attributeSchema?.fields.length ?? 0) ===
                0 ? (
                <p className="text-xs text-muted">
                  Sin especificaciones registradas. Agrega atributos libres o
                  vincula una categoría con plantilla.
                </p>
              ) : null}
            </Card>
          </div>

          {product.kind === "STOCK" ? (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-xl text-foreground">
                    Ejes de variantes (variantOptions)
                  </h2>
                  <p className="text-xs text-muted">
                    Define los selectores que verá el cliente (ej. Color con
                    formato `Negro:#111111, Rojo:#DC2626` y Talla `S, M, L`).
                  </p>
                </div>
                {canWriteCatalog ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedCategory ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={importAxesFromCategory}
                      >
                        <SparklesIcon className="h-3.5 w-3.5" />
                        Cargar desde categoría
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={addVariantAxis}
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                      Agregar eje
                    </Button>
                  </div>
                ) : null}
              </div>

              {variantAxes.length === 0 ? (
                <p className="text-xs text-muted">
                  Sin ejes configurados todavía.
                </p>
              ) : (
                <div className="space-y-3">
                  {variantAxes.map((axis, index) => (
                    <div
                      key={axis.localKey}
                      className="grid grid-cols-1 gap-3 rounded-ui border border-line bg-surface p-3 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-3">
                        <Label htmlFor={`axis-name-${axis.localKey}`}>
                          Nombre eje #{index + 1}
                        </Label>
                        <Input
                          id={`axis-name-${axis.localKey}`}
                          placeholder="Color / Talla / Peso"
                          disabled={!canWriteCatalog}
                          value={axis.name}
                          onChange={(event) =>
                            updateVariantAxis(
                              axis.localKey,
                              "name",
                              event.target.value,
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Label htmlFor={`axis-type-${axis.localKey}`}>
                          Tipo
                        </Label>
                        <Select
                          id={`axis-type-${axis.localKey}`}
                          tone="default"
                          controlSize="sm"
                          disabled={!canWriteCatalog}
                          value={axis.type}
                          onChange={(event) =>
                            updateVariantAxis(
                              axis.localKey,
                              "type",
                              event.target.value as ProductVariantOptionType,
                            )
                          }
                          className="mt-1"
                        >
                          {(
                            Object.keys(
                              axisTypeLabels,
                            ) as ProductVariantOptionType[]
                          ).map((typeKey) => (
                            <option key={typeKey} value={typeKey}>
                              {axisTypeLabels[typeKey]}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="sm:col-span-6">
                        <Label htmlFor={`axis-vals-${axis.localKey}`}>
                          Valores (separados por coma)
                        </Label>
                        <Input
                          id={`axis-vals-${axis.localKey}`}
                          placeholder={
                            axis.type === "color"
                              ? "Negro:#111111, Blanco:#FFFFFF, Verde:#A1D94E"
                              : "S, M, L, XL"
                          }
                          disabled={!canWriteCatalog}
                          value={axis.valuesText}
                          onChange={(event) =>
                            updateVariantAxis(
                              axis.localKey,
                              "valuesText",
                              event.target.value,
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                      <div className="flex items-end justify-end sm:col-span-1">
                        {canWriteCatalog ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Eliminar eje ${index + 1}`}
                            onClick={() => removeVariantAxis(axis.localKey)}
                            className="text-danger hover:bg-danger/10 hover:text-danger"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ) : null}

          {canWriteCatalog ? (
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingProduct}
              >
                <CheckCircleIcon className="h-3.5 w-3.5" />
                {savingProduct ? "Guardando…" : "Guardar ficha del producto"}
              </Button>
            </div>
          ) : null}
        </form>
        </div>
      ) : activeTab === "offers" ? (
        <ProductOffersPanel
          product={product}
          effectiveTenantId={effectiveTenantId}
          canWriteCatalog={canWriteCatalog}
          onPricingChanged={refreshProductPricing}
        />
      ) : activeTab === "units" || product.kind !== "STOCK" ? (
        <ProductUnitsPanel
          productId={product.id}
          tenantId={effectiveTenantId}
          canWrite={canWriteCatalog}
        />
      ) : (
        <div className="space-y-5">
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Variantes vendibles ({variants.length})
                </h2>
                <p className="text-xs text-muted">
                  Stock combinado en variantes:{" "}
                  <strong className="text-foreground tabular-nums">
                    {totalVariantStock} u.
                  </strong>
                  . Cada combinación maneja su propio SKU, precio, peso y foto.
                </p>
              </div>

              {canWriteCatalog ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={generateBulkMatrix}
                  >
                    <SparklesIcon className="h-3.5 w-3.5" />
                    Generar matriz en lote
                  </Button>
                  <Button
                    type="button"
                    variant={singleOpen ? "outline" : "primary"}
                    size="sm"
                    onClick={toggleSingleOpen}
                  >
                    {singleOpen ? (
                      <>
                        <XIcon className="h-3.5 w-3.5" />
                        Cerrar formulario
                      </>
                    ) : (
                      <>
                        <PlusIcon className="h-3.5 w-3.5" />
                        Nueva variante
                      </>
                    )}
                  </Button>
                </div>
              ) : null}
            </div>

            {singleOpen && canWriteCatalog ? (
              <form
                onSubmit={handleCreateSingleVariant}
                className="space-y-4 rounded-ui border border-primary-line bg-primary-soft/20 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold tracking-wider text-primary-strong uppercase">
                    Crear variante individual
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSingleOptionRow}
                  >
                    <PlusIcon className="h-3 w-3" />
                    Opción
                  </Button>
                </div>

                <div className="space-y-2">
                  {singleOptions.map((row, idx) => (
                    <div
                      key={row.localKey}
                      className="grid grid-cols-[1fr_1fr_auto] gap-2"
                    >
                      <Input
                        aria-label={`Nombre opción ${idx + 1}`}
                        placeholder="Ej. Color"
                        value={row.key}
                        onChange={(event) =>
                          updateSingleOptionRow(
                            row.localKey,
                            "key",
                            event.target.value,
                          )
                        }
                      />
                      <Input
                        aria-label={`Valor opción ${idx + 1}`}
                        placeholder="Ej. Negro"
                        value={row.value}
                        onChange={(event) =>
                          updateSingleOptionRow(
                            row.localKey,
                            "value",
                            event.target.value,
                          )
                        }
                      />
                      {singleOptions.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Quitar opción ${idx + 1}`}
                          onClick={() => removeSingleOptionRow(row.localKey)}
                          className="text-danger"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <Label htmlFor="sv-sku">SKU</Label>
                    <Input
                      id="sv-sku"
                      placeholder="CAM-NEG-M"
                      value={singleSku}
                      onChange={(event) =>
                        setSingleSku(event.target.value.toUpperCase())
                      }
                      className="mt-1 font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-title">Título (opcional)</Label>
                    <Input
                      id="sv-title"
                      placeholder="Negro / M"
                      value={singleTitle}
                      onChange={(event) => setSingleTitle(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-price">Precio</Label>
                    <Input
                      id="sv-price"
                      placeholder="29.90"
                      value={singlePrice}
                      onChange={(event) => setSinglePrice(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-currency">Moneda</Label>
                    <Input
                      id="sv-currency"
                      maxLength={3}
                      value={singleCurrency}
                      onChange={(event) =>
                        setSingleCurrency(event.target.value.toUpperCase())
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-stock">Stock</Label>
                    <Input
                      id="sv-stock"
                      inputMode="numeric"
                      value={singleStock}
                      onChange={(event) => setSingleStock(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-minstock">Stock mínimo</Label>
                    <Input
                      id="sv-minstock"
                      inputMode="numeric"
                      value={singleMinStock}
                      onChange={(event) =>
                        setSingleMinStock(event.target.value)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-weight">Peso (g, opcional)</Label>
                    <Input
                      id="sv-weight"
                      inputMode="numeric"
                      placeholder="250"
                      value={singleWeight}
                      onChange={(event) => setSingleWeight(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sv-image">Imagen asociada</Label>
                    <Select
                      id="sv-image"
                      tone="default"
                      controlSize="sm"
                      value={singleImageId}
                      onChange={(event) => setSingleImageId(event.target.value)}
                      className="mt-1"
                    >
                      <option value="">Imagen principal</option>
                      {product.images.map((img, idx) => (
                        <option key={img.id} value={img.id}>
                          Foto #{idx + 1}
                          {img.altText ? ` — ${img.altText}` : ""}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={toggleSingleOpen}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={creatingSingle}
                  >
                    {creatingSingle ? "Creando…" : "Crear variante"}
                  </Button>
                </div>
              </form>
            ) : null}

            {bulkRows.length > 0 && canWriteCatalog ? (
              <div className="space-y-3 rounded-ui border border-primary-line bg-primary-soft/15 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-primary-strong uppercase">
                      Vista previa del lote ({bulkRows.length} combinaciones)
                    </p>
                    <p className="text-xs text-muted">
                      Ajusta SKU, precio, stock o peso antes de guardar todas en
                      una sola transacción.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={clearBulkRows}
                    >
                      Descartar
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={creatingBulk}
                      onClick={handleBulkCreateVariants}
                    >
                      <CheckCircleIcon className="h-3.5 w-3.5" />
                      {creatingBulk
                        ? "Creando lote…"
                        : `Crear ${bulkRows.length} variantes`}
                    </Button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-[11px] font-semibold text-muted uppercase">
                        <th className="px-2 py-2">Combinación</th>
                        <th className="px-2 py-2">SKU</th>
                        <th className="px-2 py-2">Precio</th>
                        <th className="px-2 py-2">Stock</th>
                        <th className="px-2 py-2">Peso (g)</th>
                        <th className="px-2 py-2 text-right">Quitar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {bulkRows.map((row) => (
                        <tr key={row.localKey}>
                          <td className="px-2 py-2 font-medium text-foreground">
                            {row.title}
                          </td>
                          <td className="px-2 py-2">
                            <Input
                              aria-label={`SKU ${row.title}`}
                              value={row.sku}
                              onChange={(event) =>
                                updateBulkRow(
                                  row.localKey,
                                  "sku",
                                  event.target.value.toUpperCase(),
                                )
                              }
                              className="h-8 font-mono text-xs"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <Input
                              aria-label={`Precio ${row.title}`}
                              value={row.unitPriceAmount}
                              onChange={(event) =>
                                updateBulkRow(
                                  row.localKey,
                                  "unitPriceAmount",
                                  event.target.value,
                                )
                              }
                              className="h-8 w-24 text-xs"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <Input
                              aria-label={`Stock ${row.title}`}
                              inputMode="numeric"
                              value={row.stock}
                              onChange={(event) =>
                                updateBulkRow(
                                  row.localKey,
                                  "stock",
                                  event.target.value,
                                )
                              }
                              className="h-8 w-20 text-xs"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <Input
                              aria-label={`Peso ${row.title}`}
                              inputMode="numeric"
                              value={row.weightGrams}
                              onChange={(event) =>
                                updateBulkRow(
                                  row.localKey,
                                  "weightGrams",
                                  event.target.value,
                                )
                              }
                              className="h-8 w-20 text-xs"
                            />
                          </td>
                          <td className="px-2 py-2 text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Quitar ${row.title}`}
                              onClick={() => removeBulkRow(row.localKey)}
                              className="h-7 w-7 text-danger"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </Card>

          {editingVariantId && canWriteCatalog ? (
            <Card tone="primary" padding="md">
              <form onSubmit={handleSaveVariantEdit} className="space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <h3 className="font-display text-lg text-foreground">
                    Editar variante
                  </h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={cancelEditVariant}
                    aria-label="Cerrar edición de variante"
                  >
                    <XIcon className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <Label htmlFor="ev-sku">SKU</Label>
                    <Input
                      id="ev-sku"
                      value={editSku}
                      onChange={(event) =>
                        setEditSku(event.target.value.toUpperCase())
                      }
                      className="mt-1 font-mono"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-title">Título</Label>
                    <Input
                      id="ev-title"
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-price">Precio</Label>
                    <Input
                      id="ev-price"
                      value={editPrice}
                      onChange={(event) => setEditPrice(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-currency">Moneda</Label>
                    <Input
                      id="ev-currency"
                      maxLength={3}
                      value={editCurrency}
                      onChange={(event) =>
                        setEditCurrency(event.target.value.toUpperCase())
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-stock">Stock</Label>
                    <Input
                      id="ev-stock"
                      inputMode="numeric"
                      value={editStock}
                      onChange={(event) => setEditStock(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-minstock">Stock mínimo</Label>
                    <Input
                      id="ev-minstock"
                      inputMode="numeric"
                      value={editMinStock}
                      onChange={(event) => setEditMinStock(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-weight">Peso (g)</Label>
                    <Input
                      id="ev-weight"
                      inputMode="numeric"
                      value={editWeight}
                      onChange={(event) => setEditWeight(event.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ev-image">Imagen</Label>
                    <Select
                      id="ev-image"
                      tone="default"
                      controlSize="sm"
                      value={editImageId}
                      onChange={(event) => setEditImageId(event.target.value)}
                      className="mt-1"
                    >
                      <option value="">Imagen principal</option>
                      {product.images.map((img, idx) => (
                        <option key={img.id} value={img.id}>
                          Foto #{idx + 1}
                          {img.altText ? ` — ${img.altText}` : ""}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={editActive}
                      onChange={(event) => setEditActive(event.target.checked)}
                      className="h-4 w-4 cursor-pointer accent-primary"
                    />
                    Variante activa para venta
                  </label>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={cancelEditVariant}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={savingVariant}
                    >
                      {savingVariant ? "Guardando…" : "Guardar cambios"}
                    </Button>
                  </div>
                </div>
              </form>
            </Card>
          ) : null}

          {variants.length === 0 ? (
            <StateCard
              tone="default"
              title="Sin variantes registradas"
              message="Puedes configurar ejes en la pestaña 'Ficha y especificaciones' y usar 'Generar matriz en lote', o crear una variante individual."
            />
          ) : (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3">Variante / SKU</th>
                      <th className="px-4 py-3">Opciones</th>
                      <th className="px-4 py-3 text-right">Precio</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3">Estado</th>
                      {canWriteCatalog ? (
                        <th className="px-4 py-3 text-right">Acciones</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {variants.map((variant) => (
                      <tr key={variant.id} className="bg-surface">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {variant.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={variant.imageUrl}
                                alt={variant.title}
                                className="h-9 w-9 shrink-0 rounded-ui border border-line object-cover"
                              />
                            ) : null}
                            <div>
                              <p className="font-semibold text-foreground">
                                {variant.title}
                              </p>
                              <p className="font-mono text-[11px] text-muted">
                                {variant.sku}
                                {variant.weightGrams
                                  ? ` · ${variant.weightGrams} g`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(variant.options).map(([k, v]) => (
                              <Badge key={k} variant="neutral" size="sm">
                                {k}: {v}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-foreground tabular-nums">
                          {variant.currency} {variant.unitPriceAmount}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <span
                            className={
                              variant.stock <= 0
                                ? "font-bold text-danger"
                                : variant.minStock > 0 &&
                                    variant.stock <= variant.minStock
                                  ? "font-bold text-accent-strong"
                                  : "font-semibold text-foreground"
                            }
                          >
                            {variant.stock}
                          </span>
                          <span className="text-muted">
                            {" "}
                            (mín. {variant.minStock})
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={variant.isActive ? "success" : "neutral"}
                            size="sm"
                          >
                            {variant.isActive ? "Activa" : "Inactiva"}
                          </Badge>
                        </td>
                        {canWriteCatalog ? (
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => startEditVariant(variant)}
                              >
                                Editar
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Eliminar variante ${variant.sku}`}
                                disabled={deletingVariantId === variant.id}
                                onClick={() => setConfirmDeleteVariant(variant)}
                                className="text-danger hover:bg-danger/10 hover:text-danger"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteVariant)}
        title="¿Eliminar esta variante?"
        description={
          confirmDeleteVariant
            ? `Se eliminará la variante ${confirmDeleteVariant.sku} (${confirmDeleteVariant.title}). Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Sí, eliminar variante"
        tone="danger"
        busy={
          Boolean(confirmDeleteVariant) &&
          deletingVariantId === confirmDeleteVariant?.id
        }
        onCancel={() => setConfirmDeleteVariant(null)}
        onConfirm={async () => {
          if (!confirmDeleteVariant) {
            return;
          }
          const target = confirmDeleteVariant;
          setConfirmDeleteVariant(null);
          await handleDeleteVariant(target);
        }}
      />
    </section>
  );
}
