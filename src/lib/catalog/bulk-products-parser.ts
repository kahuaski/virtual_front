import type {
  BulkProductItemInput,
  CreateProductImageInput,
  ProductKind,
} from "@/types/api";

export interface ParsedBulkImportResult {
  items: BulkProductItemInput[];
  warnings: string[];
}

export const BULK_CSV_TEMPLATE = [
  "externalId,name,description,kind,categoryName,price,currency,stock,minStock,weightGrams,imageUrl,isActive,isFeatured",
  'SKU-CAM-001,"Camiseta Algodón Premium","Camiseta suave 100% algodón peinado",STOCK,"Ropa",24.90,USD,30,5,220,"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",true,true',
  'SKU-GOR-002,"Gorra Urbana Clásica","Gorra ajustable con visera curva",STOCK,"Accesorios",15.50,USD,18,3,110,"https://images.unsplash.com/photo-1588850561407-ed78c282e89b",true,false',
].join("\n");

export const BULK_JSON_SAMPLE = JSON.stringify(
  [
    {
      externalId: "SKU-CAM-001",
      name: "Camiseta Algodón Premium",
      description: "Camiseta suave 100% algodón peinado",
      kind: "STOCK",
      categoryName: "Ropa",
      weightGrams: 220,
      specifications: { material: "Algodón 100%", origen: "Ecuador" },
      inventory: {
        unitPriceAmount: "24.90",
        currency: "USD",
        stock: 30,
        minStock: 5,
      },
      images: [
        {
          url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
          altText: "Camiseta frontal",
        },
      ],
      variants: [
        {
          sku: "CAM-NEG-M",
          options: { Color: "Negro", Talla: "M" },
          unitPriceAmount: "24.90",
          currency: "USD",
          stock: 15,
          minStock: 3,
        },
        {
          sku: "CAM-BLA-L",
          options: { Color: "Blanco", Talla: "L" },
          unitPriceAmount: "24.90",
          currency: "USD",
          stock: 15,
          minStock: 3,
        },
      ],
    },
  ],
  null,
  2,
);

function parseBooleanCell(raw: string | undefined, fallback: boolean): boolean {
  if (!raw || !raw.trim()) {
    return fallback;
  }
  const lowered = raw.trim().toLowerCase();
  if (["true", "1", "si", "sí", "yes", "activo"].includes(lowered)) {
    return true;
  }
  if (["false", "0", "no", "inactivo"].includes(lowered)) {
    return false;
  }
  return fallback;
}

function normalizeMoney(raw: string | undefined): string | null {
  if (!raw) {
    return null;
  }
  const cleaned = raw.trim().replace(/[$\s]/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return null;
    }
    return parsed.toFixed(2);
  }
  return cleaned;
}

function detectDelimiter(headerLine: string): "," | ";" {
  const commaCount = (headerLine.match(/,/g) ?? []).length;
  const semicolonCount = (headerLine.match(/;/g) ?? []).length;
  return semicolonCount > commaCount ? ";" : ",";
}

export function parseCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const firstNewline = text.indexOf("\n");
  const headerLine = firstNewline >= 0 ? text.slice(0, firstNewline) : text;
  const delimiter = detectDelimiter(headerLine);

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        currentCell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === delimiter) {
      currentRow.push(currentCell);
      currentCell = "";
      continue;
    }

    if (char === "\n") {
      currentRow.push(currentCell);
      if (currentRow.some((cell) => cell.trim().length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
      continue;
    }

    currentCell += char;
  }

  currentRow.push(currentCell);
  if (currentRow.some((cell) => cell.trim().length > 0)) {
    rows.push(currentRow);
  }

  return rows;
}

