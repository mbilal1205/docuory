"use client";

import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";
import { marked } from "marked";
import * as yaml from "js-yaml";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, TextRun } from "docx";
import type { ConvertResult, ProgressFn } from "./types";
import { baseName, parsePages, stripHtml } from "./utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const PAGE_SIZES: Record<string, { w: number; h: number }> = {
  A4: { w: 595.28, h: 841.89 },
  Letter: { w: 612, h: 792 },
  Legal: { w: 612, h: 1008 },
  A3: { w: 841.89, h: 1190.55 },
  A5: { w: 419.53, h: 595.28 },
};

function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const h = (hex || "#000000").replace("#", "");
  const v = /^[0-9a-fA-F]{6}$/.test(h) ? h : "000000";
  return { r: parseInt(v.slice(0, 2), 16) / 255, g: parseInt(v.slice(2, 4), 16) / 255, b: parseInt(v.slice(4, 6), 16) / 255 };
}

/* ═══════════ Canvas helpers ═══════════ */

async function renderPageToCanvas(page: pdfjsLib.PDFPageProxy, scale: number): Promise<HTMLCanvasElement> {
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality = 0.9): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), mime, quality));
}

function applyColorMode(canvas: HTMLCanvasElement, mode: string) {
  if (!mode || mode === "normal") return;
  const ctx = canvas.getContext("2d")!;
  const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const r = d.data[i], g = d.data[i + 1], b = d.data[i + 2];
    if (mode === "grayscale") {
      const v = 0.299 * r + 0.587 * g + 0.114 * b;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    } else if (mode === "sepia") {
      d.data[i] = Math.min(255, 0.393 * r + 0.769 * g + 0.189 * b);
      d.data[i + 1] = Math.min(255, 0.349 * r + 0.686 * g + 0.168 * b);
      d.data[i + 2] = Math.min(255, 0.272 * r + 0.534 * g + 0.131 * b);
    } else if (mode === "invert") {
      d.data[i] = 255 - r; d.data[i + 1] = 255 - g; d.data[i + 2] = 255 - b;
    }
  }
  ctx.putImageData(d, 0, 0);
}

function rotateCanvas(src: HTMLCanvasElement, degrees: number): HTMLCanvasElement {
  const r = ((degrees % 360) + 360) % 360;
  if (r === 0) return src;
  const rad = (r * Math.PI) / 180;
  const newW = Math.abs(src.width * Math.cos(rad)) + Math.abs(src.height * Math.sin(rad));
  const newH = Math.abs(src.width * Math.sin(rad)) + Math.abs(src.height * Math.cos(rad));
  const out = document.createElement("canvas");
  out.width = Math.round(newW);
  out.height = Math.round(newH);
  const ctx = out.getContext("2d")!;
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate(rad);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  src.width = 0; src.height = 0;
  return out;
}

function trimWhitespaceCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = src.getContext("2d")!;
  const d = ctx.getImageData(0, 0, src.width, src.height);
  let minX = src.width, minY = src.height, maxX = 0, maxY = 0;
  const TH = 245;
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = (y * src.width + x) * 4;
      if (d.data[i] < TH || d.data[i + 1] < TH || d.data[i + 2] < TH) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  if (minX >= maxX || minY >= maxY) return src;
  const out = document.createElement("canvas");
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext("2d")!.drawImage(src, -minX, -minY);
  src.width = 0; src.height = 0;
  return out;
}

function applySharpen(src: HTMLCanvasElement) {
  const ctx = src.getContext("2d")!;
  const d = ctx.getImageData(0, 0, src.width, src.height);
  const orig = new Uint8ClampedArray(d.data);
  const W = src.width, H = src.height;
  const K = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++)
          for (let kx = -1; kx <= 1; kx++)
            sum += orig[((y + ky) * W + (x + kx)) * 4 + c] * K[(ky + 1) * 3 + (kx + 1)];
        d.data[(y * W + x) * 4 + c] = Math.max(0, Math.min(255, sum));
      }
    }
  }
  ctx.putImageData(d, 0, 0);
}

/* ═══════════ PDF → Images ═══════════ */

async function pdfToImages(file: File, settings: Record<string, any>, mime: "image/jpeg" | "image/png" | "image/webp", ext: string, onProgress?: ProgressFn): Promise<ConvertResult> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const idx = parsePages(settings.pages, pdf.numPages);
  if (!idx.length) throw new Error("No pages selected");
  const scale = Number(settings.scale) || 2;
  const quality = Number(settings.quality ?? 90) / 100;
  const colorMode = settings.colorMode ?? (settings.grayscale ? "grayscale" : "normal");
  const rotation = Number(settings.rotation) || 0;
  const trim = !!settings.trimWhitespace;
  const sharpen = !!settings.sharpen;
  const prefix = (settings.prefix || "").trim() || baseName(file.name);
  const zip = new JSZip();

  for (let n = 0; n < idx.length; n++) {
    const page = await pdf.getPage(idx[n] + 1);
    let canvas = await renderPageToCanvas(page, scale);
    applyColorMode(canvas, colorMode);
    if (sharpen) applySharpen(canvas);
    if (rotation) canvas = rotateCanvas(canvas, rotation);
    if (trim) canvas = trimWhitespaceCanvas(canvas);
    const blob = await canvasToBlob(canvas, mime, quality);
    zip.file(`${prefix}-page-${String(idx[n] + 1).padStart(3, "0")}.${ext}`, blob);
    canvas.width = 0; canvas.height = 0;
    onProgress?.(((n + 1) / idx.length) * 100, `Page ${idx[n] + 1} (${n + 1}/${idx.length})`);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  return { blob: zipBlob, filename: `${prefix}-${ext}.zip` };
}

