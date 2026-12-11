import type { StatementData, ExtractedRow } from "../types";
import { checkBalance, type ColumnMap } from "./balance-checker";

export function mergeStatements(statements: StatementData[]): {
  rows: ExtractedRow[];
  validation: ReturnType<typeof checkBalance>;
  columnMap: ColumnMap;
} {
  if (statements.length === 0) {
    return { rows: [], validation: { valid: true, rowErrors: [] }, columnMap: {} };
  }

  const base = statements[0].detectedColumns;
  const columnMap: ColumnMap = {
    dateKey: base.find((c) => c.key === "date")?.key,
    descKey: base.find((c) => c.key === "description")?.key,
    debitKey: base.find((c) => c.key === "debit")?.key,
    creditKey: base.find((c) => c.key === "credit")?.key,
    amountKey: base.find((c) => c.key === "amount")?.key,
    balanceKey: base.find((c) => c.key === "balance")?.key,
  };

  const all: ExtractedRow[] = [];
  for (const s of statements) {
    for (const row of s.rows) {
      all.push({
        ...row,
        id: `${s.fileName}::${row.id}`,
        cells: {
          ...row.cells,
          _source: {
            raw: s.fileName,
            parsed: s.fileName,
            type: "text",
            confidence: 1,
          },
        },
      });
    }
  }

  if (columnMap.dateKey) {
    all.sort((a, b) => {
      const aDate = a.cells[columnMap.dateKey!]?.parsed as Date | null;
      const bDate = b.cells[columnMap.dateKey!]?.parsed as Date | null;
      if (!aDate || !bDate) return 0;
      return aDate.getTime() - bDate.getTime();
    });
  }

  return { rows: all, validation: checkBalance(all, columnMap), columnMap };
}