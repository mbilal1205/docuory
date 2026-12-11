import type { ExtractedRow, CellValue, ColumnType } from "../types";
import { parseDate } from "./date-parser";
import { parseNumber } from "./number-parser";

export function inferColumnTypes(
  rows: ExtractedRow[],
  columnKeys: string[]
): Record<string, ColumnType> {
  const types: Record<string, ColumnType> = {};

  for (const key of columnKeys) {
    const values = rows
      .map((r) => r.cells[key]?.raw ?? "")
      .filter((v) => v.trim());
    if (values.length === 0) {
      types[key] = "text";
      continue;
    }

    let dateHits = 0;
    let amountHits = 0;

    for (const v of values) {
      if (parseDate(v) !== null) dateHits++;
      else if (parseNumber(v) !== null) amountHits++;
    }

    const total = values.length;
    if (dateHits / total > 0.6) types[key] = "date";
    else if (amountHits / total > 0.6) types[key] = "amount";
    else types[key] = "text";
  }

  return types;
}

export function parseCell(raw: string, type: ColumnType): CellValue {
  if (!raw.trim()) {
    return { raw, parsed: null, type: "empty", confidence: 1 };
  }
  if (type === "date") {
    const d = parseDate(raw);
    return {
      raw,
      parsed: d,
      type: "date",
      confidence: d ? 1 : 0.2,
    };
  }
  if (type === "amount") {
    const n = parseNumber(raw);
    return {
      raw,
      parsed: n,
      type: "amount",
      confidence: n !== null ? 1 : 0.2,
    };
  }
  return { raw, parsed: raw, type: "text", confidence: 0.9 };
}