export const pdfToJpg = (f: File, s: Record<string, any>, p?: ProgressFn) => pdfToImages(f, s, "image/jpeg", "jpg", p);
export const pdfToPng = (f: File, s: Record<string, any>, p?: ProgressFn) => pdfToImages(f, s, "image/png", "png", p);
export const pdfToWebp = (f: File, s: Record<string, any>, p?: ProgressFn) => pdfToImages(f, s, "image/webp", "webp", p);

export async function pdfToSvg(file: File, s: Record<string, any>, p?: ProgressFn) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const idx = parsePages(s.pages, pdf.numPages);
  if (!idx.length) throw new Error("No pages selected");
  const scale = Number(s.scale) || 2;
  const rotation = Number(s.rotation) || 0;
  const base = baseName(file.name);
  const zip = new JSZip();
  for (let n = 0; n < idx.length; n++) {
    const page = await pdf.getPage(idx[n] + 1);
    let canvas = await renderPageToCanvas(page, scale);
    if (rotation) canvas = rotateCanvas(canvas, rotation);
    const dataUrl = canvas.toDataURL("image/png");
    const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image width="${canvas.width}" height="${canvas.height}" xlink:href="${dataUrl}"/></svg>`;
    zip.file(`${base}-page-${idx[n] + 1}.svg`, svg);
    canvas.width = 0; canvas.height = 0;
    p?.(((n + 1) / idx.length) * 100, `Page ${idx[n] + 1}`);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: `${base}-svg.zip` };
}

/* ═══════════ PDF text extraction ═══════════ */

type TextItem = { text: string; width: number; height: number; pageNumber: number; x?: number; y?: number };

async function extractTextPerPage(file: File, onProgress?: ProgressFn): Promise<TextItem[]> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const out: TextItem[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((it: any) => (it.str ?? "") + (it.hasEOL ? "\n" : " ")).join("").replace(/[ \t]+/g, " ").trim();
    const vp = page.getViewport({ scale: 1 });
    out.push({ text, width: vp.width, height: vp.height, pageNumber: i });
    onProgress?.((i / pdf.numPages) * 100, `Page ${i}/${pdf.numPages}`);
  }
  return out;
}

function lineEndingOf(s: string): string {
  if (s === "crlf") return "\r\n";
  if (s === "cr") return "\r";
  return "\n";
}

export async function pdfToTxt(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const le = lineEndingOf(s.lineEnding ?? "lf");
  const sep = s.separator ?? "dashed";
  const includeNums = s.includePageNumbers !== false;
  const stripBlank = !!s.stripBlankLines;
  const joinHyphen = !!s.joinHyphenation;
  const chunks = pages.map((pg) => {
    let t = pg.text;
    if (joinHyphen) t = t.replace(/-\n/g, "");
    if (stripBlank) t = t.replace(/^\s*$/gm, "").replace(/\n{3,}/g, "\n\n");
    if (sep === "none") return t;
    if (sep === "blank") return t + "\n\n";
    if (sep === "dashed") return `--- Page ${pg.pageNumber} ---${includeNums ? "" : ` (${pg.pageNumber})`}\n\n${t}\n\n`;
    if (sep === "page-num") return includeNums ? `[${pg.pageNumber}]\n${t}\n\n` : `${t}\n\n`;
    return t + "\n\n";
  });
  const all = chunks.join("").split("\n").join(le);
  const enc = s.encoding ?? "utf-8";
  const mime = enc === "utf-16" ? "text/plain;charset=utf-16le" : enc === "iso-8859-1" ? "text/plain;charset=iso-8859-1" : "text/plain;charset=utf-8";
  return { blob: new Blob([all], { type: mime }), filename: `${baseName(file.name)}.txt` };
}

export async function pdfToHtml(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const style = s.style ?? "styled";
  const dark = !!s.darkTheme;
  const font = s.fontFamily ?? "system-ui";
  const css = style === "styled" ? `<style>:root{--fg:${dark ? "#F3F6FC" : "#101828"};--bg:${dark ? "#080F1C" : "#fff"};--muted:${dark ? "#A6B4C8" : "#667085"};--accent:${dark ? "#60A5FA" : "#1D4ED8"};}body{font-family:${font},sans-serif;max-width:820px;margin:2rem auto;padding:0 1rem;background:var(--bg);color:var(--fg);line-height:1.6}h2{color:var(--accent);border-bottom:1px solid ${dark ? "#26364D" : "#E4EAF3"};padding-bottom:.35rem;margin-top:2rem}pre{white-space:pre-wrap;font-family:inherit;font-size:.95rem}</style>` : "";
  const body = pages.map((pg) => `<section data-page="${pg.pageNumber}"><h2>Page ${pg.pageNumber}</h2><pre>${escapeHtml(pg.text)}</pre></section>`).join("\n");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(file.name)}</title>${css}</head><body><h1>${escapeHtml(file.name)}</h1>${body}</body></html>`;
  return { blob: new Blob([html], { type: "text/html;charset=utf-8" }), filename: `${baseName(file.name)}.html` };
}

