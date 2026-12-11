import type { ExtractedRow, ValidationResult } from "../types";

export type ColumnMap = {
  dateKey?: string;
  descKey?: string;
  debitKey?: string;
  creditKey?: string;
  amountKey?: string;
  balanceKey?: string;
};

export function checkBalance(
  rows: ExtractedRow[],
  columnMap: ColumnMap
): ValidationResult {
  const { debitKey, creditKey, amountKey, balanceKey } = columnMap;
  const rowErrors: { rowId: string; reason: string }[] = [];

  if (!balanceKey) {
    return { valid: true, rowErrors };
  }

  const balances = rows.map((r) => {
    const cell = r.cells[balanceKey];
    return cell && cell.type === "amount" ? (cell.parsed as number) : null;
  });

  let prevBalance: number | null = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const balance = balances[i];

    if (balance === null) continue;

    if (prevBalance !== null) {
      let delta = 0;
      if (debitKey && row.cells[debitKey]?.type === "amount") {
        delta -= Math.abs(row.cells[debitKey].parsed as number);
      }
      if (creditKey && row.cells[creditKey]?.type === "amount") {
        delta += Math.abs(row.cells[creditKey].parsed as number);
      }
      if (amountKey && row.cells[amountKey]?.type === "amount") {
        delta += row.cells[amountKey].parsed as number;
      }

      const expected = prevBalance + delta;
      const diff = Math.abs(expected - balance);
      if (diff > 0.02) {
        rowErrors.push({
          rowId: row.id,
          reason: `Balance mismatch (expected ${expected.toFixed(2)}, got ${balance.toFixed(2)})`,
        });
      }
    }
    prevBalance = balance;
  }

  const openingBalance = balances.find((b) => b !== null) ?? undefined;
  const closingBalance = [...balances].reverse().find((b) => b !== null) ?? undefined;

  return {
    valid: rowErrors.length === 0,
    openingBalance,
    closingBalance,
    rowErrors,
  };
}