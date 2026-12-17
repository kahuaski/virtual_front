import { z } from "zod";
import type {
  CreateProductInput,
  ProductSpecifications,
  ProductVariantOptionDefinition,
} from "@/types/api";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 10;

const DECIMAL_PRICE_REGEX = /^\d+(\.\d{1,2})?$/;
const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/;
const NON_NEGATIVE_INT_REGEX = /^\d+$/;
const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

export function validateImageFile(file: File): string | null {
  const isAllowedType = (
    ALLOWED_IMAGE_MIME_TYPES as readonly string[]
  ).includes(file.type);

  if (!isAllowedType) {
    return `"${file.name}": formato no permitido. Usa JPEG, PNG o WebP.`;
  }

  if (file.size <= 0) {
    return `"${file.name}": el archivo está vacío.`;
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}": supera el límite máximo de 5 MiB.`;
  }

  return null;
}

export const productImageItemSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "La URL de la imagen es obligatoria")
    .max(2048, "La URL no puede superar 2048 caracteres")
    .refine(
      (value) => {
        try {
          const parsed = new URL(value);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Introduce una URL válida (http o https)" },
    ),
  altText: z
    .string()
    .max(200, "El texto alternativo no puede superar 200 caracteres")
    .optional(),
});

export const createProductSchema = z
  .object({
    tenantId: z.string().trim().optional(),
    categoryId: z.string().trim().optional(),
    name: z
      .string()
      .trim()
      .min(1, "El nombre del producto es obligatorio")
      .max(120, "El nombre no puede superar 120 caracteres"),
    description: z
      .string()
      .trim()
      .min(1, "La descripción es obligatoria")
      .max(2000, "La descripción no puede superar 2000 caracteres"),
    kind: z.enum(["STOCK", "UNIQUE"]),
    weightGrams: z.string().trim().optional(),
    isActive: z.boolean(),
    isFeatured: z.boolean().optional(),
    featuredPosition: z.string().trim().optional(),
    includeInventory: z.boolean(),
    unitPriceAmount: z.string().trim(),
    currency: z.string().trim(),
    stock: z.string().trim(),
    images: z
      .array(productImageItemSchema)
      .max(
        MAX_PRODUCT_IMAGES,
        `Puedes agregar hasta ${MAX_PRODUCT_IMAGES} imágenes`,
      ),
  })
  .superRefine((data, ctx) => {
    if (data.weightGrams && !POSITIVE_INT_REGEX.test(data.weightGrams)) {
      ctx.addIssue({
        code: "custom",
        path: ["weightGrams"],
        message: "El peso debe ser un número entero positivo en gramos",
      });
    }

    if (
      data.featuredPosition &&
      !NON_NEGATIVE_INT_REGEX.test(data.featuredPosition)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["featuredPosition"],
        message: "La posición destacada debe ser un entero mayor o igual a 0",
      });
    }

    if (!data.includeInventory) {
      return;
    }

    if (!DECIMAL_PRICE_REGEX.test(data.unitPriceAmount)) {
      ctx.addIssue({
        code: "custom",
        path: ["unitPriceAmount"],
        message: "Introduce un precio válido con hasta 2 decimales (ej. 49.90)",
      });
    }

    if (!CURRENCY_CODE_REGEX.test(data.currency.toUpperCase())) {
      ctx.addIssue({
        code: "custom",
        path: ["currency"],
        message: "Usa un código ISO de 3 letras (ej. USD)",
      });
    }

    if (data.stock !== "" && !NON_NEGATIVE_INT_REGEX.test(data.stock)) {
      ctx.addIssue({
        code: "custom",
        path: ["stock"],
        message: "El stock debe ser un número entero mayor o igual a 0",
      });
    }
  });

export type CreateProductFormValues = z.infer<typeof createProductSchema>;

export const createProductDefaultValues: CreateProductFormValues = {
  tenantId: "",
  categoryId: "",
  name: "",
  description: "",
  kind: "STOCK",
  weightGrams: "",
  isActive: true,
  isFeatured: false,
  featuredPosition: "0",
  includeInventory: true,
  unitPriceAmount: "",
  currency: "USD",
  stock: "0",
  images: [],
};

export function toCreateProductInput(
  values: CreateProductFormValues,
  options: {
    isSuperAdmin: boolean;
    specifications?: ProductSpecifications | null;
    variantOptions?: ProductVariantOptionDefinition[] | null;
  },
): CreateProductInput {
  const payload: CreateProductInput = {
    name: values.name.trim(),
    description: values.description.trim(),
    kind: values.kind,
    isActive: values.isActive,
    images: values.images.map((image) => ({
      url: image.url.trim(),
      altText: image.altText?.trim() ? image.altText.trim() : null,
    })),
  };

  if (options.isSuperAdmin && values.tenantId?.trim()) {
    payload.tenantId = values.tenantId.trim();
  }

  if (values.categoryId?.trim()) {
    payload.categoryId = values.categoryId.trim();
  }

  if (values.weightGrams?.trim()) {
    payload.weightGrams = Number(values.weightGrams.trim());
  }

  if (values.isFeatured) {
    payload.isFeatured = true;
    const pos = Number(values.featuredPosition?.trim() || "0");
    if (Number.isInteger(pos) && pos >= 0) {
      payload.featuredPosition = pos;
    }
  }

  if (
    options.specifications &&
    Object.keys(options.specifications).length > 0
  ) {
    payload.specifications = options.specifications;
  }

  if (options.variantOptions && options.variantOptions.length > 0) {
    payload.variantOptions = options.variantOptions;
  }

  if (values.includeInventory) {
    payload.inventory = {
      unitPriceAmount: values.unitPriceAmount.trim(),
      currency: values.currency.trim().toUpperCase(),
      stock: values.stock.trim() === "" ? 0 : Number(values.stock.trim()),
    };
  } else {
    payload.inventory = null;
  }

  return payload;
}