function escapeHtml(s: string) {
  return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

export async function pdfToMd(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const headers = s.headers !== false;
  const level = Number(s.headerLevel ?? 2);
  const hash = "#".repeat(Math.max(1, Math.min(6, level)));
  const frontmatter = s.frontmatter ? `---\ntitle: ${JSON.stringify(baseName(file.name))}\npages: ${pages.length}\ngenerated: ${new Date().toISOString()}\n---\n\n` : "";
  const hr = s.hr ? "\n---\n\n" : "\n";
  const md = frontmatter + pages.map((pg) => (headers ? `${hash} Page ${pg.pageNumber}\n\n` : "") + pg.text + hr).join("");
  return { blob: new Blob([md], { type: "text/markdown;charset=utf-8" }), filename: `${baseName(file.name)}.md` };
}

export async function pdfToJson(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const includeMeta = s.includeMeta !== false;
  const mode = s.mode ?? "per-page";
  const pretty = s.prettyPrint !== false;
  const meta = includeMeta ? { filename: file.name, pages: pages.length, generated: new Date().toISOString() } : undefined;
  const payload = mode === "merged"
    ? { ...(meta ? { meta } : {}), text: pages.map((pg) => pg.text).join("\n\n") }
    : { ...(meta ? { meta } : {}), pages };
  const json = pretty ? JSON.stringify(payload, null, 2) : JSON.stringify(payload);
  return { blob: new Blob([json], { type: "application/json" }), filename: `${baseName(file.name)}.json` };
}

export async function pdfToCsv(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const delim = s.delimiter ?? ",";
  const quote = s.quote ?? "minimal";
  const includePageCol = s.includePageCol !== false;
  const includeLineCol = s.includeLineCol !== false;
  const headers: string[] = [];
  if (includePageCol) headers.push("page");
  if (includeLineCol) headers.push("line");
  headers.push("text");
  const rows: string[] = [headers.join(delim)];
  for (const pg of pages) {
    const lines = pg.text.split(/\n+/);
    lines.forEach((line, i) => {
      const cells = [];
      if (includePageCol) cells.push(String(pg.pageNumber));
      if (includeLineCol) cells.push(String(i + 1));
      cells.push(line);
      rows.push(cells.map((c) => {
        if (quote === "none") return c;
        const hasSpecial = c.includes(delim) || c.includes('"') || c.includes("\n");
        if (quote === "all" || hasSpecial) return `"${c.replace(/"/g, '""')}"`;
        return c;
      }).join(delim));
    });
  }
  const csv = rows.join("\n");
  return { blob: new Blob([csv], { type: "text/csv;charset=utf-8" }), filename: `${baseName(file.name)}.csv` };
}

export async function pdfToRtf(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const size = Number(s.fontSize) || 11;
  const pageBreaks = !!s.pageBreaks;
  const boldHeaders = s.boldHeaders !== false;
  const body = pages.map((pg) => (boldHeaders ? `\\b Page ${pg.pageNumber}\\b0\\par\n` : `Page ${pg.pageNumber}\\par\n`) + pg.text.replace(/\n/g, "\\par\n") + (pageBreaks ? "\\page\n" : "\\par\\par\n")).join("");
  const rtf = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0\\fswiss Helvetica;}}\\f0\\fs${size * 2} ${body}}`;
  return { blob: new Blob([rtf], { type: "application/rtf" }), filename: `${baseName(file.name)}.rtf` };
}

export async function pdfToDocx(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const headers = s.headers !== false;
  const pageBreaks = !!s.pageBreaks;
  const fontSize = Number(s.fontSize) || 11;
  const paragraphs: Paragraph[] = [];
  for (const pg of pages) {
    if (headers) paragraphs.push(new Paragraph({ text: `Page ${pg.pageNumber}`, heading: "Heading2" }));
    for (const line of pg.text.split(/\n+/)) {
      if (line.trim()) paragraphs.push(new Paragraph({ children: [new TextRun({ text: line, size: fontSize * 2 })] }));
    }
    if (pageBreaks) paragraphs.push(new Paragraph({ text: "", pageBreakBefore: true }));
    else paragraphs.push(new Paragraph({ text: "" }));
  }
  const doc = new Document({ sections: [{ properties: {}, children: paragraphs }] });
  const blob = await Packer.toBlob(doc);
  return { blob, filename: `${baseName(file.name)}.docx` };
}

export async function pdfToExcel(file: File, s: Record<string, any>, p?: ProgressFn) {
  const pages = await extractTextPerPage(file, p);
  const wb = XLSX.utils.book_new();
  const oneSheet = s.oneSheet === true;
  const includeLineNumbers = !!s.includeLineNumbers;
  const allRows: any[][] = [];
  for (const pg of pages) {
    const rows = pg.text.split(/\n+/).map((line, i) => {
      const cells = line.split(/\s{2,}|\t/);
      return includeLineNumbers ? [i + 1, ...cells] : cells;
    });
    if (oneSheet) allRows.push(...rows);
    else {
      const ws = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, `Page${pg.pageNumber}`.slice(0, 31));
    }
  }
  if (oneSheet) {
    const ws = XLSX.utils.aoa_to_sheet(allRows);
    XLSX.utils.book_append_sheet(wb, ws, "All");
  }
  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return { blob: new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename: `${baseName(file.name)}.xlsx` };
}

/* ═══════════ Text → PDF core ═══════════ */

type TextPdfOpts = {
  pageSize?: string;
  orientation?: string;
  margin?: number;
  fontName?: "Helvetica" | "TimesRoman" | "Courier";
  fontSize?: number;
  lineHeight?: number;
  textColor?: string;
  backgroundColor?: string;
  header?: string;
  footer?: string;
  pageNumbers?: boolean;
  pageNumberFormat?: "n" | "page-n" | "n-of-total";
  watermarkText?: string;
  watermarkColor?: string;
  watermarkOpacity?: number;
};

async function textToPdf(text: string, opts: TextPdfOpts): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontName = opts.fontName === "TimesRoman" ? StandardFonts.TimesRoman : opts.fontName === "Courier" ? StandardFonts.Courier : StandardFonts.Helvetica;
  const font = await doc.embedFont(fontName);
  const fontSize = opts.fontSize || 11;
  const lineHeight = (opts.lineHeight || 1.4) * fontSize;
  const margin = opts.margin ?? 50;
  const base = PAGE_SIZES[opts.pageSize ?? "A4"] ?? PAGE_SIZES.A4;
  let W = base.w, H = base.h;

  // Auto-orientation based on longest line
  if (opts.orientation === "landscape") [W, H] = [H, W];
  else if (opts.orientation === "auto" && text.split("\n").some((l) => l.length > 80)) [W, H] = [H, W];

  const maxWidth = W - margin * 2;
  const lines: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    if (!para) { lines.push(""); continue; }
    const words = para.split(/\s+/);
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (font.widthOfTextAtSize(test, fontSize) > maxWidth && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
  }

  const tc = hexToRgb01(opts.textColor ?? "#000000");
  const bg = opts.backgroundColor && opts.backgroundColor !== "#ffffff" ? hexToRgb01(opts.backgroundColor) : null;
  const wmColor = opts.watermarkColor ? hexToRgb01(opts.watermarkColor) : null;

  let page = doc.addPage([W, H]);
  const drawBg = (p: any) => {
    if (bg) p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(bg.r, bg.g, bg.b) });
    if (opts.watermarkText && wmColor) {
      const wmFont = font;
      const wmSize = 60;
      const wmWidth = wmFont.widthOfTextAtSize(opts.watermarkText, wmSize);
      p.drawText(opts.watermarkText, {
        x: W / 2 - wmWidth / 2, y: H / 2 - wmSize / 2,
        size: wmSize, font: wmFont,
        color: rgb(wmColor.r, wmColor.g, wmColor.b),
        opacity: opts.watermarkOpacity ?? 0.15,
        rotate: { type: "degrees" as any, angle: 45 } as any,
      });
    }
  };
  drawBg(page);

  let y = H - margin - fontSize;
  let pageNum = 1;
  for (const line of lines) {
    if (y < margin + 20) {
      // footer for previous page
      if (opts.pageNumbers) drawPageNumber(page, pageNum, W, margin, font, fontSize, tc, opts.pageNumberFormat);
      if (opts.footer) page.drawText(opts.footer, { x: margin, y: margin / 2, size: 9, font, color: rgb(tc.r, tc.g, tc.b) });
      if (opts.header) page.drawText(opts.header, { x: margin, y: H - margin / 2, size: 9, font, color: rgb(tc.r, tc.g, tc.b) });
      page = doc.addPage([W, H]);
      drawBg(page);
      pageNum++;
      y = H - margin - fontSize;
    }
    if (line) page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(tc.r, tc.g, tc.b) });
    y -= lineHeight;
  }
  // final page decorations
  if (opts.pageNumbers) drawPageNumber(page, pageNum, W, margin, font, fontSize, tc, opts.pageNumberFormat);
  if (opts.footer) page.drawText(opts.footer, { x: margin, y: margin / 2, size: 9, font, color: rgb(tc.r, tc.g, tc.b) });
  if (opts.header) page.drawText(opts.header, { x: margin, y: H - margin / 2, size: 9, font, color: rgb(tc.r, tc.g, tc.b) });

  return doc.save();
}

function drawPageNumber(page: any, n: number, W: number, margin: number, font: any, fontSize: number, color: any, format?: string) {
  const text = format === "page-n" ? `Page ${n}` : format === "n-of-total" ? `${n} / ${n}` : `${n}`;
  const width = font.widthOfTextAtSize(text, 9);
  page.drawText(text, { x: W / 2 - width / 2, y: margin / 2, size: 9, font, color: rgb(color.r, color.g, color.b) });
}

function mapTextOpts(s: Record<string, any>): TextPdfOpts {
  return {
    pageSize: s.pageSize ?? "A4",
    orientation: s.orientation ?? "portrait",
    margin: Number(s.margin ?? 50),
    fontName: s.font as any,
    fontSize: Number(s.fontSize ?? 11),
    lineHeight: Number(s.lineHeight ?? 1.4),
    textColor: s.textColor ?? "#000000",
    backgroundColor: s.backgroundColor ?? "#ffffff",
    header: s.header ?? "",
    footer: s.footer ?? "",
    pageNumbers: !!s.pageNumbers,
    pageNumberFormat: s.pageNumberFormat ?? "n",
    watermarkText: s.watermarkText ?? "",
    watermarkColor: s.watermarkColor ?? "#DC2626",
    watermarkOpacity: Number(s.watermarkOpacity ?? 0.15),
  };
}

export async function txtToPdf(file: File, s: Record<string, any>) {
  const text = await file.text();
  const bytes = await textToPdf(text, mapTextOpts(s));
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export async function mdToPdf(file: File, s: Record<string, any>) {
  const md = await file.text();
  const html = await marked.parse(md);
  const text = stripHtml(html);
  const bytes = await textToPdf(text, mapTextOpts(s));
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export async function htmlToPdf(file: File, s: Record<string, any>) {
  const html = await file.text();
  const text = stripHtml(html);
  const bytes = await textToPdf(text, mapTextOpts(s));
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export async function rtfToPdf(file: File, s: Record<string, any>) {
  const rtf = await file.text();
  const text = rtf.replace(/\\par[d]?/g, "\n").replace(/\{\\[^{}]+\}/g, "").replace(/\\[a-z]+\d*\s?/gi, "").replace(/[{}]/g, "").trim();
  const bytes = await textToPdf(text, mapTextOpts(s));
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export async function docxToPdf(file: File, s: Record<string, any>) {
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
  const text = stripHtml(html);
  const bytes = await textToPdf(text, mapTextOpts(s));
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export async function csvToPdf(file: File, s: Record<string, any>) {
  const text = await file.text();
  const bytes = await textToPdf(text, { ...mapTextOpts(s), fontName: (s.font as any) || "Courier", fontSize: Number(s.fontSize) || 9, margin: Number(s.margin) || 30 });
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export async function xlsxToPdf(file: File, s: Record<string, any>) {
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  let text = "";
  for (const name of wb.SheetNames) {
    text += `=== ${name} ===\n`;
    text += XLSX.utils.sheet_to_csv(wb.Sheets[name]) + "\n\n";
  }
  const bytes = await textToPdf(text, { ...mapTextOpts(s), fontName: "Courier", fontSize: Number(s.fontSize) || 9, margin: Number(s.margin) || 30, pageSize: s.pageSize ?? "A4", orientation: s.orientation ?? "landscape" });
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

/* ═══════════ Image → PDF ═══════════ */

async function imageToPdfCore(file: File, s: Record<string, any>): Promise<ConvertResult> {
  const doc = await PDFDocument.create();
  const type = file.type.toLowerCase();
  const needsCanvas = Number(s.rotation) !== 0;
  let img: any, imgW = 0, imgH = 0;

  if (needsCanvas) {
    const blob = new Blob([await file.arrayBuffer()], { type: file.type || "image/png" });
    const url = URL.createObjectURL(blob);
    try {
      const image = await new Promise<HTMLImageElement>((res, rej) => {
        const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url;
      });
      const rot = Number(s.rotation) || 0;
      const swap = rot === 90 || rot === 270;
      const cw = swap ? image.naturalHeight : image.naturalWidth;
      const ch = swap ? image.naturalWidth : image.naturalHeight;
      const canvas = document.createElement("canvas");
      canvas.width = cw; canvas.height = ch;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cw, ch);
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
      const pngBlob = await canvasToBlob(canvas, "image/png", 1);
      img = await doc.embedPng(await pngBlob.arrayBuffer());
      imgW = cw; imgH = ch;
      canvas.width = 0; canvas.height = 0;
    } finally {
      URL.revokeObjectURL(url);
    }
  } else {
    const bytes = await file.arrayBuffer();
    if (type.includes("jpeg") || type.includes("jpg")) { img = await doc.embedJpg(bytes); imgW = img.width; imgH = img.height; }
    else if (type.includes("png")) { img = await doc.embedPng(bytes); imgW = img.width; imgH = img.height; }
    else {
      const blob = new Blob([bytes], { type: file.type || "image/png" });
      const url = URL.createObjectURL(blob);
      try {
        const image = await new Promise<HTMLImageElement>((res, rej) => {
          const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url;
        });
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        canvas.getContext("2d")!.drawImage(image, 0, 0);
        const pngBlob = await canvasToBlob(canvas, "image/png", 1);
        img = await doc.embedPng(await pngBlob.arrayBuffer());
        imgW = image.naturalWidth; imgH = image.naturalHeight;
        canvas.width = 0; canvas.height = 0;
      } finally { URL.revokeObjectURL(url); }
    }
  }

  const pageSize = s.pageSize || "fit";
  const orientation = s.orientation || "auto";
  const margin = Number(s.margin) || 0;
  const fitMode = s.fitMode || "contain";
  const bg = s.bgColor && s.bgColor !== "#ffffff" ? hexToRgb01(s.bgColor) : null;
  let pageW: number, pageH: number, drawW: number, drawH: number, drawX: number, drawY: number;

  if (pageSize === "fit") {
    pageW = imgW + margin * 2; pageH = imgH + margin * 2;
    drawW = imgW; drawH = imgH; drawX = margin; drawY = margin;
  } else {
    const base = PAGE_SIZES[pageSize] ?? PAGE_SIZES.A4;
    let pw = base.w, ph = base.h;
    if (orientation === "landscape" || (orientation === "auto" && imgW > imgH)) [pw, ph] = [ph, pw];
    const availW = Math.max(1, pw - margin * 2);
    const availH = Math.max(1, ph - margin * 2);
    if (fitMode === "stretch") { drawW = availW; drawH = availH; }
    else if (fitMode === "cover") { const sc = Math.max(availW / imgW, availH / imgH); drawW = imgW * sc; drawH = imgH * sc; }
    else if (fitMode === "original") { drawW = imgW; drawH = imgH; }
    else { const sc = Math.min(availW / imgW, availH / imgH); drawW = imgW * sc; drawH = imgH * sc; }
    drawX = (pw - drawW) / 2; drawY = (ph - drawH) / 2;
    pageW = pw; pageH = ph;
  }

  const page = doc.addPage([pageW, pageH]);
  if (bg) page.drawRectangle({ x: 0, y: 0, width: pageW, height: pageH, color: rgb(bg.r, bg.g, bg.b) });
  page.drawImage(img, { x: drawX, y: drawY, width: drawW, height: drawH });
  const out = await doc.save();
  return { blob: new Blob([out as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}.pdf` };
}

