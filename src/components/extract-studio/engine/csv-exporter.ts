import type { StatementData } from "../types";
import { buildExportTable } from "./export-utils";

function escapeCsv(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatCell(value: string | number | Date | null): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  if (typeof value === "number") {
    // Keep number formatting clean (no scientific notation, up to 6 decimals)
    return Number.isInteger(value) ? String(value) : value.toFixed(6).replace(/\.?0+$/, "");
  }
  return escapeCsv(String(value));
}

export function exportToCsv(statement: StatementData): Blob {
  const table = buildExportTable(statement.rows, statement.detectedColumns);

  const lines: string[] = [];
  lines.push(table.headers.map(escapeCsv).join(","));

  for (const row of table.data) {
    lines.push(row.map(formatCell).join(","));
  }

  // Add validation footer
  lines.push("");
  lines.push("# Validation Summary");
  lines.push(`# Status,${statement.validation.valid ? "PASSED" : "ISSUES"}`);
  lines.push(`# Total Rows,${statement.rows.length}`);
  if (statement.validation.openingBalance !== undefined) {
    lines.push(`# Opening Balance,${statement.validation.openingBalance}`);
  }
  if (statement.validation.closingBalance !== undefined) {
    lines.push(`# Closing Balance,${statement.validation.closingBalance}`);
  }
  lines.push(`# Row Errors,${statement.validation.rowErrors.length}`);
  if (statement.warnings.length > 0) {
    for (const w of statement.warnings) {
      lines.push(`# Warning,${escapeCsv(w)}`);
    }
  }

  // BOM for Excel/Sheets UTF-8 compatibility
  const content = "\uFEFF" + lines.join("\r\n");

  return new Blob([content], { type: "text/csv;charset=utf-8" });
}