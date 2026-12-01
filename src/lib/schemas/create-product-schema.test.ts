import { describe, expect, it } from "vitest";
import {
  createProductDefaultValues,
  createProductSchema,
  MAX_IMAGE_SIZE_BYTES,
  toCreateProductInput,
  validateImageFile,
} from "@/lib/schemas/create-product-schema";

describe("create-product-schema", () => {
  it("valida correctamente un producto con inventario e imágenes", () => {
    const result = createProductSchema.safeParse({
      ...createProductDefaultValues,
      name: "Zapatilla Pro",
      description: "Calzado ligero para ciudad.",
      kind: "STOCK",
      includeInventory: true,
      unitPriceAmount: "89.90",
      currency: "usd",
      stock: "15",
      images: [
        {
          url: "https://cdn.llmatiba.com/products/zapatilla.webp",
          altText: "Vista lateral",
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rechaza precio, moneda y stock inválidos cuando includeInventory está activo", () => {
    const result = createProductSchema.safeParse({
      ...createProductDefaultValues,
      name: "Camisa",
      description: "Algodón",
      includeInventory: true,
      unitPriceAmount: "12.999",
      currency: "US",
      stock: "-3",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join("."));
      expect(paths).toContain("unitPriceAmount");
      expect(paths).toContain("currency");
      expect(paths).toContain("stock");
    }
  });

  it("permite omitir inventario cuando includeInventory es false", () => {
    const parsed = createProductSchema.parse({
      ...createProductDefaultValues,
      name: "Pieza Única",
      description: "Edición limitada",
      kind: "UNIQUE",
      includeInventory: false,
      unitPriceAmount: "",
      currency: "",
      stock: "",
    });

    const payload = toCreateProductInput(parsed, { isSuperAdmin: false });
    expect(payload.inventory).toBeNull();
    expect(payload.tenantId).toBeUndefined();
  });

  it("incluye tenantId solo para SUPER_ADMIN y normaliza currency a mayúsculas", () => {
    const parsed = createProductSchema.parse({
      ...createProductDefaultValues,
      tenantId: "tenant-99",
      name: "Bolso",
      description: "Cuero artesanal",
      includeInventory: true,
      unitPriceAmount: "110.00",
      currency: "usd",
      stock: "4",
      images: [{ url: "https://cdn.llmatiba.com/bolso.jpg", altText: "  " }],
    });

    const localPayload = toCreateProductInput(parsed, { isSuperAdmin: false });
    expect(localPayload.tenantId).toBeUndefined();
    expect(localPayload.inventory).toEqual({
      unitPriceAmount: "110.00",
      currency: "USD",
      stock: 4,
    });
    expect(localPayload.images).toEqual([
      { url: "https://cdn.llmatiba.com/bolso.jpg", altText: null },
    ]);

    const superAdminPayload = toCreateProductInput(parsed, {
      isSuperAdmin: true,
    });
    expect(superAdminPayload.tenantId).toBe("tenant-99");
  });

  it("valida tipo MIME y tamaño máximo de 5 MiB en validateImageFile", () => {
    const valid = new File(["abc"], "foto.webp", { type: "image/webp" });
    expect(validateImageFile(valid)).toBeNull();

    const invalidMime = new File(["abc"], "doc.pdf", {
      type: "application/pdf",
    });
    expect(validateImageFile(invalidMime)).toMatch(/formato no permitido/i);

    const oversized = new File(["x"], "grande.png", { type: "image/png" });
    Object.defineProperty(oversized, "size", {
      value: MAX_IMAGE_SIZE_BYTES + 1,
    });
    expect(validateImageFile(oversized)).toMatch(/5 MiB/i);
  });
});