export const imageToPdf = (f: File, s: Record<string, any>) => imageToPdfCore(f, s);

export async function heicToPdf(file: File, s: Record<string, any>) {
  const heic2any = (await import("heic2any")).default;
  const out = (await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 })) as Blob;
  const newFile = new File([out], baseName(file.name) + ".jpg", { type: "image/jpeg" });
  return imageToPdfCore(newFile, s);
}

export async function svgToPdf(file: File, s: Record<string, any>) {
  const svgText = await file.text();
  const blob = new Blob([svgText], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 1024;
    canvas.height = img.naturalHeight || 1024;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    const pngBlob = await canvasToBlob(canvas, "image/png", 1);
    const newFile = new File([pngBlob], baseName(file.name) + ".png", { type: "image/png" });
    return imageToPdfCore(newFile, s);
  } finally { URL.revokeObjectURL(url); }
}

/* ═══════════ Image → Image ═══════════ */

async function imageConvertCore(file: File, s: Record<string, any>, targetMime: "image/jpeg" | "image/png" | "image/webp", ext: string): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  const blob = new Blob([bytes], { type: file.type || "image/png" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url;
    });
    const resize = Number(s.resize) || 100;
    const rot = Number(s.rotation) || 0;
    const swap = rot === 90 || rot === 270;
    const baseW = Math.max(1, Math.round(img.naturalWidth * (resize / 100)));
    const baseH = Math.max(1, Math.round(img.naturalHeight * (resize / 100)));
    const cw = swap ? baseH : baseW;
    const ch = swap ? baseW : baseH;
    const canvas = document.createElement("canvas");
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext("2d")!;
    if (targetMime === "image/jpeg") {
      ctx.fillStyle = s.bgColor || "#ffffff";
      ctx.fillRect(0, 0, cw, ch);
    }
    const flipH = !!s.flipH, flipV = !!s.flipV;
    ctx.translate(cw / 2, ch / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -baseW / 2, -baseH / 2, baseW, baseH);
    applyColorMode(canvas, s.colorMode ?? (s.grayscale ? "grayscale" : "normal"));
    const q = Number(s.quality ?? 92) / 100;
    const outBlob = await canvasToBlob(canvas, targetMime, q);
    canvas.width = 0; canvas.height = 0;
    return { blob: outBlob, filename: `${baseName(file.name)}.${ext}` };
  } finally { URL.revokeObjectURL(url); }
}

