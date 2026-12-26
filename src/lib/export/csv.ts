export type CsvCellValue = string | number | boolean | null | undefined;

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: CsvCellValue): string {
  if (value === null || value === undefined) {
    return "";
  }

  let text = String(value);
  if (FORMULA_PREFIX.test(text)) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export function buildCsvContent(
  headers: readonly string[],
  rows: ReadonlyArray<readonly CsvCellValue[]>,
): string {
  const headerLine = headers.map((header) => escapeCsvCell(header)).join(",");
  const dataLines = rows.map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(","),
  );
  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}`;
}

export function downloadCsv(
  filename: string,
  headers: readonly string[],
  rows: ReadonlyArray<readonly CsvCellValue[]>,
): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const safeName = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeName;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
