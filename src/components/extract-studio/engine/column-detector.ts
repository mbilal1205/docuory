import type { TextItem, DetectedColumn } from "../types";

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || "col"
  );
}

function fromHeaderRow(
  items: TextItem[],
  headerY: number,
  pageWidth: number
): DetectedColumn[] {
  const headerItems = items.filter((i) => Math.abs(i.y - headerY) < 5);
  if (headerItems.length === 0) return [];

  const sorted = [...headerItems].sort((a, b) => a.x - b.x);
  const midpoints: number[] = [0];
  for (let i = 0; i < sorted.length - 1; i++) {
    const currEnd = sorted[i].x + sorted[i].width;
    const nextStart = sorted[i + 1].x;
    midpoints.push((currEnd + nextStart) / 2);
  }
  midpoints.push(pageWidth);

  return sorted.map((item, i) => ({
    key: slugify(item.str),
    label: item.str,
    xStart: midpoints[i],
    xEnd: midpoints[i + 1],
    confidence: 0.9,
  }));
}

function fromDataClustering(items: TextItem[], pageWidth: number): DetectedColumn[] {
  const xs = items.map((i) => i.x).sort((a, b) => a - b);
  if (xs.length === 0) return [];

  const gapThreshold = pageWidth * 0.06;
  const starts: number[] = [xs[0]];
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] - xs[i - 1] > gapThreshold) starts.push(xs[i]);
  }
  if (starts.length > 8) return [];

  const boundaries: number[] = [0];
  for (let i = 1; i < starts.length; i++) {
    boundaries.push(starts[i] - gapThreshold / 2);
  }
  boundaries.push(pageWidth);

  return starts.map((_, i) => ({
    key: `col_${i + 1}`,
    label: `Column ${i + 1}`,
    xStart: boundaries[i],
    xEnd: boundaries[i + 1],
    confidence: 0.4,
  }));
}

export function detectColumns(
  items: TextItem[],
  pageWidth: number,
  headerY: number | null
): DetectedColumn[] {
  if (headerY !== null) return fromHeaderRow(items, headerY, pageWidth);
  return fromDataClustering(items, pageWidth);
}