export const imageConvert = (f: File, s: Record<string, any>, mime: "image/jpeg" | "image/png" | "image/webp", ext: string) => imageConvertCore(f, s, mime, ext);

export async function heicToImage(file: File, s: Record<string, any>, ext: string, mime: "image/jpeg" | "image/png") {
  const heic2any = (await import("heic2any")).default;
  const blob = (await heic2any({ blob: file, toType: mime, quality: Number(s.quality ?? 92) / 100 })) as Blob;
  return { blob, filename: `${baseName(file.name)}.${ext}` };
}

export async function svgToPng(file: File, s: Record<string, any>) {
  const svg = await file.text();
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url;
    });
    const scale = Number(s.scale) || 2;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((img.naturalWidth || 1024) * scale);
    canvas.height = Math.round((img.naturalHeight || 1024) * scale);
    const ctx = canvas.getContext("2d")!;
    if (s.bgColor) { ctx.fillStyle = s.bgColor; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    applyColorMode(canvas, s.colorMode ?? "normal");
    const out = await canvasToBlob(canvas, "image/png", 1);
    canvas.width = 0; canvas.height = 0;
    return { blob: out, filename: `${baseName(file.name)}.png` };
  } finally { URL.revokeObjectURL(url); }
}

/* ═══════════ Data conversions ═══════════ */

