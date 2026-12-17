"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  LayersIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  TagIcon,
  TrashIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Textarea } from "@/components/atoms/textarea";
import { KpiCard } from "@/components/molecules/kpi-card";
import { StateCard } from "@/components/molecules/state-card";
import {
  attributeFieldTypeLabels,
  CATEGORY_TEMPLATE_PRESETS,
  useCategoriesWorkspace,
} from "@/hooks/categories/use-categories-workspace";
import type { CategoryAttributeFieldType } from "@/types/api";

export function CategoriesWorkspace() {
  const {
    isSuperAdmin,
    canWriteCatalog,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    effectiveTenantId,
    activeOnly,
    setActiveOnly,
    search,
    setSearch,
    items,
    filteredItems,
    loading,
    error,
    stats,
    editorOpen,
    editingId,
    name,
    setName,
    slug,
    setSlug,
    description,
    setDescription,
    isActive,
    setIsActive,
    fields,
    submitting,
    deletingId,
    openCreateForm,
    openEditForm,
    closeEditor,
    addField,
    applyPreset,
    removeField,
    updateField,
    handleSubmit,
    handleToggleActive,
    handleDelete,
    refresh,
  } = useCategoriesWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Categorías y Plantillas
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Organiza tus productos por categoría y define plantillas de
            especificaciones y ejes de variantes (color, talla, peso, capacidad)
            para cada línea de negocio.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Seleccionar empresa para categorías"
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

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>

          {canWriteCatalog ? (
            <Button
              variant={editorOpen ? "secondary" : "primary"}
              size="sm"
              onClick={editorOpen ? closeEditor : openCreateForm}
            >
              {editorOpen ? (
                <>
                  <XIcon className="h-3.5 w-3.5" />
                  Cerrar editor
                </>
              ) : (
                <>
                  <PlusIcon className="h-3.5 w-3.5" />
                  Nueva categoría
                </>
              )}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Total categorías"
          value={stats.total}
          tone="primary"
          icon={<TagIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Activas"
          value={stats.activeCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Con plantilla"
          value={stats.withSchemaCount}
          tone="primary"
          icon={<SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Con variantes"
          value={stats.withVariantAxisCount}
          tone="accent"
          icon={<LayersIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      {!effectiveTenantId ? (
        <StateCard
          tone="accent"
          title="Selecciona una empresa"
          message="Elige una empresa para administrar sus categorías y plantillas de atributos."
        />
      ) : (
        <div className="space-y-5">
          {editorOpen && canWriteCatalog ? (
            <Card tone="primary" padding="md" className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-xl text-foreground">
                    {editingId
                      ? "Editar categoría y plantilla"
                      : "Nueva categoría con plantilla"}
                  </h2>
                  <p className="text-xs text-muted">
                    Los campos que marques como eje de variante ayudarán a
                    generar combinaciones de color, talla o peso en cada
                    producto.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={closeEditor}
                  aria-label="Cerrar formulario de categoría"
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label htmlFor="cat-name">Nombre de la categoría</Label>
                    <Input
                      id="cat-name"
                      placeholder="Ej. Ropa deportiva"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cat-slug">Slug (opcional)</Label>
                    <Input
                      id="cat-slug"
                      placeholder="ropa-deportiva"
                      value={slug}
                      onChange={(event) => setSlug(event.target.value)}
                      className="mt-1.5 font-mono text-xs"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex w-full cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface px-3 py-2 text-sm font-medium text-foreground">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(event) => setIsActive(event.target.checked)}
                        className="h-4 w-4 cursor-pointer accent-primary"
                      />
                      Categoría activa
                    </label>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Label htmlFor="cat-description">
                      Descripción (opcional)
                    </Label>
                    <Textarea
                      id="cat-description"
                      rows={2}
                      placeholder="Describe brevemente los productos que agrupa esta categoría…"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-ui border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">
                        Plantilla de atributos ({fields.length})
                      </h3>
                      <p className="text-xs text-muted">
                        Aplica una plantilla base o agrega tus propios campos
                        dinámicos.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        Object.keys(CATEGORY_TEMPLATE_PRESETS) as Array<
                          keyof typeof CATEGORY_TEMPLATE_PRESETS
                        >
                      ).map((presetKey) => (
                        <Button
                          key={presetKey}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applyPreset(presetKey)}
                        >
                          <SparklesIcon className="h-3 w-3" />
                          {CATEGORY_TEMPLATE_PRESETS[presetKey].label}
                        </Button>
                      ))}
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={addField}
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                        Agregar campo
                      </Button>
                    </div>
                  </div>

                  {fields.length === 0 ? (
                    <p className="rounded-ui border border-dashed border-line p-4 text-center text-xs text-muted">
                      Sin atributos definidos. Puedes guardar la categoría así o
                      agregar campos para guiar la ficha técnica de cada
                      producto.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {fields.map((field, index) => (
                        <div
                          key={field.localKey}
                          className="rounded-ui border border-line bg-background/50 p-3.5"
                        >
                          <div className="mb-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-muted uppercase">
                              Campo #{index + 1}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Eliminar campo ${index + 1}`}
                              onClick={() => removeField(field.localKey)}
                              className="h-7 w-7 text-danger hover:bg-danger/10 hover:text-danger"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                              <Label htmlFor={`field-label-${field.localKey}`}>
                                Etiqueta
                              </Label>
                              <Input
                                id={`field-label-${field.localKey}`}
                                placeholder="Ej. Talla"
                                value={field.label}
                                onChange={(event) =>
                                  updateField(
                                    field.localKey,
                                    "label",
                                    event.target.value,
                                  )
                                }
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label htmlFor={`field-key-${field.localKey}`}>
                                Clave técnica
                              </Label>
                              <Input
                                id={`field-key-${field.localKey}`}
                                placeholder="talla"
                                value={field.key}
                                onChange={(event) =>
                                  updateField(
                                    field.localKey,
                                    "key",
                                    event.target.value,
                                  )
                                }
                                className="mt-1 font-mono text-xs"
                              />
                            </div>
                            <div>
                              <Label htmlFor={`field-type-${field.localKey}`}>
                                Tipo de campo
                              </Label>
                              <Select
                                id={`field-type-${field.localKey}`}
                                tone="default"
                                controlSize="sm"
                                value={field.type}
                                onChange={(event) =>
                                  updateField(
                                    field.localKey,
                                    "type",
                                    event.target
                                      .value as CategoryAttributeFieldType,
                                  )
                                }
                                className="mt-1"
                              >
                                {(
                                  Object.keys(
                                    attributeFieldTypeLabels,
                                  ) as CategoryAttributeFieldType[]
                                ).map((typeKey) => (
                                  <option key={typeKey} value={typeKey}>
                                    {attributeFieldTypeLabels[typeKey]}
                                  </option>
                                ))}
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor={`field-unit-${field.localKey}`}>
                                Unidad (opcional)
                              </Label>
                              <Input
                                id={`field-unit-${field.localKey}`}
                                placeholder="g, cm, GB"
                                value={field.unit}
                                onChange={(event) =>
                                  updateField(
                                    field.localKey,
                                    "unit",
                                    event.target.value,
                                  )
                                }
                                className="mt-1"
                              />
                            </div>

                            {field.type === "select" ||
                            field.type === "color" ? (
                              <div className="sm:col-span-2 lg:col-span-2">
                                <Label
                                  htmlFor={`field-options-${field.localKey}`}
                                >
                                  Opciones sugeridas (separadas por coma)
                                </Label>
                                <Input
                                  id={`field-options-${field.localKey}`}
                                  placeholder={
                                    field.type === "color"
                                      ? "Negro, Blanco, Rojo, Azul"
                                      : "S, M, L, XL"
                                  }
                                  value={field.optionsText}
                                  onChange={(event) =>
                                    updateField(
                                      field.localKey,
                                      "optionsText",
                                      event.target.value,
                                    )
                                  }
                                  className="mt-1"
                                />
                              </div>
                            ) : null}

                            <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
                              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                                <input
                                  type="checkbox"
                                  checked={field.required}
                                  onChange={(event) =>
                                    updateField(
                                      field.localKey,
                                      "required",
                                      event.target.checked,
                                    )
                                  }
                                  className="h-3.5 w-3.5 cursor-pointer accent-primary"
                                />
                                Obligatorio
                              </label>
                              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                                <input
                                  type="checkbox"
                                  checked={field.isVariantAxis}
                                  onChange={(event) =>
                                    updateField(
                                      field.localKey,
                                      "isVariantAxis",
                                      event.target.checked,
                                    )
                                  }
                                  className="h-3.5 w-3.5 cursor-pointer accent-primary"
                                />
                                Eje de variante
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={closeEditor}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={submitting}
                  >
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    {submitting
                      ? "Guardando…"
                      : editingId
                        ? "Actualizar categoría"
                        : "Crear categoría"}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card padding="sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative min-w-0 flex-1 sm:max-w-md">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar categoría por nombre o slug…"
                  aria-label="Buscar categorías"
                  className="pl-9"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={activeOnly}
                  onChange={(event) => setActiveOnly(event.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                Solo categorías activas
              </label>
            </div>
          </Card>

          {loading ? (
            <StateCard
              tone="primary"
              title="Cargando categorías"
              message="Obteniendo categorías y plantillas de atributos…"
            />
          ) : error ? (
            <StateCard
              tone="danger"
              title="Error al cargar categorías"
              message={error}
              role="alert"
            />
          ) : items.length === 0 ? (
            <StateCard
              tone="default"
              title="Sin categorías creadas"
              message="Crea tu primera categoría con plantilla de especificaciones para organizar mejor tus productos y variantes."
            />
          ) : filteredItems.length === 0 ? (
            <StateCard
              tone="default"
              title="Sin coincidencias"
              message="Ninguna categoría coincide con el término buscado."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((category) => {
                const schemaFields = category.attributeSchema?.fields ?? [];
                const variantAxes = schemaFields.filter(
                  (field) => field.isVariantAxis,
                );

                return (
                  <Card
                    key={category.id}
                    padding="md"
                    className="flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-xl text-foreground">
                            {category.name}
                          </h2>
                          <span className="mt-1 inline-block rounded-ui border border-primary-line bg-primary-soft px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary-strong">
                            {category.slug}
                          </span>
                        </div>
                        <Badge
                          variant={category.isActive ? "success" : "neutral"}
                          size="sm"
                        >
                          {category.isActive ? "Activa" : "Inactiva"}
                        </Badge>
                      </div>

                      {category.description ? (
                        <p className="line-clamp-2 text-xs leading-5 text-muted">
                          {category.description}
                        </p>
                      ) : null}

                      <div className="space-y-1.5 border-t border-line pt-3">
                        <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                          Atributos ({schemaFields.length}) · Ejes de variante (
                          {variantAxes.length})
                        </p>
                        {schemaFields.length === 0 ? (
                          <p className="text-xs text-muted">
                            Sin plantilla personalizada.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {schemaFields.map((field) => (
                              <Badge
                                key={field.key}
                                variant={
                                  field.isVariantAxis ? "primary" : "neutral"
                                }
                                size="sm"
                              >
                                {field.label}
                                {field.unit ? ` (${field.unit})` : ""}
                                {field.isVariantAxis ? " · Variante" : ""}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {canWriteCatalog ? (
                      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditForm(category)}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(category)}
                        >
                          {category.isActive ? "Desactivar" : "Activar"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar ${category.name}`}
                          disabled={deletingId === category.id}
                          onClick={() => handleDelete(category)}
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : null}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
