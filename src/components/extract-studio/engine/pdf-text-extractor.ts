import * as pdfjsLib from "pdfjs-dist";
import type { TextItem } from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export type ExtractedPage = {
  pageNum: number;
  width: number;
  height: number;
  items: TextItem[];
  hasText: boolean;
};

export type ExtractedPdf = {
  pages: ExtractedPage[];
  pageCount: number;
  hasAnyText: boolean;
};

export async function extractPdfText(file: File): Promise<ExtractedPdf> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const totalPages = pdf.numPages;
  const pages: ExtractedPage[] = [];
  let hasAnyText = false;

  for (let p = 1; p <= totalPages; p++) {
    const page = await pdf.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const items: TextItem[] = [];

    for (const it of content.items as Array<Record<string, unknown>>) {
      const str = String(it.str ?? "");
      if (!str.trim()) continue;
      const transform = it.transform as number[];
      if (!transform || transform.length < 6) continue;
      const e = transform[4];
      const f = transform[5];
      const h = typeof it.height === "number" ? it.height : 12;
      const w = typeof it.width === "number" ? it.width : 0;
      items.push({
        str,
        x: e,
        y: vp.height - f - h,
        width: w,
        height: h,
        page: p,
      });
    }

    const hasText = items.length >= 3;
    if (hasText) hasAnyText = true;

    pages.push({
      pageNum: p,
      width: vp.width,
      height: vp.height,
      items,
      hasText,
    });
  }

  await pdf.cleanup();
  return { pages, pageCount: totalPages, hasAnyText };
}