export async function jsonToCsv(file: File, s: Record<string, any>) {
  const json = JSON.parse(await file.text());
  const arr: any[] = Array.isArray(json) ? json : [json];
  const flatten = s.flatten !== false;
  const sep = s.flatSep || ".";
  const rows = arr.map((o) => {
    const flat: Record<string, any> = {};
    const walk = (v: any, prefix: string) => {
      if (v && typeof v === "object" && !Array.isArray(v) && flatten) {
        for (const [k, val] of Object.entries(v)) walk(val, prefix ? `${prefix}${sep}${k}` : k);
      } else flat[prefix] = Array.isArray(v) ? JSON.stringify(v) : v;
    };
    walk(o, "");
    return flat;
  });
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const quote = s.quote ?? "minimal";
  const esc = (v: any) => {
    const str = v === undefined || v === null ? "" : String(v);
    if (quote === "none") return str;
    const special = str.includes(",") || str.includes('"') || str.includes("\n");
    if (quote === "all" || special) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  return { blob: new Blob([csv], { type: "text/csv;charset=utf-8" }), filename: `${baseName(file.name)}.csv` };
}

export async function csvToJson(file: File, s: Record<string, any>) {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) throw new Error("Empty CSV");
  const delim = s.delimiter || ",";
  const parseLine = (l: string): string[] => {
    const out: string[] = []; let cur = "", inQuote = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (inQuote) {
        if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') inQuote = false;
        else cur += c;
      } else {
        if (c === '"') inQuote = true;
        else if (c === delim) { out.push(cur); cur = ""; }
        else cur += c;
      }
    }
    out.push(cur); return out;
  };
  const headerRow = s.headerRow !== false;
  const inferTypes = !!s.inferTypes;
  const headers = headerRow ? parseLine(lines[0]) : parseLine(lines[0]).map((_, i) => `col${i + 1}`);
  const dataLines = headerRow ? lines.slice(1) : lines;
  const data = dataLines.map((l) => {
    const cells = parseLine(l);
    const o: Record<string, any> = {};
    headers.forEach((h, i) => {
      const v = cells[i] ?? "";
      if (inferTypes) {
        if (/^-?\d+(\.\d+)?$/.test(v)) o[h] = Number(v);
        else if (v === "true" || v === "false") o[h] = v === "true";
        else o[h] = v;
      } else o[h] = v;
    });
    return o;
  });
  const indent = Number(s.indent ?? 2);
  const json = indent > 0 ? JSON.stringify(data, null, indent) : JSON.stringify(data);
  return { blob: new Blob([json], { type: "application/json" }), filename: `${baseName(file.name)}.json` };
}

