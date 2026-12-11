import type { ExtractedRow, DetectedColumn, ColumnType } from "../types";

export type ExportTable = {
  headers: string[];
  keys: string[];
  data: Array<Array<string | number | Date | null>>;
  hasSource: boolean;
};

function cellToExportValue(
  cell: ExtractedRow["cells"][string]
): string | number | Date | null {
  if (!cell || cell.type === "empty") return null;
  if (cell.type === "date" && cell.parsed instanceof Date) return cell.parsed;
  if (cell.type === "amount" && typeof cell.parsed === "number") return cell.parsed;
  // Truncate very long text
  const raw = cell.raw || "";
  return raw.length > 500 ? raw.slice(0, 500) + "…" : raw;
}

export function buildExportTable(
  rows: ExtractedRow[],
  columns: DetectedColumn[]
): ExportTable {
  const hasSource = rows.some((r) => !!r.cells["_source"]);

  const headers: string[] = ["#", ...columns.map((c) => c.label)];
  const keys: string[] = ["__rowNum", ...columns.map((c) => c.key)];

  headers.push("Page", "Confidence", "Warnings");
  keys.push("__page", "__confidence", "__warnings");

  if (hasSource) {
    headers.push("Source");
    keys.push("__source");
  }

  const data: Array<Array<string | number | Date | null>> = [];

  rows.forEach((row, idx) => {
    const r: Array<string | number | Date | null> = [idx + 1];

    for (const col of columns) {
      r.push(cellToExportValue(row.cells[col.key]));
    }

    r.push(row.page);
    r.push(Math.round(row.confidence * 100) / 100);
    r.push(row.warnings.length > 0 ? row.warnings.join("; ") : "");

    if (hasSource) {
      const src = row.cells["_source"];
      r.push(src ? String(src.parsed ?? src.raw) : "");
    }

    data.push(r);
  });

  return { headers, keys, data, hasSource };
}

export function getColumnWidth(
  column: DetectedColumn,
  columnTypes: Record<string, ColumnType>
): number {
  const type = columnTypes[column.key];
  if (type === "date") return 12;
  if (type === "amount") return 15;
  if (column.key === "description" || type === "text") return 40;
  return Math.max(12, Math.min(30, column.label.length + 4));
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function buildExportFilename(originalName: string, ext: string): string {
  const base = originalName.replace(/\.[^.]+$/, "");
  const date = new Date().toISOString().slice(0, 10);
  return `${base}-extracted-${date}.${ext}`;
}

export function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}