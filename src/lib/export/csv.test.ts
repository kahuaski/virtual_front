import { describe, expect, it } from "vitest";
import { buildCsvContent, escapeCsvCell } from "./csv";

describe("export/csv", () => {
  it("escapa comillas, saltos de línea y neutraliza inyección de fórmulas", () => {
    expect(escapeCsvCell('Hola, "mundo"')).toBe('"Hola, ""mundo"""');
    expect(escapeCsvCell("=CMD|'/C calc'!A0")).toBe("'=CMD|'/C calc'!A0");
    expect(escapeCsvCell("+1234")).toBe("'+1234");
    expect(escapeCsvCell(null)).toBe("");
    expect(escapeCsvCell(42)).toBe("42");
  });

  it("construye CSV con BOM UTF-8 y CRLF", () => {
    const csv = buildCsvContent(
      ["Orden", "Cliente", "Total"],
      [
        ["ORD-0001", "José Pérez", "95.50"],
        ["ORD-0002", 'Ana, "VIP"', "120.00"],
      ],
    );

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toBe(
      '\uFEFFOrden,Cliente,Total\r\nORD-0001,José Pérez,95.50\r\nORD-0002,"Ana, ""VIP""",120.00',
    );
  });
});