export async function xmlToJson(file: File, s: Record<string, any>) {
  const text = await file.text();
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("Invalid XML");
  const attrPrefix = s.attrPrefix ?? "@";
  const textKey = s.textKey ?? "#text";
  const toObj = (node: Element): any => {
    const obj: Record<string, any> = {};
    for (const attr of Array.from(node.attributes)) obj[`${attrPrefix}${attr.name}`] = attr.value;
    const children = Array.from(node.children);
    if (children.length === 0) {
      const t = node.textContent ?? "";
      if (Object.keys(obj).length === 0) return t;
      obj[textKey] = t;
      return obj;
    }
    for (const c of children) {
      const key = c.tagName;
      const val = toObj(c);
      if (key in obj) obj[key] = Array.isArray(obj[key]) ? [...obj[key], val] : [obj[key], val];
      else obj[key] = val;
    }
    return obj;
  };
  const root = xml.documentElement;
  const payload = { [root.tagName]: toObj(root) };
  const pretty = s.prettyPrint !== false;
  const json = pretty ? JSON.stringify(payload, null, 2) : JSON.stringify(payload);
  return { blob: new Blob([json], { type: "application/json" }), filename: `${baseName(file.name)}.json` };
}

export async function jsonToYaml(file: File, s: Record<string, any>) {
  const json = JSON.parse(await file.text());
  const indent = s.indent === "tab" ? "\t" : Number(s.indent) || 2;
  const flowStyle = s.flowStyle ?? "block";
  const lineWidth = Number(s.lineWidth) || 120;
  const out = yaml.dump(json, { indent: indent as any, flowLevel: flowStyle === "flow" ? -1 : flowStyle === "block" ? undefined : 2, lineWidth });
  return { blob: new Blob([out], { type: "text/yaml;charset=utf-8" }), filename: `${baseName(file.name)}.yaml` };
}

export async function mdToHtml(file: File, s: Record<string, any>) {
  const md = await file.text();
  const body = await marked.parse(md);
  const style = s.style ?? "styled";
  const dark = (s.theme ?? "light") === "dark";
  const css = style === "styled"
    ? `<style>:root{--fg:${dark ? "#F3F6FC" : "#101828"};--bg:${dark ? "#080F1C" : "#fff"};--muted:${dark ? "#A6B4C8" : "#667085"};--accent:${dark ? "#60A5FA" : "#1D4ED8"};}body{font-family:system-ui,sans-serif;max-width:800px;margin:2rem auto;padding:0 1rem;color:var(--fg);background:var(--bg);line-height:1.6}pre{background:${dark ? "#0D1728" : "#F6F8FC"};padding:1rem;border-radius:.5rem;overflow-x:auto}code{background:${dark ? "#0D1728" : "#F6F8FC"};padding:.125rem .25rem;border-radius:.25rem}a{color:var(--accent)}</style>`
    : "";
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(file.name)}</title>${css}</head><body>${body}</body></html>`;
  return { blob: new Blob([html], { type: "text/html;charset=utf-8" }), filename: `${baseName(file.name)}.html` };
}

/* ═══════════ PDF Utilities ═══════════ */

export async function pdfToGrayscale(file: File, s: Record<string, any>, p?: ProgressFn) {
  const buf = await file.arrayBuffer();
  const src = await pdfjsLib.getDocument({ data: buf }).promise;
  const out = await PDFDocument.create();
  const idx = parsePages(s.pages, src.numPages);
  const scale = Number(s.scale) || 2;
  const quality = Number(s.quality ?? 85) / 100;
  const mode = s.mode ?? "grayscale";
  const threshold = Number(s.threshold ?? 128);
  for (let n = 0; n < idx.length; n++) {
    const page = await src.getPage(idx[n] + 1);
    let canvas = await renderPageToCanvas(page, scale);
    applyColorMode(canvas, "grayscale");
    if (mode === "threshold") {
      const ctx = canvas.getContext("2d")!;
      const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = d.data[i] > threshold ? 255 : 0;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      }
      ctx.putImageData(d, 0, 0);
    }
    const blob = await canvasToBlob(canvas, "image/jpeg", quality);
    const img = await out.embedJpg(await blob.arrayBuffer());
    const vp = page.getViewport({ scale: 1 });
    const p2 = out.addPage([vp.width, vp.height]);
    p2.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
    canvas.width = 0; canvas.height = 0;
    p?.(((n + 1) / idx.length) * 100, `Page ${idx[n] + 1}`);
  }
  const bytes = await out.save();
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}-${mode}.pdf` };
}

