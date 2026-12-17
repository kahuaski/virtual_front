"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { categoriesService } from "@/services/categories.service";
import { tenantsService } from "@/services/tenants.service";
import type {
  Category,
  CategoryAttributeField,
  CategoryAttributeFieldType,
  CategoryAttributeSchema,
  Tenant,
} from "@/types/api";

export const attributeFieldTypeLabels: Record<
  CategoryAttributeFieldType,
  string
> = {
  text: "Texto libre",
  number: "Numérico",
  select: "Lista desplegable",
  boolean: "Sí / No",
  color: "Color",
};

export interface AttributeFieldDraft {
  localKey: string;
  key: string;
  label: string;
  type: CategoryAttributeFieldType;
  unit: string;
  required: boolean;
  isVariantAxis: boolean;
  optionsText: string;
}

let fieldCounter = 0;
function nextFieldKey(): string {
  fieldCounter += 1;
  return `attr-field-${fieldCounter}`;
}

export function slugifyAttributeKey(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
}

function toFieldDraft(field: CategoryAttributeField): AttributeFieldDraft {
  return {
    localKey: nextFieldKey(),
    key: field.key,
    label: field.label,
    type: field.type,
    unit: field.unit ?? "",
    required: Boolean(field.required),
    isVariantAxis: Boolean(field.isVariantAxis),
    optionsText: (field.options ?? []).join(", "),
  };
}

export const CATEGORY_TEMPLATE_PRESETS: Record<
  "ropa" | "alimentos" | "tecnologia",
  { label: string; fields: CategoryAttributeField[] }
> = {
  ropa: {
    label: "Ropa y calzado",
    fields: [
      {
        key: "color",
        label: "Color",
        type: "color",
        required: true,
        isVariantAxis: true,
        options: ["Negro", "Blanco", "Azul", "Verde"],
      },
      {
        key: "talla",
        label: "Talla",
        type: "select",
        required: true,
        isVariantAxis: true,
        options: ["XS", "S", "M", "L", "XL"],
      },
      {
        key: "material",
        label: "Material",
        type: "text",
        required: false,
      },
    ],
  },
  alimentos: {
    label: "Alimentos y bebidas",
    fields: [
      {
        key: "peso_neto",
        label: "Peso neto",
        type: "select",
        unit: "g",
        required: true,
        isVariantAxis: true,
        options: ["250g", "500g", "1kg"],
      },
      {
        key: "sabor",
        label: "Sabor / Variedad",
        type: "select",
        isVariantAxis: true,
        options: ["Original", "Natural", "Chocolate"],
      },
      {
        key: "organico",
        label: "Producto orgánico",
        type: "boolean",
      },
    ],
  },
  tecnologia: {
    label: "Tecnología",
    fields: [
      {
        key: "almacenamiento",
        label: "Almacenamiento",
        type: "select",
        isVariantAxis: true,
        options: ["128GB", "256GB", "512GB"],
      },
      {
        key: "ram",
        label: "Memoria RAM",
        type: "number",
        unit: "GB",
      },
      {
        key: "garantia_meses",
        label: "Garantía",
        type: "number",
        unit: "meses",
      },
    ],
  },
};

