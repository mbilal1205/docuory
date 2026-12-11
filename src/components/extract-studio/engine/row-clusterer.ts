import type { TextItem, ExtractedRow, DetectedColumn, CellValue } from "../types";

const Y_TOLERANCE = 4;

export function clusterRows(
  items: TextItem[],
  columns: DetectedColumn[],
  headerY: number | null,
  pageNum: number
): ExtractedRow[] {
  const dataItems =
    headerY !== null ? items.filter((i) => i.y > headerY + 5) : items;
  if (dataItems.length === 0) return [];

  const sorted = [...dataItems].sort((a, b) => a.y - b.y);
  const groups: Array<{ yTop: number; yBottom: number; items: TextItem[] }> = [];

  for (const item of sorted) {
    const last = groups[groups.length - 1];
    if (last && Math.abs(item.y - last.yTop) < Y_TOLERANCE) {
      last.items.push(item);
      last.yBottom = Math.max(last.yBottom, item.y + item.height);
    } else {
      groups.push({
        yTop: item.y,
        yBottom: item.y + item.height,
        items: [item],
      });
    }
  }

  const rows: ExtractedRow[] = [];

  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const cells: Record<string, CellValue> = {};

    for (const column of columns) {
      const columnItems = group.items.filter(
        (item) => item.x >= column.xStart && item.x < column.xEnd
      );
      if (columnItems.length === 0) {
        cells[column.key] = { raw: "", parsed: null, type: "empty", confidence: 1 };
      } else {
        const raw = columnItems.map((c) => c.str).join(" ").trim();
        cells[column.key] = {
          raw,
          parsed: raw,
          type: "text",
          confidence: 0.8,
        };
      }
    }

    const hasAnyValue = Object.values(cells).some((c) => c.raw !== "");
    if (!hasAnyValue) continue;

    rows.push({
      id: `p${pageNum}_r${i}`,
      page: pageNum,
      yTop: group.yTop,
      yBottom: group.yBottom,
      cells,
      confidence: 0.8,
      warnings: [],
    });
  }

  return rows;
}