export async function pdfToHighContrast(file: File, s: Record<string, any>, p?: ProgressFn) {
  const buf = await file.arrayBuffer();
  const src = await pdfjsLib.getDocument({ data: buf }).promise;
  const out = await PDFDocument.create();
  const idx = parsePages(s.pages, src.numPages);
  const scale = Number(s.scale) || 2;
  const threshold = Number(s.threshold) || 160;
  const scheme = s.colorScheme ?? "bw";
  for (let n = 0; n < idx.length; n++) {
    const page = await src.getPage(idx[n] + 1);
    let canvas = await renderPageToCanvas(page, scale);
    applyColorMode(canvas, "grayscale");
    const ctx = canvas.getContext("2d")!;
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const isWhite = d.data[i] > threshold;
      if (scheme === "bw") { const v = isWhite ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; }
      else if (scheme === "b-on-w") { if (isWhite) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; } else { d.data[i] = 0; d.data[i + 1] = 0; d.data[i + 2] = 0; } }
      else if (scheme === "w-on-b") { if (isWhite) { d.data[i] = 0; d.data[i + 1] = 0; d.data[i + 2] = 0; } else { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; } }
    }
    ctx.putImageData(d, 0, 0);
    const blob = await canvasToBlob(canvas, "image/png", 1);
    const img = await out.embedPng(await blob.arrayBuffer());
    const vp = page.getViewport({ scale: 1 });
    const p2 = out.addPage([vp.width, vp.height]);
    p2.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
    canvas.width = 0; canvas.height = 0;
    p?.(((n + 1) / idx.length) * 100, `Page ${idx[n] + 1}`);
  }
  const bytes = await out.save();
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}-contrast.pdf` };
}

export async function pdfToZipPages(file: File, s: Record<string, any>, p?: ProgressFn) {
  const buf = await file.arrayBuffer();
  const src = await PDFDocument.load(buf, { ignoreEncryption: true });
  const step = Math.max(1, Number(s.pagesPerFile) || 1);
  const padding = Math.max(1, Number(s.padding) || 3);
  const prefix = (s.prefix || "").trim() || baseName(file.name);
  const total = src.getPageCount();
  const zip = new JSZip();
  let part = 1;
  const indexRows: string[] = ["# Split pages", "", `Original: ${file.name}`, `Pages per file: ${step}`, "", "Files:"];
  for (let i = 0; i < total; i += step) {
    const idxs = Array.from({ length: Math.min(step, total - i) }, (_, k) => i + k);
    const doc = await PDFDocument.create();
    const copied = await doc.copyPages(src, idxs);
    copied.forEach((pg) => doc.addPage(pg));
    const bytes = await doc.save();
    const filename = `${prefix}-part-${String(part).padStart(padding, "0")}.pdf`;
    zip.file(filename, new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }));
    indexRows.push(`  - ${filename} (pages ${idxs[0] + 1}–${idxs[idxs.length - 1] + 1})`);
    p?.((idxs.length / total) * 100, `Part ${part}`);
    part++;
  }
  if (s.includeIndex) zip.file("README.txt", indexRows.join("\n"));
  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: `${prefix}-pages.zip` };
}

export async function pdfToPdfa(file: File, s: Record<string, any>) {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  doc.setTitle(s.title || baseName(file.name));
  doc.setAuthor(s.author || "");
  doc.setSubject(s.subject || "");
  if (s.keywords) doc.setKeywords(String(s.keywords).split(",").map((k) => k.trim()));
  doc.setProducer("Docuory");
  doc.setCreator("Docuory Convert Studio");
  doc.setCreationDate(new Date());
  doc.setModificationDate(new Date());
  const bytes = await doc.save({ useObjectStreams: true });
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}-pdfa.pdf` };
}

/* ═══════════ OCR / Extract ═══════════ */

export async function pdfToSearchable(file: File, s: Record<string, any>, p?: ProgressFn) {
  const Tesseract = (await import("tesseract.js")).default;
  const buf = await file.arrayBuffer();
  const src = await pdfjsLib.getDocument({ data: buf }).promise;
  const out = await PDFDocument.create();
  const font = await out.embedFont(StandardFonts.Helvetica);
  const idx = parsePages(s.pages, src.numPages);
  const lang = s.language || "eng";
  const scale = Number(s.scale) || 2;
  const outputMode = s.output ?? "searchable";

  for (let n = 0; n < idx.length; n++) {
    p?.((n / idx.length) * 100, `OCR page ${idx[n] + 1}/${src.numPages}…`);
    const page = await src.getPage(idx[n] + 1);
    const canvas = await renderPageToCanvas(page, scale);
    const imgBlob = await canvasToBlob(canvas, "image/png", 1);
    const { data } = await Tesseract.recognize(imgBlob, lang);
    const img = await out.embedPng(await imgBlob.arrayBuffer());
    const vp = page.getViewport({ scale: 1 });
    const newPage = out.addPage([vp.width, vp.height]);
    newPage.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
    if (outputMode === "searchable" || outputMode === "both") {
      const text = data.text || "";
      let y = vp.height - 4;
      for (const line of text.split(/\n/)) {
        if (!line.trim()) { y -= 2; continue; }
        newPage.drawText(line.slice(0, 200), { x: 2, y, size: 1, font, color: rgb(0, 0, 0), opacity: 0 });
        y -= 2;
        if (y < 4) break;
      }
    }
    canvas.width = 0; canvas.height = 0;
  }
  const bytes = await out.save();
  return { blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), filename: `${baseName(file.name)}-searchable.pdf` };
}

export async function extractImages(file: File, s: Record<string, any>, p?: ProgressFn) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const idx = parsePages(s.pages, pdf.numPages);
  const scale = Number(s.scale) || 3;
  const format = s.format ?? "png";
  const mime = format === "jpg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
  const quality = Number(s.quality ?? 90) / 100;
  const base = baseName(file.name);
  const zip = new JSZip();
  for (let n = 0; n < idx.length; n++) {
    const page = await pdf.getPage(idx[n] + 1);
    const canvas = await renderPageToCanvas(page, scale);
    const blob = await canvasToBlob(canvas, mime, quality);
    zip.file(`${base}-page-${idx[n] + 1}.${format}`, blob);
    canvas.width = 0; canvas.height = 0;
    p?.(((n + 1) / idx.length) * 100, `Page ${idx[n] + 1}`);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: `${base}-images-${format}.zip` };
}

export async function comingSoon(): Promise<never> {
  throw new Error("This conversion is coming soon. Please try another tool.");
}