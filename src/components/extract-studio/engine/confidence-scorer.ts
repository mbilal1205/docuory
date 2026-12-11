import type { ExtractedRow } from "../types";

export function scoreRows(rows: ExtractedRow[]): ExtractedRow[] {
  return rows.map((row) => {
    const cells = Object.values(row.cells);
    const filled = cells.filter((c) => c.type !== "empty");
    if (filled.length === 0) {
      return { ...row, confidence: 0, warnings: [...row.warnings] };
    }

    const sumConf = filled.reduce((s, c) => s + c.confidence, 0);
    const avg = sumConf / filled.length;

    const warnings = [...row.warnings];
    if (filled.some((c) => c.confidence < 0.5)) {
      warnings.push("Low confidence cells");
    }
    if (avg < 0.6) {
      warnings.push("Row may contain errors");
    }

    return { ...row, confidence: avg, warnings };
  });
}