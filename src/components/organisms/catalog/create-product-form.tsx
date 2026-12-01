"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { ArrowLeftIcon, PackageIcon, PlusIcon } from "@/components/atoms/icons";
import { Label } from "@/components/atoms/label";
import { FormField } from "@/components/molecules/form-field";
import { ProductImageUploader } from "@/components/molecules/product-image-uploader";
import { useCreateProductForm } from "@/hooks/catalog/use-create-product-form";

export function CreateProductForm() {
  const {
    register,
    errors,
    isSubmitting,
    includeInventory,
    productKind,
    isSuperAdmin,
    selectedTenantId,
    tenants,
    loadingTenants,
    imageDrafts,
    pendingImagesCount,
    uploadProgress,
    uploadingImages,
    uploadError,
    manualImageUrl,
    maxImages,
    handleTenantChange,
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
            Volver al catálogo
          </ButtonLink>
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Nuevo Producto
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted">
            Completa la ficha del producto y selecciona sus imágenes; se subirán
            automáticamente antes de guardar.
          </p>
        </div>

        <Badge
          variant="primary"
          className="self-start bg-primary-soft sm:self-center"
        >
          POST /api/v0/products
        </Badge>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Card padding="none" className="overflow-hidden">
              <div className="h-1 bg-primary" />
              <div className="space-y-4 p-4 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-ui border border-primary-line bg-primary-soft text-primary">
                    <PackageIcon className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-xl text-foreground">
                    Información general
                  </h2>
                </div>

                {isSuperAdmin ? (
                  <div>
                    <Label htmlFor="tenantId">Tenant destino</Label>
                    <select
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
                      className="mt-2 w-full rounded-ui border border-primary-line bg-surface px-3 py-2 text-sm text-foreground transition outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-danger"
                    >
                      <option value="">
                        {loadingTenants
                          ? "Cargando tenants…"
                          : "Selecciona un tenant"}
                      </option>
                      {tenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.name} ({tenant.slug})
                        </option>
                      ))}
                    </select>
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
                  <textarea
                    id="description"
                    rows={4}
                    disabled={isSubmitting}
                    placeholder="Describe materiales, presentación y características principales…"
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description ? "description-error" : undefined
                    }
                    className="mt-2 w-full rounded-ui border border-primary-line bg-surface px-3 py-2 text-sm text-foreground transition outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:border-danger aria-[invalid=true]:focus:ring-danger/30"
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

                <div>
                  <Label htmlFor="kind">Modelo comercial</Label>
                  <select
                    id="kind"
                    disabled={isSubmitting}
                    className="mt-2 w-full rounded-ui border border-primary-line bg-surface px-3 py-2 text-sm text-foreground transition outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                    {...register("kind")}
                  >
                    <option value="STOCK">
                      STOCK — Inventario por unidades acumuladas
                    </option>
                    <option value="UNIQUE">
                      UNIQUE — Piezas únicas / seriadas
                    </option>
                  </select>
                  <p className="mt-1.5 text-xs text-muted">
                    {productKind === "UNIQUE"
                      ? "Las unidades individuales se gestionan después de crear el producto."
                      : "Ideal para productos con stock numérico compartido."}
                  </p>
                </div>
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
              <div className="h-1 bg-accent" />
              <div className="space-y-4 p-4 sm:p-6">
                <div>
                  <h2 className="font-display text-xl text-foreground">
                    Inventario inicial
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Define precio unitario, moneda y stock inicial. Los
                    descuentos los calcula la API.
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-ui border border-line bg-surface p-3 text-sm font-medium text-foreground">
                  <input
                    type="checkbox"
                    disabled={isSubmitting}
                    className="h-4 w-4 shrink-0 rounded-ui border-line accent-primary"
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

              <label className="flex cursor-pointer items-start gap-2.5 rounded-ui border border-line bg-surface p-3 text-sm text-foreground">
                <input
                  type="checkbox"
                  disabled={isSubmitting}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-ui border-line accent-primary"
                  {...register("isActive")}
                />
                <span>
                  <span className="block font-medium">Producto activo</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    Si lo desmarcas, quedará guardado como inactivo en el
                    catálogo.
                  </span>
                </span>
              </label>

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
