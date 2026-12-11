import type { StatementData, ExtractedRow } from "../types";

function rowToJson(
  row: ExtractedRow,
  statement: StatementData,
  rowNum: number
): Record<string, unknown> {
  const obj: Record<string, unknown> = { _rowNum: rowNum };

  for (const col of statement.detectedColumns) {
    const cell = row.cells[col.key];
    if (!cell || cell.type === "empty") {
      obj[col.key] = null;
      continue;
    }
    if (cell.type === "date" && cell.parsed instanceof Date) {
      const d = cell.parsed;
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      obj[col.key] = `${y}-${m}-${dd}`;
    } else if (cell.type === "amount" && typeof cell.parsed === "number") {
      obj[col.key] = cell.parsed;
    } else {
      obj[col.key] = cell.raw || null;
    }
  }

  obj._page = row.page;
  obj._confidence = Math.round(row.confidence * 100) / 100;
  obj._warnings = row.warnings;

  const src = row.cells["_source"];
  if (src) {
    obj._source = String(src.parsed ?? src.raw);
  }

  return obj;
}

export function exportToJson(statement: StatementData): Blob {
  const payload = {
    schemaVersion: "1.0",
    generator: "Docuory Extract Studio",
    exportedAt: new Date().toISOString(),

    file: {
      name: statement.fileName,
      pages: statement.pageCount,
      isScanned: statement.isScanned,
    },

    bank: statement.bankSignature
      ? {
          id: statement.bankSignature.id,
          name: statement.bankSignature.name,
          country: statement.bankSignature.country,
        }
      : null,

    metadata: {
      currency: statement.metadata.currency ?? null,
      openingBalance: statement.metadata.openingBalance ?? null,
      closingBalance: statement.metadata.closingBalance ?? null,
    },

    columns: statement.detectedColumns.map((c) => ({
      key: c.key,
      label: c.label,
      type: statement.columnTypes[c.key] ?? "text",
      confidence: Math.round(c.confidence * 100) / 100,
    })),

    transactions: statement.rows.map((r, i) => rowToJson(r, statement, i + 1)),

    validation: {
      valid: statement.validation.valid,
      rowErrors: statement.validation.rowErrors,
    },

    warnings: statement.warnings,
  };

  const json = JSON.stringify(payload, null, 2);
  return new Blob([json], { type: "application/json;charset=utf-8" });
}