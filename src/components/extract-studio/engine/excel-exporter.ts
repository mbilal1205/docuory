import * as XLSX from "xlsx";
import type { StatementData } from "../types";
import { buildExportTable, getColumnWidth } from "./export-utils";

export function exportToExcel(statement: StatementData): Blob {
  const wb = XLSX.utils.book_new();

  /* ── Sheet 1: Transactions ── */
  const table = buildExportTable(statement.rows, statement.detectedColumns);
  const wsData: Array<Array<string | number | Date | null>> = [
    table.headers,
    ...table.data,
  ];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths
  const widths: Array<{ wch: number }> = [{ wch: 5 }];
  for (const col of statement.detectedColumns) {
    widths.push({
      wch: getColumnWidth(col, statement.columnTypes),
    });
  }
  widths.push({ wch: 7 }); // Page
  widths.push({ wch: 11 }); // Confidence
  widths.push({ wch: 25 }); // Warnings
  if (table.hasSource) widths.push({ wch: 22 }); // Source
  ws["!cols"] = widths;

  // Auto-filter
  const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1");
  ws["!autofilter"] = { ref: XLSX.utils.encode_range(range) };

  XLSX.utils.book_append_sheet(wb, ws, "Transactions");

  /* ── Sheet 2: Validation ── */
  const v = statement.validation;
  const vRows: Array<Array<string | number>> = [
    ["Validation Report"],
    [],
    ["Status", v.valid ? "✓ PASSED" : "⚠ ISSUES FOUND"],
    ["Total Rows", statement.rows.length],
    ["Opening Balance", v.openingBalance ?? "—"],
    ["Closing Balance", v.closingBalance ?? "—"],
    ["Row Errors", v.rowErrors.length],
    [],
    ["Metadata"],
    ["File", statement.fileName],
    ["Pages", statement.pageCount],
    ["Bank", statement.bankSignature?.name ?? "Unknown"],
    ["Country", statement.bankSignature?.country ?? "—"],
    ["Currency", statement.metadata.currency ?? "—"],
    ["Extracted At", new Date().toISOString()],
  ];

  if (statement.warnings.length > 0) {
    vRows.push([], ["Warnings"]);
    for (const w of statement.warnings) vRows.push([w]);
  }

  if (v.rowErrors.length > 0) {
    vRows.push([], ["Row Errors"], ["Row ID", "Reason"]);
    for (const e of v.rowErrors) vRows.push([e.rowId, e.reason]);
  }

  const wsV = XLSX.utils.aoa_to_sheet(vRows);
  wsV["!cols"] = [{ wch: 22 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(wb, wsV, "Validation");

  /* ── Sheet 3: Column info ── */
  const cRows: Array<Array<string>> = [
    ["Detected Columns"],
    [],
    ["Key", "Label", "Type", "Confidence"],
  ];
  for (const col of statement.detectedColumns) {
    cRows.push([
      col.key,
      col.label,
      statement.columnTypes[col.key] ?? "text",
      `${Math.round(col.confidence * 100)}%`,
    ]);
  }
  const wsC = XLSX.utils.aoa_to_sheet(cRows);
  wsC["!cols"] = [{ wch: 20 }, { wch: 30 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsC, "Columns");

  /* ── Write ── */
  const buf = XLSX.write(wb, {
    type: "array",
    bookType: "xlsx",
    cellDates: true,
    compression: true,
  });

  return new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}