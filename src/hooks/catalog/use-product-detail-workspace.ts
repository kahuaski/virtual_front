"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { categoriesService } from "@/services/categories.service";
import { productVariantsService } from "@/services/product-variants.service";
import { productsService } from "@/services/products.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type {
  Category,
  CreateProductVariantItemInput,
  Product,
  ProductSpecifications,
  ProductVariant,
  ProductVariantOptionDefinition,
  ProductVariantOptionType,
} from "@/types/api";

export type ProductDetailTab = "details" | "variants" | "units" | "offers";

export interface SpecRowDraft {
  localKey: string;
  key: string;
  value: string;
}

export interface VariantAxisDraft {
  localKey: string;
  name: string;
  type: ProductVariantOptionType;
  valuesText: string;
}

export interface BulkVariantRowDraft {
  localKey: string;
  sku: string;
  title: string;
  options: Record<string, string>;
  unitPriceAmount: string;
  currency: string;
  stock: string;
  minStock: string;
  weightGrams: string;
  imageId: string;
  isActive: boolean;
}

let seq = 0;
function nextKey(prefix: string): string {
  seq += 1;
  return `${prefix}-${seq}`;
}

function skuSegment(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 6);
}

export function buildOptionsSignature(options: Record<string, string>): string {
  return Object.entries(options)
    .map(([k, v]) => `${k.trim().toLowerCase()}=${v.trim().toLowerCase()}`)
    .sort()
    .join("|");
}

function parseAxisValues(
  raw: string,
): Array<{ label: string; value?: string }> {
  return raw
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const colonIdx = token.indexOf(":");
      if (colonIdx > 0) {
        const label = token.slice(0, colonIdx).trim();
        const value = token.slice(colonIdx + 1).trim();
        return value ? { label, value } : { label };
      }
      return { label: token };
    });
}

function formatAxisValues(
  values: Array<{ label: string; value?: string }>,
): string {
  return values
    .map((entry) =>
      entry.value && entry.value !== entry.label
        ? `${entry.label}:${entry.value}`
        : entry.label,
    )
    .join(", ");
}

function toAxisDrafts(
  definitions: ProductVariantOptionDefinition[] | null | undefined,
): VariantAxisDraft[] {
  return (definitions ?? []).map((def) => ({
    localKey: nextKey("axis"),
    name: def.name,
    type: def.type,
    valuesText: formatAxisValues(def.values),
  }));
}

function toVariantOptionDefinitions(
  drafts: VariantAxisDraft[],
): ProductVariantOptionDefinition[] {
  const result: ProductVariantOptionDefinition[] = [];
  for (const draft of drafts) {
    const name = draft.name.trim();
    const values = parseAxisValues(draft.valuesText);
    if (name && values.length > 0) {
      result.push({ name, type: draft.type, values });
    }
  }
  return result;
}

export function generateCartesianCombinations(
  axes: ProductVariantOptionDefinition[],
): Array<Record<string, string>> {
  if (axes.length === 0) {
    return [];
  }

  let acc: Array<Record<string, string>> = [{}];
  for (const axis of axes) {
    const next: Array<Record<string, string>> = [];
    for (const base of acc) {
      for (const option of axis.values) {
        next.push({ ...base, [axis.name]: option.label });
      }
    }
    acc = next;
  }

  return acc;
}