function normalizeHeaderKey(header: string): string {
  return header
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const HEADER_ALIASES: Record<string, string> = {
  externalid: "externalId",
  codigo: "externalId",
  sku: "externalId",
  idexterno: "externalId",
  name: "name",
  nombre: "name",
  titulo: "name",
  title: "name",
  description: "description",
  descripcion: "description",
  kind: "kind",
  tipo: "kind",
  modelo: "kind",
  categoryid: "categoryId",
  categoryslug: "categorySlug",
  categoryname: "categoryName",
  categoria: "categoryName",
  category: "categoryName",
  price: "price",
  precio: "price",
  unitpriceamount: "price",
  currency: "currency",
  moneda: "currency",
  divisa: "currency",
  stock: "stock",
  cantidad: "stock",
  minstock: "minStock",
  stockminimo: "minStock",
  weightgrams: "weightGrams",
  peso: "weightGrams",
  pesogramos: "weightGrams",
  imageurl: "imageUrl",
  imagen: "imageUrl",
  imagenes: "imageUrl",
  images: "imageUrl",
  isactive: "isActive",
  activo: "isActive",
  isfeatured: "isFeatured",
  destacado: "isFeatured",
};

export function parseBulkProductsCsv(rawCsv: string): ParsedBulkImportResult {
  const matrix = parseCsvMatrix(rawCsv);
  if (matrix.length < 2) {
    return {
      items: [],
      warnings: [
        "El archivo CSV debe contener una fila de encabezados y al menos una fila de producto.",
      ],
    };
  }

  const headers = matrix[0].map((col) => {
    const key = normalizeHeaderKey(col);
    return HEADER_ALIASES[key] ?? col.trim();
  });

  const items: BulkProductItemInput[] = [];
  const warnings: string[] = [];

  for (let rowIndex = 1; rowIndex < matrix.length; rowIndex += 1) {
    const row = matrix[rowIndex];
    const record: Record<string, string> = {};
    headers.forEach((header, colIndex) => {
      if (header) {
        record[header] = (row[colIndex] ?? "").trim();
      }
    });

    const rowLabel = `Fila ${rowIndex + 1}`;
    const name = record.name ?? "";
    const description = record.description || name;

    if (!name) {
      warnings.push(`${rowLabel}: omitida porque falta el nombre (name).`);
      continue;
    }

    const rawKind = (record.kind ?? "STOCK").toUpperCase();
    const kind: ProductKind = rawKind === "UNIQUE" ? "UNIQUE" : "STOCK";
    const price = normalizeMoney(record.price);
    const currency = (record.currency || "USD").toUpperCase().slice(0, 3);
    const stock = Number.parseInt(record.stock || "0", 10);
    const minStock = Number.parseInt(record.minStock || "0", 10);
    const weightParsed = record.weightGrams
      ? Number.parseInt(record.weightGrams, 10)
      : null;

    if (kind === "STOCK" && !price) {
      warnings.push(
        `${rowLabel} ("${name}"): precio inválido o vacío ("${record.price ?? ""}").`,
      );
      continue;
    }

    const images: CreateProductImageInput[] = [];
    if (record.imageUrl) {
      const urls = record.imageUrl
        .split("|")
        .map((u) => u.trim())
        .filter(Boolean);
      for (const url of urls.slice(0, 10)) {
        try {
          const parsed = new URL(url);
          if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            images.push({ url: parsed.toString(), altText: name });
          }
        } catch {
          warnings.push(
            `${rowLabel} ("${name}"): URL de imagen ignorada (${url}).`,
          );
        }
      }
    }

    const item: BulkProductItemInput = {
      ...(record.externalId ? { externalId: record.externalId } : {}),
      name: name.slice(0, 120),
      description: description.slice(0, 2000),
      kind,
      ...(record.categoryId ? { categoryId: record.categoryId } : {}),
      ...(record.categorySlug ? { categorySlug: record.categorySlug } : {}),
      ...(record.categoryName ? { categoryName: record.categoryName } : {}),
      ...(weightParsed && weightParsed > 0
        ? { weightGrams: weightParsed }
        : {}),
      isActive: parseBooleanCell(record.isActive, true),
      isFeatured: parseBooleanCell(record.isFeatured, false),
      ...(kind === "STOCK" && price
        ? {
            inventory: {
              unitPriceAmount: price,
              currency: /^[A-Z]{3}$/.test(currency) ? currency : "USD",
              stock: Number.isInteger(stock) && stock >= 0 ? stock : 0,
              minStock:
                Number.isInteger(minStock) && minStock >= 0 ? minStock : 0,
            },
          }
        : {}),
      ...(images.length > 0 ? { images } : {}),
    };

    items.push(item);
  }

  return { items, warnings };
}

export function parseBulkProductsJson(rawJson: string): ParsedBulkImportResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return {
      items: [],
      warnings: ["Pega un arreglo JSON de productos o sube un archivo .json."],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      items: [],
      warnings: ["El contenido JSON no es válido. Verifica llaves y comillas."],
    };
  }

  const rawItems = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === "object" &&
        Array.isArray((parsed as { items?: unknown }).items)
      ? (parsed as { items: unknown[] }).items
      : null;

  if (!rawItems) {
    return {
      items: [],
      warnings: [
        'El JSON debe ser un arreglo de productos `[ ... ]` o un objeto `{ "items": [ ... ] }`.',
      ],
    };
  }

  const items: BulkProductItemInput[] = [];
  const warnings: string[] = [];

  rawItems.forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      warnings.push(`Elemento #${index + 1}: debe ser un objeto JSON.`);
      return;
    }
    const obj = entry as Record<string, unknown>;
    if (typeof obj.name !== "string" || !obj.name.trim()) {
      warnings.push(`Elemento #${index + 1}: falta la propiedad "name".`);
      return;
    }
    if (typeof obj.description !== "string" || !obj.description.trim()) {
      warnings.push(
        `Elemento #${index + 1} ("${obj.name}"): falta la propiedad "description".`,
      );
      return;
    }
    items.push(obj as unknown as BulkProductItemInput);
  });

  return { items, warnings };
}
