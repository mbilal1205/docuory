import type {
  StatementData,
  DetectedColumn,
} from "../types";
import { extractPdfText } from "./pdf-text-extractor";
import { detectHeader } from "./header-detector";
import { matchSignature } from "./signature-matcher";
import { detectColumns } from "./column-detector";
import { clusterRows } from "./row-clusterer";
import { inferColumnTypes, parseCell } from "./type-inference";
import { scoreRows } from "./confidence-scorer";
import { checkBalance } from "./balance-checker";
import { detectCurrency } from "./currency-detector";
import type { ColumnMap } from "./balance-checker";

export type ProgressFn = (pct: number, msg: string) => void;

export async function extractStatement(
  file: File,
  templateColumns: DetectedColumn[] | null = null,
  onProgress?: ProgressFn
): Promise<StatementData> {
  onProgress?.(5, "Reading PDF…");
  const extracted = await extractPdfText(file);

  if (!extracted.hasAnyText) {
    throw new Error(
      "This PDF appears to be scanned (no extractable text). Scanned statements need OCR — please provide a text-based PDF."
    );
  }

  onProgress?.(15, "Detecting bank…");
  const allText = extracted.pages
    .flatMap((p) => p.items.map((i) => i.str))
    .join(" ");
  const signature = matchSignature(allText);

  onProgress?.(25, "Detecting header…");
  const firstPage = extracted.pages[0];
  const header = detectHeader(firstPage);

  onProgress?.(35, "Detecting columns…");
  let columns: DetectedColumn[];

  if (templateColumns && templateColumns.length > 0) {
    columns = templateColumns;
  } else if (header) {
    columns = detectColumns(firstPage.items, firstPage.width, header.y);
  } else {
    columns = detectColumns(firstPage.items, firstPage.width, null);
  }

  if (columns.length === 0) {
    throw new Error(
      "Could not detect table structure in this PDF. Please provide a bank statement with visible columns (Date, Description, Amount, Balance)."
    );
  }

  onProgress?.(45, "Extracting rows…");
  const allRows = [];
  for (let i = 0; i < extracted.pages.length; i++) {
    const page = extracted.pages[i];
    const pageHeader = i === 0 ? header : detectHeader(page);
    const rows = clusterRows(
      page.items,
      columns,
      pageHeader?.y ?? null,
      page.pageNum
    );
    allRows.push(...rows);
    onProgress?.(
      45 + ((i + 1) / extracted.pages.length) * 20,
      `Page ${i + 1} of ${extracted.pages.length}`
    );
  }

  if (allRows.length === 0) {
    throw new Error(
      "No transaction rows found. The PDF may not be a bank statement, or the layout is unsupported."
    );
  }

  onProgress?.(70, "Parsing data…");
  const columnKeys = columns.map((c) => c.key);
  const columnTypes = inferColumnTypes(allRows, columnKeys);
  for (const row of allRows) {
    for (const column of columns) {
      const cell = row.cells[column.key];
      if (cell) {
        row.cells[column.key] = parseCell(cell.raw, columnTypes[column.key] ?? "text");
      }
    }
  }

  onProgress?.(85, "Validating…");
  const scored = scoreRows(allRows);

  const columnMap: ColumnMap = {
    dateKey: columns.find((c) => c.key === "date")?.key,
    descKey: columns.find((c) => c.key === "description")?.key,
    debitKey: columns.find((c) => c.key === "debit")?.key,
    creditKey: columns.find((c) => c.key === "credit")?.key,
    amountKey: columns.find((c) => c.key === "amount")?.key,
    balanceKey: columns.find((c) => c.key === "balance")?.key,
  };

  const validation = checkBalance(scored, columnMap);

  const currency = signature?.currency ?? detectCurrency(allText) ?? undefined;
  const warnings: string[] = [];
  if (!signature) {
    warnings.push("Unknown bank layout — using auto-detection (please verify results)");
  }
  if (validation.rowErrors.length > 0) {
    warnings.push(`${validation.rowErrors.length} balance mismatch(es) found — review flagged rows`);
  }

  onProgress?.(100, "Complete");

  return {
    fileName: file.name,
    pageCount: extracted.pageCount,
    bankSignature: signature,
    detectedColumns: columns,
    headerRow: header
      ? {
          y: header.y,
          items: firstPage.items.filter((it) => Math.abs(it.y - header.y) < 5),
        }
      : null,
    rows: scored,
    metadata: {
      currency,
      openingBalance: validation.openingBalance,
      closingBalance: validation.closingBalance,
    },
    validation,
    columnTypes,
    isScanned: false,
    warnings,
  };
}