export function useProductDetailWorkspace(
  productId: string,
  initialTab: ProductDetailTab = "details",
) {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteCatalog = hasPermission("catalog:write");
  const productsSyncVersion = useRealtimeResourceVersion("products");

  const [activeTab, setActiveTab] = useState<ProductDetailTab>(initialTab);
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // General + specifications form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [weightGrams, setWeightGrams] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [featuredPosition, setFeaturedPosition] = useState("0");
  const [templateSpecValues, setTemplateSpecValues] = useState<
    Record<string, string | boolean>
  >({});
  const [customSpecs, setCustomSpecs] = useState<SpecRowDraft[]>([]);
  const [variantAxes, setVariantAxes] = useState<VariantAxisDraft[]>([]);
  const [savingProduct, setSavingProduct] = useState(false);

  // Single variant creation form
  const [singleOpen, setSingleOpen] = useState(false);
  const [singleSku, setSingleSku] = useState("");
  const [singleTitle, setSingleTitle] = useState("");
  const [singlePrice, setSinglePrice] = useState("");
  const [singleCurrency, setSingleCurrency] = useState("USD");
  const [singleStock, setSingleStock] = useState("0");
  const [singleMinStock, setSingleMinStock] = useState("0");
  const [singleWeight, setSingleWeight] = useState("");
  const [singleImageId, setSingleImageId] = useState("");
  const [singleOptions, setSingleOptions] = useState<SpecRowDraft[]>([
    { localKey: "opt-init-1", key: "Color", value: "" },
  ]);
  const [creatingSingle, setCreatingSingle] = useState(false);

  // Bulk matrix generator
  const [bulkRows, setBulkRows] = useState<BulkVariantRowDraft[]>([]);
  const [creatingBulk, setCreatingBulk] = useState(false);

  // Edit existing variant
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
  const [editSku, setEditSku] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCurrency, setEditCurrency] = useState("USD");
  const [editStock, setEditStock] = useState("0");
  const [editMinStock, setEditMinStock] = useState("0");
  const [editWeight, setEditWeight] = useState("");
  const [editImageId, setEditImageId] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [savingVariant, setSavingVariant] = useState(false);
  const [deletingVariantId, setDeletingVariantId] = useState<string | null>(
    null,
  );

  const hydrateFromProduct = useCallback(
    (loaded: Product, loadedCategories: Category[]) => {
      setName(loaded.name);
      setDescription(loaded.description);
      setCategoryId(loaded.categoryId ?? "");
      setWeightGrams(
        loaded.weightGrams != null ? String(loaded.weightGrams) : "",
      );
      setIsActive(loaded.isActive);
      setIsFeatured(Boolean(loaded.isFeatured));
      setFeaturedPosition(String(loaded.featuredPosition ?? 0));
      setVariantAxes(toAxisDrafts(loaded.variantOptions));

      setSinglePrice(loaded.inventory?.unitPriceAmount ?? "");
      setSingleCurrency(loaded.inventory?.currency ?? "USD");

      const category = loadedCategories.find(
        (cat) => cat.id === loaded.categoryId,
      );
      const schemaKeys = new Set(
        (category?.attributeSchema?.fields ?? []).map((field) => field.key),
      );
      const nextTemplate: Record<string, string | boolean> = {};
      const nextCustom: SpecRowDraft[] = [];

      for (const [key, val] of Object.entries(loaded.specifications ?? {})) {
        if (val === null || val === undefined) {
          continue;
        }
        if (schemaKeys.has(key)) {
          nextTemplate[key] = typeof val === "boolean" ? val : String(val);
        } else {
          nextCustom.push({
            localKey: nextKey("spec"),
            key,
            value: String(val),
          });
        }
      }

      setTemplateSpecValues(nextTemplate);
      setCustomSpecs(nextCustom);
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    productsService
      .getById(productId, controller.signal)
      .then(async (loaded) => {
        if (controller.signal.aborted) {
          return;
        }

        const tenantParam = isSuperAdmin ? loaded.tenantId : undefined;
        const [catsRes, varsRes] = await Promise.all([
          categoriesService
            .list({ tenantId: tenantParam }, controller.signal)
            .catch(() => ({ items: [] as Category[] })),
          loaded.kind === "STOCK"
            ? productVariantsService
                .list(loaded.id, tenantParam, controller.signal)
                .catch(() => ({ items: loaded.variants ?? [] }))
            : Promise.resolve({ items: [] as ProductVariant[] }),
        ]);

        if (!controller.signal.aborted) {
          setProduct(loaded);
          setCategories(catsRes.items);
          setVariants(varsRes.items);
          hydrateFromProduct(loaded, catsRes.items);
          setError(null);
          setLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setError("No se pudo cargar el detalle del producto.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [hydrateFromProduct, isSuperAdmin, productId, reloadKey]);

  const selectedCategory = useMemo(
    () => categories.find((cat) => cat.id === categoryId) ?? null,
    [categories, categoryId],
  );

  const effectiveTenantId =
    isSuperAdmin && product ? product.tenantId : undefined;

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const refreshProductPricing = useCallback(async () => {
    try {
      const latest = await productsService.getById(productId);
      setProduct(latest);
    } catch {
      // Keep current product state if background pricing refresh fails
    }
  }, [productId]);

  useEffect(() => {
    if (productsSyncVersion === 0) {
      return;
    }
    const controller = new AbortController();
    productsService
      .getById(productId, controller.signal)
      .then((latest) => {
        if (!controller.signal.aborted) {
          setProduct(latest);
        }
      })
      .catch(() => {
        // Keep current product state if background pricing refresh fails
      });
    return () => controller.abort();
  }, [productId, productsSyncVersion]);

  const updateTemplateSpec = useCallback(
    (key: string, value: string | boolean) => {
      setTemplateSpecValues((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const addCustomSpec = useCallback(() => {
    setCustomSpecs((prev) => [
      ...prev,
      { localKey: nextKey("spec"), key: "", value: "" },
    ]);
  }, []);

  const updateCustomSpec = useCallback(
    (localKey: string, prop: "key" | "value", value: string) => {
      setCustomSpecs((prev) =>
        prev.map((row) =>
          row.localKey === localKey ? { ...row, [prop]: value } : row,
        ),
      );
    },
    [],
  );

  const removeCustomSpec = useCallback((localKey: string) => {
    setCustomSpecs((prev) => prev.filter((row) => row.localKey !== localKey));
  }, []);

  const addVariantAxis = useCallback(() => {
    setVariantAxes((prev) => [
      ...prev,
      {
        localKey: nextKey("axis"),
        name: "",
        type: "text",
        valuesText: "",
      },
    ]);
  }, []);

  const updateVariantAxis = useCallback(
    <K extends keyof VariantAxisDraft>(
      localKey: string,
      prop: K,
      value: VariantAxisDraft[K],
    ) => {
      setVariantAxes((prev) =>
        prev.map((axis) =>
          axis.localKey === localKey ? { ...axis, [prop]: value } : axis,
        ),
      );
    },
    [],
  );

  const removeVariantAxis = useCallback((localKey: string) => {
    setVariantAxes((prev) => prev.filter((axis) => axis.localKey !== localKey));
  }, []);

  const importAxesFromCategory = useCallback(() => {
    const axisFields = (selectedCategory?.attributeSchema?.fields ?? []).filter(
      (field) => field.isVariantAxis,
    );
    if (axisFields.length === 0) {
      showGlobalValidationAlert([
        "La categoría seleccionada no define campos marcados como eje de variante.",
      ]);
      return;
    }

    const mapped: VariantAxisDraft[] = axisFields.map((field) => ({
      localKey: nextKey("axis"),
      name: field.label,
      type:
        field.type === "color"
          ? "color"
          : field.key.includes("peso")
            ? "weight"
            : field.key.includes("talla")
              ? "size"
              : "text",
      valuesText: (field.options ?? []).join(", "),
    }));
    setVariantAxes(mapped);
  }, [selectedCategory]);

  const handleSaveProduct = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!product || !canWriteCatalog) {
        return;
      }

      const errors: string[] = [];
      if (!name.trim()) {
        errors.push("El nombre del producto es obligatorio.");
      }
      if (!description.trim()) {
        errors.push("La descripción del producto es obligatoria.");
      }
      if (weightGrams.trim() && !/^[1-9]\d*$/.test(weightGrams.trim())) {
        errors.push("El peso debe ser un entero positivo en gramos.");
      }
      if (featuredPosition.trim() && !/^\d+$/.test(featuredPosition.trim())) {
        errors.push(
          "La posición destacada debe ser un entero mayor o igual a 0.",
        );
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa los datos del producto");
        return;
      }

      const specifications: ProductSpecifications = {};
      for (const field of selectedCategory?.attributeSchema?.fields ?? []) {
        const rawVal = templateSpecValues[field.key];
        if (field.type === "boolean") {
          if (typeof rawVal === "boolean") {
            specifications[field.key] = rawVal;
          }
          continue;
        }
        if (typeof rawVal === "string" && rawVal.trim()) {
          if (field.type === "number") {
            const parsedNum = Number(rawVal.trim());
            specifications[field.key] = Number.isNaN(parsedNum)
              ? rawVal.trim()
              : parsedNum;
          } else {
            specifications[field.key] = rawVal.trim();
          }
        }
      }
      for (const row of customSpecs) {
        const key = row.key.trim();
        const value = row.value.trim();
        if (key && value) {
          specifications[key] = value;
        }
      }

      const parsedAxes = toVariantOptionDefinitions(variantAxes);

      setSavingProduct(true);
      try {
        const updated = await productsService.update(product.id, {
          tenantId: effectiveTenantId,
          categoryId: categoryId.trim() || null,
          name: name.trim(),
          description: description.trim(),
          weightGrams: weightGrams.trim() ? Number(weightGrams.trim()) : null,
          specifications:
            Object.keys(specifications).length > 0 ? specifications : null,
          variantOptions: parsedAxes.length > 0 ? parsedAxes : null,
          isActive,
          isFeatured,
          featuredPosition: Number(featuredPosition.trim() || "0"),
        });

        setProduct(updated);
        showGlobalSuccess(
          `Producto "${updated.name}" actualizado correctamente.`,
          "Cambios guardados",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSavingProduct(false);
      }
    },
    [
      canWriteCatalog,
      categoryId,
      customSpecs,
      description,
      effectiveTenantId,
      featuredPosition,
      isActive,
      isFeatured,
      name,
      product,
      selectedCategory,
      templateSpecValues,
      variantAxes,
      weightGrams,
    ],
  );

  // Single variant helpers
  const addSingleOptionRow = useCallback(() => {
    setSingleOptions((prev) => [
      ...prev,
      { localKey: nextKey("opt"), key: "", value: "" },
    ]);
  }, []);

  const updateSingleOptionRow = useCallback(
    (localKey: string, prop: "key" | "value", value: string) => {
      setSingleOptions((prev) =>
        prev.map((row) =>
          row.localKey === localKey ? { ...row, [prop]: value } : row,
        ),
      );
    },
    [],
  );

  const removeSingleOptionRow = useCallback((localKey: string) => {
    setSingleOptions((prev) => prev.filter((row) => row.localKey !== localKey));
  }, []);

  const handleCreateSingleVariant = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!product || !canWriteCatalog) {
        return;
      }

      const options: Record<string, string> = {};
      for (const row of singleOptions) {
        const k = row.key.trim();
        const v = row.value.trim();
        if (k && v) {
          options[k] = v;
        }
      }

      const errors: string[] = [];
      if (!singleSku.trim()) {
        errors.push("El SKU de la variante es obligatorio.");
      }
      if (Object.keys(options).length === 0) {
        errors.push("Agrega al menos una opción (ej. Color = Negro).");
      }
      if (!/^\d+(\.\d{1,2})?$/.test(singlePrice.trim())) {
        errors.push("Ingresa un precio válido (ej. 29.90).");
      }
      if (!/^[A-Z]{3}$/.test(singleCurrency.trim().toUpperCase())) {
        errors.push("La moneda debe tener 3 letras (ej. USD).");
      }
      if (singleWeight.trim() && !/^[1-9]\d*$/.test(singleWeight.trim())) {
        errors.push("El peso de la variante debe ser un entero positivo.");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la variante");
        return;
      }

      setCreatingSingle(true);
      try {
        const created = await productVariantsService.create(product.id, {
          tenantId: effectiveTenantId,
          sku: singleSku.trim().toUpperCase(),
          ...(singleTitle.trim() ? { title: singleTitle.trim() } : {}),
          options,
          unitPriceAmount: singlePrice.trim(),
          currency: singleCurrency.trim().toUpperCase(),
          stock: Number(singleStock.trim() || "0"),
          minStock: Number(singleMinStock.trim() || "0"),
          weightGrams: singleWeight.trim() ? Number(singleWeight.trim()) : null,
          imageId: singleImageId.trim() || null,
          isActive: true,
        });

        setVariants((prev) => [...prev, created]);
        setSingleSku("");
        setSingleTitle("");
        setSingleStock("0");
        setSingleMinStock("0");
        setSingleWeight("");
        setSingleImageId("");
        setSingleOpen(false);
        showGlobalSuccess(
          `Variante ${created.sku} (${created.title}) creada.`,
          "Variante creada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setCreatingSingle(false);
      }
    },
    [
      canWriteCatalog,
      effectiveTenantId,
      product,
      singleCurrency,
      singleImageId,
      singleMinStock,
      singleOptions,
      singlePrice,
      singleSku,
      singleStock,
      singleTitle,
      singleWeight,
    ],
  );

  // Bulk matrix generator
  const generateBulkMatrix = useCallback(() => {
    if (!product) {
      return;
    }

    const definitions = toVariantOptionDefinitions(variantAxes);
    if (definitions.length === 0) {
      showGlobalValidationAlert([
        "Define al menos un eje de variantes (ej. Color y Talla con sus valores) antes de generar la matriz.",
      ]);
      return;
    }

    const combos = generateCartesianCombinations(definitions);
    if (combos.length > 100) {
      showGlobalValidationAlert([
        `La matriz genera ${combos.length} combinaciones y el límite por lote es 100. Reduce los valores o divide en dos lotes.`,
      ]);
      return;
    }

    const existingSignatures = new Set(
      variants.map((variant) => buildOptionsSignature(variant.options)),
    );
    const prefix = skuSegment(product.slug || product.name) || "VAR";
    const basePrice = product.inventory?.unitPriceAmount ?? "0.00";
    const baseCurrency = product.inventory?.currency ?? "USD";
    const baseWeight =
      product.weightGrams != null ? String(product.weightGrams) : "";

    const rows: BulkVariantRowDraft[] = [];
    for (const options of combos) {
      if (existingSignatures.has(buildOptionsSignature(options))) {
        continue;
      }

      const valueList = Object.values(options);
      const skuParts = [prefix, ...valueList.map(skuSegment).filter(Boolean)];
      rows.push({
        localKey: nextKey("bulk"),
        sku: skuParts.join("-").slice(0, 64),
        title: valueList.join(" / "),
        options,
        unitPriceAmount: basePrice,
        currency: baseCurrency,
        stock: "0",
        minStock: "0",
        weightGrams: baseWeight,
        imageId: "",
        isActive: true,
      });
    }

    if (rows.length === 0) {
      showGlobalValidationAlert([
        "Todas las combinaciones de estos ejes ya existen como variantes en el producto.",
      ]);
      return;
    }

    setBulkRows(rows);
  }, [product, variantAxes, variants]);

  const updateBulkRow = useCallback(
    <K extends keyof BulkVariantRowDraft>(
      localKey: string,
      prop: K,
      value: BulkVariantRowDraft[K],
    ) => {
      setBulkRows((prev) =>
        prev.map((row) =>
          row.localKey === localKey ? { ...row, [prop]: value } : row,
        ),
      );
    },
    [],
  );

  const removeBulkRow = useCallback((localKey: string) => {
    setBulkRows((prev) => prev.filter((row) => row.localKey !== localKey));
  }, []);

  const handleBulkCreateVariants = useCallback(async () => {
    if (!product || !canWriteCatalog || bulkRows.length === 0) {
      return;
    }

    const errors: string[] = [];
    const preparedItems: CreateProductVariantItemInput[] = [];

    bulkRows.forEach((row, index) => {
      const label = `Fila #${index + 1}`;
      if (!row.sku.trim()) {
        errors.push(`${label}: el SKU es obligatorio.`);
      }
      if (!/^\d+(\.\d{1,2})?$/.test(row.unitPriceAmount.trim())) {
        errors.push(`${label}: precio inválido.`);
      }
      if (!/^\d+$/.test(row.stock.trim() || "0")) {
        errors.push(`${label}: stock inválido.`);
      }
      if (
        row.weightGrams.trim() &&
        !/^[1-9]\d*$/.test(row.weightGrams.trim())
      ) {
        errors.push(`${label}: peso inválido.`);
      }

      preparedItems.push({
        sku: row.sku.trim().toUpperCase(),
        title: row.title.trim() || undefined,
        options: row.options,
        unitPriceAmount: row.unitPriceAmount.trim(),
        currency: row.currency.trim().toUpperCase() || "USD",
        stock: Number(row.stock.trim() || "0"),
        minStock: Number(row.minStock.trim() || "0"),
        weightGrams: row.weightGrams.trim()
          ? Number(row.weightGrams.trim())
          : null,
        imageId: row.imageId.trim() || null,
        isActive: row.isActive,
      });
    });

    if (errors.length > 0) {
      showGlobalValidationAlert(errors, "Revisa la matriz de variantes");
      return;
    }

    setCreatingBulk(true);
    try {
      const created = await productVariantsService.bulkCreate(product.id, {
        tenantId: effectiveTenantId,
        items: preparedItems,
      });
      setVariants((prev) => [...prev, ...created.items]);
      setBulkRows([]);
      showGlobalSuccess(
        `Se crearon ${created.items.length} variantes en lote.`,
        "Variantes creadas",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setCreatingBulk(false);
    }
  }, [bulkRows, canWriteCatalog, effectiveTenantId, product]);

  // Edit existing variant
  const startEditVariant = useCallback((variant: ProductVariant) => {
    setEditingVariantId(variant.id);
    setEditSku(variant.sku);
    setEditTitle(variant.title);
    setEditPrice(variant.unitPriceAmount);
    setEditCurrency(variant.currency);
    setEditStock(String(variant.stock));
    setEditMinStock(String(variant.minStock));
    setEditWeight(
      variant.weightGrams != null ? String(variant.weightGrams) : "",
    );
    setEditImageId(variant.imageId ?? "");
    setEditActive(variant.isActive);
  }, []);

  const cancelEditVariant = useCallback(() => {
    setEditingVariantId(null);
  }, []);

  const handleSaveVariantEdit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!product || !editingVariantId || !canWriteCatalog) {
        return;
      }

      const errors: string[] = [];
      if (!editSku.trim()) {
        errors.push("El SKU es obligatorio.");
      }
      if (!/^\d+(\.\d{1,2})?$/.test(editPrice.trim())) {
        errors.push("Ingresa un precio válido (ej. 29.90).");
      }
      if (!/^\d+$/.test(editStock.trim())) {
        errors.push("El stock debe ser un entero mayor o igual a 0.");
      }
      if (editWeight.trim() && !/^[1-9]\d*$/.test(editWeight.trim())) {
        errors.push("El peso debe ser un entero positivo.");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la variante");
        return;
      }

      setSavingVariant(true);
      try {
        const updated = await productVariantsService.update(
          product.id,
          editingVariantId,
          {
            tenantId: effectiveTenantId,
            sku: editSku.trim().toUpperCase(),
            title: editTitle.trim() || undefined,
            unitPriceAmount: editPrice.trim(),
            currency: editCurrency.trim().toUpperCase(),
            stock: Number(editStock.trim()),
            minStock: Number(editMinStock.trim() || "0"),
            weightGrams: editWeight.trim() ? Number(editWeight.trim()) : null,
            imageId: editImageId.trim() || null,
            isActive: editActive,
          },
        );
        setVariants((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setEditingVariantId(null);
        showGlobalSuccess(
          `Variante ${updated.sku} actualizada.`,
          "Variante guardada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSavingVariant(false);
      }
    },
    [
      canWriteCatalog,
      editActive,
      editCurrency,
      editImageId,
      editMinStock,
      editPrice,
      editSku,
      editStock,
      editTitle,
      editWeight,
      editingVariantId,
      effectiveTenantId,
      product,
    ],
  );

  const handleDeleteVariant = useCallback(
    async (variant: ProductVariant) => {
      if (!product || !canWriteCatalog) {
        return;
      }

      setDeletingVariantId(variant.id);
      try {
        await productVariantsService.remove(
          product.id,
          variant.id,
          effectiveTenantId,
        );
        setVariants((prev) => prev.filter((item) => item.id !== variant.id));
        if (editingVariantId === variant.id) {
          setEditingVariantId(null);
        }
        showGlobalSuccess(
          `Variante ${variant.sku} eliminada.`,
          "Variante eliminada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDeletingVariantId(null);
      }
    },
    [canWriteCatalog, editingVariantId, effectiveTenantId, product],
  );

  return {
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
    // Product edit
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
    // Single variant
    singleOpen,
    toggleSingleOpen: () => setSingleOpen((open) => !open),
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
    // Bulk matrix
    bulkRows,
    generateBulkMatrix,
    updateBulkRow,
    removeBulkRow,
    clearBulkRows: () => setBulkRows([]),
    creatingBulk,
    handleBulkCreateVariants,
    // Edit variant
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
  };
}
