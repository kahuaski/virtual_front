import { describe, expect, it } from "vitest";
import {
  BULK_CSV_TEMPLATE,
  BULK_JSON_SAMPLE,
  parseBulkProductsCsv,
  parseBulkProductsJson,
} from "@/lib/catalog/bulk-products-parser";

describe("bulk-products-parser", () => {
  it("parsea correctamente la plantilla CSV con comillas e imágenes", () => {
    const result = parseBulkProductsCsv(BULK_CSV_TEMPLATE);
    expect(result.warnings).toEqual([]);
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toMatchObject({
      externalId: "SKU-CAM-001",
      name: "Camiseta Algodón Premium",
      categoryName: "Ropa",
      weightGrams: 220,
      isActive: true,
      isFeatured: true,
      inventory: {
        unitPriceAmount: "24.90",
        currency: "USD",
        stock: 30,
        minStock: 5,
      },
    });
  });

  it("soporta encabezados en español y delimitador punto y coma", () => {
    const csv = [
      "codigo;nombre;descripcion;categoria;precio;stock;activo",
      "A-1;Café Molido;Café de altura;Alimentos;8,50;20;sí",
    ].join("\n");

    const result = parseBulkProductsCsv(csv);
    expect(result.warnings).toEqual([]);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      externalId: "A-1",
      name: "Café Molido",
      categoryName: "Alimentos",
      isActive: true,
      inventory: {
        unitPriceAmount: "8.50",
        currency: "USD",
        stock: 20,
      },
    });
  });

  it("parsea el ejemplo JSON con variantes y reporta JSON inválido", () => {
    const ok = parseBulkProductsJson(BULK_JSON_SAMPLE);
    expect(ok.warnings).toEqual([]);
    expect(ok.items).toHaveLength(1);
    expect(ok.items[0].variants).toHaveLength(2);

    const bad = parseBulkProductsJson("{ invalid json");
    expect(bad.items).toEqual([]);
    expect(bad.warnings[0]).toMatch(/JSON no es válido/i);
  });
});
