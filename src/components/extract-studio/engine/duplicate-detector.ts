import type { ExtractedRow, DuplicateMatch } from "../types";
import type { ColumnMap } from "./balance-checker";

export function findDuplicates(
  rowsByFile: Array<{ fileName: string; rows: ExtractedRow[] }>,
  columnMap: ColumnMap
): DuplicateMatch[] {
  const all: Array<{ row: ExtractedRow; file: string; key: string }> = [];

  for (const { fileName, rows } of rowsByFile) {
    for (const row of rows) {
      const date =
        columnMap.dateKey && row.cells[columnMap.dateKey]?.type === "date"
          ? (row.cells[columnMap.dateKey].parsed as Date)?.toISOString().slice(0, 10) ?? ""
          : "";

      const debit =
        columnMap.debitKey && row.cells[columnMap.debitKey]?.type === "amount"
          ? Math.abs(row.cells[columnMap.debitKey].parsed as number)
          : 0;
      const credit =
        columnMap.creditKey && row.cells[columnMap.creditKey]?.type === "amount"
          ? Math.abs(row.cells[columnMap.creditKey].parsed as number)
          : 0;
      const amount =
        columnMap.amountKey && row.cells[columnMap.amountKey]?.type === "amount"
          ? (row.cells[columnMap.amountKey].parsed as number)
          : 0;

      const netAmount = debit || credit || amount;
      const desc =
        columnMap.descKey
          ? (row.cells[columnMap.descKey]?.raw ?? "").toLowerCase().trim().slice(0, 40)
          : "";

      const key = `${date}|${netAmount.toFixed(2)}|${desc}`;
      all.push({ row, file: fileName, key });
    }
  }

  const map = new Map<string, Array<{ row: ExtractedRow; file: string; key: string }>>();
  for (const entry of all) {
    if (!map.has(entry.key)) map.set(entry.key, []);
    map.get(entry.key)!.push(entry);
  }

  const dups: DuplicateMatch[] = [];
  for (const entries of map.values()) {
    if (entries.length < 2) continue;
    for (let i = 0; i < entries.length - 1; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        dups.push({
          rowIdA: entries[i].row.id,
          rowIdB: entries[j].row.id,
          fileA: entries[i].file,
          fileB: entries[j].file,
          similarity: 1,
        });
      }
    }
  }

  return dups;
}