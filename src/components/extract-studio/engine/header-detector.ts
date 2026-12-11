import type { TextItem } from "../types";

const HEADER_KEYWORDS: Record<string, string[]> = {
  date: ["date", "txn date", "trans date", "value date", "posting date"],
  description: ["description", "particulars", "details", "narration", "transaction details", "transaction description", "remarks"],
  debit: ["debit", "withdrawal", "withdrawals", "dr", "paid out"],
  credit: ["credit", "deposit", "deposits", "cr", "paid in"],
  amount: ["amount", "transaction amount"],
  balance: ["balance", "running balance", "closing balance", "available balance", "bal."],
};

export type HeaderDetection = {
  y: number;
  columns: Array<{ key: string; label: string; centerX: number }>;
  confidence: number;
};

export function detectHeader(page: {
  items: TextItem[];
  width: number;
}): HeaderDetection | null {
  const rows = groupByY(page.items, 4);
  let best: { y: number; matches: number; items: TextItem[] } | null = null;

  for (const row of rows) {
    const text = row.items.map((i) => i.str.toLowerCase()).join(" ");
    let matches = 0;
    const foundKeys = new Set<string>();
    for (const [key, keywords] of Object.entries(HEADER_KEYWORDS)) {
      if (keywords.some((k) => text.includes(k)) && !foundKeys.has(key)) {
        matches++;
        foundKeys.add(key);
      }
    }
    if (matches >= 3 && (!best || matches > best.matches)) {
      best = { y: row.y, matches, items: row.items };
    }
  }

  if (!best) return null;

  const columns: Array<{ key: string; label: string; centerX: number }> = [];
  const usedKeys = new Set<string>();

  for (const item of best.items) {
    const text = item.str.toLowerCase();
    let matchedKey: string | null = null;
    for (const [key, keywords] of Object.entries(HEADER_KEYWORDS)) {
      if (usedKeys.has(key)) continue;
      if (keywords.some((k) => text.includes(k))) {
        matchedKey = key;
        break;
      }
    }
    if (matchedKey) {
      usedKeys.add(matchedKey);
      columns.push({
        key: matchedKey,
        label: item.str,
        centerX: item.x + item.width / 2,
      });
    }
  }

  columns.sort((a, b) => a.centerX - b.centerX);

  return {
    y: best.y,
    columns,
    confidence: Math.min(1, best.matches / 5),
  };
}

export function groupByY(
  items: TextItem[],
  tolerance: number
): Array<{ y: number; items: TextItem[] }> {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  const rows: Array<{ y: number; items: TextItem[] }> = [];
  for (const item of sorted) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(item.y - last.y) < tolerance) {
      last.items.push(item);
    } else {
      rows.push({ y: item.y, items: [item] });
    }
  }
  return rows;
}