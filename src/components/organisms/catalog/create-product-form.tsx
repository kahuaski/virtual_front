"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  ArrowLeftIcon,
  PackageIcon,
  PlusIcon,
  TagIcon,
  TrashIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Textarea } from "@/components/atoms/textarea";
import { FormField } from "@/components/molecules/form-field";
import { ProductImageUploader } from "@/components/molecules/product-image-uploader";
import { useCreateProductForm } from "@/hooks/catalog/use-create-product-form";
import { iconBoxStyles } from "@/lib/ui/variants";

export function CreateProductForm() {
  const {
    register,
    errors,
    isSubmitting,
    includeInventory,
    productKind,
    isFeatured,
    isSuperAdmin,
    selectedTenantId,
    tenants,
    loadingTenants,
    categories,
    selectedCategory,
    templateSpecValues,
    customSpecs,
    imageDrafts,
    pendingImagesCount,
    uploadProgress,
    uploadingImages,
    uploadError,
    manualImageUrl,
    maxImages,
    handleTenantChange,
    updateTemplateSpec,
    addCustomSpec,
    updateCustomSpec,
    removeCustomSpec,
    setManualImageUrl,
    handleFilesSelected,
    handleAddManualUrl,
    removeImage,
    setPrimaryImage,
    updateImageAltText,
    onSubmit,
  } = useCreateProductForm();

  const submitLabel = uploadProgress
    ? `Subiendo imagen ${uploadProgress.current} de ${uploadProgress.total}…`
    : isSubmitting
      ? "Creando producto…"
      : "Crear producto";

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Nuevo Producto
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted">
            Completa la ficha del producto y selecciona sus imágenes; se subirán
            automáticamente antes de guardar.
          </p>
        </div>

        <Badge variant="primary" className="self-start sm:self-center">
          Alta de producto
        </Badge>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Card padding="none" className="overflow-hidden">
              <div className="flex items-center gap-2.5 border-b border-line bg-primary-soft/25 px-4 py-3.5 sm:px-6">
                <span
                  aria-hidden="true"
                  className={iconBoxStyles({ tone: "primary", size: "sm" })}
                >
                  <PackageIcon className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl text-foreground">
                  Información general
                </h2>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                {isSuperAdmin ? (
                  <div>
                    <Label htmlFor="tenantId">Empresa destino</Label>
                    <Select
                      id="tenantId"
                      name="tenantId"
                      value={selectedTenantId}
                      onChange={(event) =>
                        handleTenantChange(event.target.value)
                      }
                      aria-invalid={Boolean(errors.tenantId)}
                      aria-describedby={
                        errors.tenantId ? "tenantId-error" : undefined
                      }
                      disabled={loadingTenants || isSubmitting}
                      className="mt-2"
                    >
                      <option value="">
                        {loadingTenants
                          ? "Cargando empresas…"
                          : "Selecciona una empresa"}
                      </option>
                      {tenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.name} ({tenant.slug})
                        </option>
                      ))}
                    </Select>
                    {selectedTenantId ? (
                      <p className="mt-1.5 font-mono text-[11px] text-primary-strong">
                        Tenant ID: {selectedTenantId}
                      </p>
                    ) : null}
                    {errors.tenantId?.message ? (
                      <p
                        id="tenantId-error"
                        className="mt-2 text-sm font-medium text-danger"
                      >
                        {errors.tenantId.message}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <FormField
                  id="name"
                  label="Nombre del producto"
                  type="text"
                  placeholder="Ej. Zapatilla Urbana Velocity Pro"
                  disabled={isSubmitting}
                  error={errors.name?.message}
                  {...register("name")}
                />

                <div>
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    disabled={isSubmitting}
                    placeholder="Describe materiales, presentación y características principales…"
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description ? "description-error" : undefined
                    }
                    className="mt-2"
                    {...register("description")}
                  />
                  {errors.description?.message ? (
                    <p
                      id="description-error"
                      className="mt-2 text-sm font-medium text-danger"
                    >
                      {errors.description.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="kind">Modelo comercial</Label>
                    <Select
                      id="kind"
                      disabled={isSubmitting}
                      className="mt-2"
                      {...register("kind")}
                    >
                      <option value="STOCK">
                        STOCK — Inventario por unidades acumuladas
                      </option>
                      <option value="UNIQUE">
                        UNIQUE — Piezas únicas / seriadas
                      </option>
                    </Select>
                    <p className="mt-1.5 text-xs text-muted">
                      {productKind === "UNIQUE"
                        ? "Las unidades individuales se gestionan después de crear el producto."
                        : "Admite stock simple o múltiples variantes (color, talla, peso) al gestionarlo."}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="categoryId">Categoría (opcional)</Label>
                    <Select
                      id="categoryId"
                      disabled={isSubmitting}
                      className="mt-2"
                      {...register("categoryId")}
                    >
                      <option value="">Sin categoría</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </Select>
                    <p className="mt-1.5 text-xs text-muted">
                      Si la categoría tiene plantilla, sus atributos aparecerán
                      abajo.
                    </p>
                  </div>
                </div>

                <FormField
                  id="weightGrams"
                  label="Peso base en gramos (opcional)"
                  type="text"
                  inputMode="numeric"
                  placeholder="Ej. 500"
                  disabled={isSubmitting}
                  error={errors.weightGrams?.message}
                  {...register("weightGrams")}
                />
              </div>
            </Card>

            <Card padding="none" className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-primary-soft/20 px-4 py-3.5 sm:px-6">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={iconBoxStyles({ tone: "primary", size: "sm" })}
                  >
                    <TagIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl text-foreground">
                      Especificaciones técnicas
                    </h2>
                    <p className="text-xs text-muted">
                      Ficha técnica dinámica del producto (material, garantía,
                      sabor, etc.).
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={addCustomSpec}
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  Agregar atributo
                </Button>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                {(selectedCategory?.attributeSchema?.fields.length ?? 0) > 0 ? (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold tracking-wider text-primary-strong uppercase">
                      Plantilla de {selectedCategory?.name}
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {selectedCategory?.attributeSchema?.fields.map(
                        (field) => {
                          const rawVal = templateSpecValues[field.key];
                          const stringVal =
                            typeof rawVal === "string" ? rawVal : "";

                          if (field.type === "boolean") {
                            return (
                              <label
                                key={field.key}
                                className="flex cursor-pointer items-center gap-2.5 rounded-ui border border-line bg-surface p-3 text-sm font-medium text-foreground"
                              >
                                <input
                                  type="checkbox"
                                  checked={rawVal === true}
                                  disabled={isSubmitting}
                                  onChange={(event) =>
                                    updateTemplateSpec(
                                      field.key,
                                      event.target.checked,
                                    )
                                  }
                                  className="h-4 w-4 cursor-pointer accent-primary"
                                />
                                <span>{field.label}</span>
                              </label>
                            );
                          }

                          if (
                            field.type === "select" &&
                            (field.options?.length ?? 0) > 0
                          ) {
                            return (
                              <div key={field.key}>
                                <Label htmlFor={`spec-${field.key}`}>
                                  {field.label}
                                  {field.unit ? ` (${field.unit})` : ""}
                                </Label>
                                <Select
                                  id={`spec-${field.key}`}
                                  tone="default"
                                  controlSize="sm"
                                  disabled={isSubmitting}
                                  value={stringVal}
                                  onChange={(event) =>
                                    updateTemplateSpec(
                                      field.key,
                                      event.target.value,
                                    )
                                  }
                                  className="mt-1.5"
                                >
                                  <option value="">Seleccionar…</option>
                                  {field.options?.map((option) => (
                                    <option key={option} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </Select>
                              </div>
                            );
                          }

                          return (
                            <div key={field.key}>
                              <Label htmlFor={`spec-${field.key}`}>
                                {field.label}
                                {field.unit ? ` (${field.unit})` : ""}
                              </Label>
                              <Input
                                id={`spec-${field.key}`}
                                type={
                                  field.type === "number" ? "number" : "text"
                                }
                                placeholder={
                                  field.options?.length
                                    ? `Ej. ${field.options[0]}`
                                    : `Ingresa ${field.label.toLowerCase()}`
                                }
                                disabled={isSubmitting}
                                value={stringVal}
                                onChange={(event) =>
                                  updateTemplateSpec(
                                    field.key,
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>
                          );
                        },
                      )}
                    </div>
                  </div>
                ) : null}

                {customSpecs.length > 0 ? (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Atributos adicionales
                    </p>
                    {customSpecs.map((row, index) => (
                      <div
                        key={row.localKey}
                        className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]"
                      >
                        <Input
                          aria-label={`Nombre especificación ${index + 1}`}
                          placeholder="Ej. Material"
                          disabled={isSubmitting}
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
                          placeholder="Ej. Algodón 100%"
                          disabled={isSubmitting}
                          value={row.value}
                          onChange={(event) =>
                            updateCustomSpec(
                              row.localKey,
                              "value",
                              event.target.value,
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Quitar especificación ${index + 1}`}
                          onClick={() => removeCustomSpec(row.localKey)}
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (selectedCategory?.attributeSchema?.fields.length ?? 0) ===
                  0 ? (
                  <p className="text-xs text-muted">
                    Selecciona una categoría con plantilla o agrega atributos
                    personalizados (opcional).
                  </p>
                ) : null}
              </div>
            </Card>

            <Card padding="none" className="p-4 sm:p-6">
              <ProductImageUploader
                drafts={imageDrafts}
                uploading={uploadingImages}
                uploadProgress={uploadProgress}
                uploadError={uploadError}
                manualImageUrl={manualImageUrl}
                maxImages={maxImages}
                disabled={isSubmitting}
                onManualImageUrlChange={setManualImageUrl}
                onFilesSelected={handleFilesSelected}
                onAddManualUrl={handleAddManualUrl}
                onRemoveImage={removeImage}
                onSetPrimaryImage={setPrimaryImage}
                onAltTextChange={updateImageAltText}
              />
            </Card>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Card padding="none" className="overflow-hidden">
              <div className="border-b border-line bg-accent-soft/45 px-4 py-3.5 sm:px-6">
                <h2 className="font-display text-xl text-foreground">
                  Inventario inicial
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Define precio unitario, moneda y stock inicial. Los descuentos
                  los calcula la API.
                </p>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                <label className="flex cursor-pointer items-center gap-2.5 rounded-ui border border-line bg-surface p-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-primary-line">
                  <input
                    type="checkbox"
                    disabled={isSubmitting}
                    className="h-4 w-4 shrink-0 cursor-pointer rounded-ui border-line accent-primary"
                    {...register("includeInventory")}
                  />
                  <span>Incluir inventario inicial al crear</span>
                </label>

                {includeInventory ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField
                        id="unitPriceAmount"
                        label="Precio unitario"
                        type="text"
                        inputMode="decimal"
                        placeholder="49.90"
                        disabled={isSubmitting}
                        error={errors.unitPriceAmount?.message}
                        {...register("unitPriceAmount")}
                      />

                      <FormField
                        id="currency"
                        label="Moneda (ISO 3)"
                        type="text"
                        maxLength={3}
                        placeholder="USD"
                        disabled={isSubmitting}
                        className="uppercase"
                        error={errors.currency?.message}
                        {...register("currency")}
                      />
                    </div>

                    <FormField
                      id="stock"
                      label="Stock inicial"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      disabled={isSubmitting}
                      error={errors.stock?.message}
                      {...register("stock")}
                    />
                  </div>
                ) : (
                  <p className="rounded-ui border border-line bg-surface p-3 text-xs text-muted">
                    El producto se creará sin inventario (`inventory: null`).
                    Podrás asignarle precio y stock más adelante.
                  </p>
                )}
              </div>
            </Card>

            <Card padding="none" className="space-y-4 p-4 sm:p-6">
              <h2 className="font-display text-xl text-foreground">
                Publicación
              </h2>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-ui border border-line bg-surface p-3 text-sm text-foreground transition-colors duration-150 hover:border-primary-line">
                <input
                  type="checkbox"
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-ui border-line accent-primary"
                  {...register("isActive")}
                />
                <span>
                  <span className="block font-medium">Producto activo</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    Si lo desmarcas, quedará guardado como inactivo en la lista
                    de productos.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-ui border border-line bg-surface p-3 text-sm text-foreground transition-colors duration-150 hover:border-primary-line">
                <input
                  type="checkbox"
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-ui border-line accent-primary"
                  {...register("isFeatured")}
                />
                <span>
                  <span className="block font-medium">Destacar en portada</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    Aparece priorizado en los bloques destacados de la tienda.
                  </span>
                </span>
              </label>

              {isFeatured ? (
                <FormField
                  id="featuredPosition"
                  label="Orden de destacado"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  disabled={isSubmitting}
                  error={errors.featuredPosition?.message}
                  {...register("featuredPosition")}
                />
              ) : null}

              {pendingImagesCount > 0 ? (
                <p className="rounded-ui border border-primary-line bg-primary-soft px-3 py-2 text-xs font-medium text-primary-strong">
                  Se subirán {pendingImagesCount} imagen(es) automáticamente a
                  R2 antes de crear el producto.
                </p>
              ) : null}

              <div className="flex flex-col gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
                <ButtonLink
                  href="/catalog"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                >
                  Cancelar
                </ButtonLink>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting || uploadingImages}
                  className="w-full sm:w-auto"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  {submitLabel}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </form>
    </section>
  );
}