export function useCategoriesWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteCatalog = hasPermission("catalog:write");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState(
    user?.tenantId ?? "",
  );
  const [activeOnly, setActiveOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state (create or edit)
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [fields, setFields] = useState<AttributeFieldDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const effectiveTenantId = isSuperAdmin
    ? selectedTenantId
    : (user?.tenantId ?? "");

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

  useEffect(() => {
    if (!effectiveTenantId) {
      return;
    }

    const controller = new AbortController();

    categoriesService
      .list(
        {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          activeOnly: activeOnly || undefined,
        },
        controller.signal,
      )
      .then((response) => {
        if (!controller.signal.aborted) {
          setItems(response.items);
          setError(null);
          setLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setError("No se pudieron cargar las categorías.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [activeOnly, effectiveTenantId, isSuperAdmin, reloadKey]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return items;
    }

    return items.filter(
      (cat) =>
        cat.name.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query) ||
        (cat.description ?? "").toLowerCase().includes(query),
    );
  }, [items, search]);

  const stats = useMemo(() => {
    const activeCount = items.filter((item) => item.isActive).length;
    const withSchemaCount = items.filter(
      (item) => (item.attributeSchema?.fields.length ?? 0) > 0,
    ).length;
    const withVariantAxisCount = items.filter((item) =>
      item.attributeSchema?.fields.some((field) => field.isVariantAxis),
    ).length;

    return {
      total: items.length,
      activeCount,
      withSchemaCount,
      withVariantAxisCount,
    };
  }, [items]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setIsActive(true);
    setFields([]);
  }, []);

  const openCreateForm = useCallback(() => {
    resetForm();
    setEditorOpen(true);
  }, [resetForm]);

  const openEditForm = useCallback((category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description ?? "");
    setIsActive(category.isActive);
    setFields((category.attributeSchema?.fields ?? []).map(toFieldDraft));
    setEditorOpen(true);
  }, []);

  const closeEditor = useCallback(() => {
    setEditorOpen(false);
    resetForm();
  }, [resetForm]);

  const addField = useCallback(() => {
    setFields((prev) => {
      if (prev.length >= 30) {
        showGlobalValidationAlert([
          "Una categoría admite hasta 30 atributos en su plantilla.",
        ]);
        return prev;
      }
      return [
        ...prev,
        {
          localKey: nextFieldKey(),
          key: "",
          label: "",
          type: "text",
          unit: "",
          required: false,
          isVariantAxis: false,
          optionsText: "",
        },
      ];
    });
  }, []);

  const applyPreset = useCallback(
    (presetKey: keyof typeof CATEGORY_TEMPLATE_PRESETS) => {
      const preset = CATEGORY_TEMPLATE_PRESETS[presetKey];
      setFields(preset.fields.map(toFieldDraft));
    },
    [],
  );

  const removeField = useCallback((localKey: string) => {
    setFields((prev) => prev.filter((field) => field.localKey !== localKey));
  }, []);

  const updateField = useCallback(
    <K extends keyof AttributeFieldDraft>(
      localKey: string,
      prop: K,
      value: AttributeFieldDraft[K],
    ) => {
      setFields((prev) =>
        prev.map((field) => {
          if (field.localKey !== localKey) {
            return field;
          }
          const updated = { ...field, [prop]: value };
          if (prop === "label" && !field.key.trim()) {
            updated.key = slugifyAttributeKey(String(value));
          }
          return updated;
        }),
      );
    },
    [],
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      const errors: string[] = [];
      const trimmedName = name.trim();
      if (!trimmedName) {
        errors.push("El nombre de la categoría es obligatorio.");
      }

      const seenKeys = new Set<string>();
      const builtFields: CategoryAttributeField[] = [];

      fields.forEach((draft, index) => {
        const label = draft.label.trim();
        const key = (draft.key.trim() || slugifyAttributeKey(label)).trim();
        const prefix = `Atributo #${index + 1}`;

        if (!label) {
          errors.push(`${prefix}: indica la etiqueta visible.`);
        }
        if (!key) {
          errors.push(`${prefix}: indica la clave técnica.`);
        } else if (seenKeys.has(key)) {
          errors.push(`${prefix}: la clave "${key}" está repetida.`);
        } else {
          seenKeys.add(key);
        }

        const options = draft.optionsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

        if (draft.type === "select" && options.length === 0) {
          errors.push(
            `${prefix}: los campos tipo lista desplegable requieren opciones separadas por coma.`,
          );
        }

        builtFields.push({
          key,
          label,
          type: draft.type,
          ...(draft.unit.trim() ? { unit: draft.unit.trim() } : {}),
          ...(draft.required ? { required: true } : {}),
          ...(draft.isVariantAxis ? { isVariantAxis: true } : {}),
          ...(options.length > 0 ? { options } : {}),
        });
      });

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la categoría");
        return;
      }

      const attributeSchema: CategoryAttributeSchema | null =
        builtFields.length > 0 ? { fields: builtFields } : null;

      setSubmitting(true);
      try {
        if (editingId) {
          await categoriesService.update(editingId, {
            tenantId: isSuperAdmin ? effectiveTenantId : undefined,
            name: trimmedName,
            slug: slug.trim() || undefined,
            description: description.trim() || null,
            attributeSchema,
            isActive,
          });
          showGlobalSuccess(
            `Categoría "${trimmedName}" actualizada.`,
            "Categoría guardada",
          );
        } else {
          await categoriesService.create({
            tenantId: isSuperAdmin ? effectiveTenantId : undefined,
            name: trimmedName,
            slug: slug.trim() || undefined,
            description: description.trim() || null,
            attributeSchema,
            isActive,
          });
          showGlobalSuccess(
            `Categoría "${trimmedName}" creada con ${builtFields.length} atributo(s).`,
            "Categoría creada",
          );
        }

        closeEditor();
        refresh();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSubmitting(false);
      }
    },
    [
      canWriteCatalog,
      closeEditor,
      description,
      editingId,
      effectiveTenantId,
      fields,
      isActive,
      isSuperAdmin,
      name,
      refresh,
      slug,
    ],
  );

  const handleToggleActive = useCallback(
    async (category: Category) => {
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      try {
        const updated = await categoriesService.update(category.id, {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          isActive: !category.isActive,
        });
        setItems((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        showGlobalSuccess(
          `Categoría "${updated.name}" ${updated.isActive ? "activada" : "desactivada"}.`,
          "Estado actualizado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    [canWriteCatalog, effectiveTenantId, isSuperAdmin],
  );

  const handleDelete = useCallback(
    async (category: Category) => {
      if (!canWriteCatalog || !effectiveTenantId) {
        return;
      }

      setDeletingId(category.id);
      try {
        await categoriesService.remove(
          category.id,
          isSuperAdmin ? effectiveTenantId : undefined,
        );
        setItems((prev) => prev.filter((item) => item.id !== category.id));
        if (editingId === category.id) {
          closeEditor();
        }
        showGlobalSuccess(
          `Categoría "${category.name}" eliminada.`,
          "Categoría eliminada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDeletingId(null);
      }
    },
    [canWriteCatalog, closeEditor, editingId, effectiveTenantId, isSuperAdmin],
  );

  return {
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
    loading: Boolean(effectiveTenantId) && loading,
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
  };
}
