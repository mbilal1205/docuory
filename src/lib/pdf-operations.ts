import {
  PDFDocument,
  StandardFonts,
  rgb,
  degrees,
  type PDFFont,
} from "pdf-lib";
import type {
  PageItem,
  Overlay,
  Watermark,
  PageSetup,
  PageSizeKey,
  FontFamily,
} from "@/components/docuory-studio/types";

const PAGE_SIZES: Record<Exclude<PageSizeKey, "Custom">, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  Legal: [612, 1008],
  Executive: [521.86, 756],
};

function resolveSize(size: PageSizeKey): [number, number] {
  return size === "Custom" ? PAGE_SIZES.A4 : PAGE_SIZES[size];
}

function toArrayBufferView(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

function sanitizeText(text: string): string {
  return text
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/•/g, "-")
    .replace(/–/g, "-")
    .replace(/—/g, "-")
    .replace(/[^\x00-\xFF]/g, "?");
}

async function getFont(
  out: PDFDocument,
  cache: Map<string, PDFFont>,
  family: FontFamily,
  bold: boolean,
  italic: boolean,
): Promise<PDFFont> {
  const key = `${family}-${bold ? "b" : ""}${italic ? "i" : ""}`;
  const hit = cache.get(key);
  if (hit) return hit;

  let std: StandardFonts;
  if (family === "serif")
    std =
      bold && italic
        ? StandardFonts.TimesRomanBoldItalic
        : bold
          ? StandardFonts.TimesRomanBold
          : italic
            ? StandardFonts.TimesRomanItalic
            : StandardFonts.TimesRoman;
  else if (family === "mono")
    std =
      bold && italic
        ? StandardFonts.CourierBoldOblique
        : bold
          ? StandardFonts.CourierBold
          : italic
            ? StandardFonts.CourierOblique
            : StandardFonts.Courier;
  else
    std =
      bold && italic
        ? StandardFonts.HelveticaBoldOblique
        : bold
          ? StandardFonts.HelveticaBold
          : italic
            ? StandardFonts.HelveticaOblique
            : StandardFonts.Helvetica;

  const font = await out.embedFont(std);
  cache.set(key, font);
  return font;
}

export async function buildDocument(
  pages: PageItem[],
  overlays: Overlay[],
  watermark: Watermark,
): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const srcCache = new Map<File, PDFDocument>();
  const fontCache = new Map<string, PDFFont>();
  const wmFont = await out.embedFont(StandardFonts.HelveticaBold);

  for (const p of pages) {
    let src = srcCache.get(p.file);
    if (!src) {
      src = await PDFDocument.load(await p.file.arrayBuffer());
      srcCache.set(p.file, src);
    }
    const [copied] = await out.copyPages(src, [p.pageIndex]);
    const { width, height } = copied.getSize();
    if (p.rotation) copied.setRotation(degrees(p.rotation));

    const pageOverlays = overlays
      .filter((o) => o.pageId === p.id)
      .sort((a, b) => (a.z ?? 1) - (b.z ?? 1));

    for (const o of pageOverlays) {
      if (o.type === "text" || o.type === "note") {
        if (!o.text.trim()) continue;

        if (o.type === "note" && o.bgColor) {
          copied.drawRectangle({
            x: o.x - 4,
            y: height - o.y - o.fontSize * (o.lineHeight ?? 1.2) - 8,
            width: (o.width ?? 150) + 8,
            height: o.fontSize * (o.lineHeight ?? 1.2) + 8,
            color: hexToRgb(o.bgColor),
            opacity: 0.9,
          });
        }

        const font = await getFont(
          out,
          fontCache,
          o.fontFamily ?? "sans",
          !!o.bold,
          !!o.italic,
        );
        const lines = o.text.split("\n");

        lines.forEach((line, i) => {
          const textStr = sanitizeText(line || " ");
          const textWidth = font.widthOfTextAtSize(textStr, o.fontSize);
          let drawX = o.x;

          if (o.width) {
            if (o.align === "center") drawX = o.x + (o.width - textWidth) / 2;
            else if (o.align === "right") drawX = o.x + o.width - textWidth;
          }

          const drawY =
            height - o.y - o.fontSize - i * o.fontSize * (o.lineHeight ?? 1.2);

          copied.drawText(textStr, {
            x: drawX,
            y: drawY,
            size: o.fontSize,
            font,
            color: hexToRgb(o.color),
          });

          if (o.underline) {
            copied.drawLine({
              start: { x: drawX, y: drawY - 2 },
              end: { x: drawX + textWidth, y: drawY - 2 },
              thickness: Math.max(0.5, o.fontSize * 0.05),
              color: hexToRgb(o.color),
            });
          }
        });
      } else if (o.type === "image") {
        const bytes = dataUrlToBytes(o.dataUrl);
        const img = o.dataUrl.startsWith("data:image/png")
          ? await out.embedPng(bytes)
          : await out.embedJpg(bytes);
        copied.drawImage(img, {
          x: o.x,
          y: height - o.y - o.height,
          width: o.width,
          height: o.height,
        });
      } else if (o.type === "shape") {
        const {
          x,
          y,
          width: sw,
          height: sh,
          shapeType,
          strokeColor,
          fillColor,
          strokeWidth,
        } = o;
        const pdfX = x;
        const pdfY = height - y - sh;
        const options = {
          x: pdfX,
          y: pdfY,
          width: sw,
          height: sh,
          borderColor: strokeColor ? hexToRgb(strokeColor) : undefined,
          borderWidth: strokeWidth ?? 1,
          color:
            fillColor && fillColor !== "transparent"
              ? hexToRgb(fillColor)
              : undefined,
        };

        if (shapeType === "rect") copied.drawRectangle(options);
        if (shapeType === "circle") copied.drawEllipse(options);
        if (shapeType === "line")
          copied.drawLine({
            start: { x: pdfX, y: pdfY + sh },
            end: { x: pdfX + sw, y: pdfY },
            thickness: strokeWidth ?? 1,
            color: strokeColor ? hexToRgb(strokeColor) : rgb(0, 0, 0),
          });
      }
    }

    if (watermark.enabled && watermark.text.trim()) {
      const wmSize = 60;
      const w = wmFont.widthOfTextAtSize(watermark.text, wmSize);
      copied.drawText(sanitizeText(watermark.text), {
        x: width / 2 - w / 2,
        y: height / 2 - wmSize / 2,
        size: wmSize,
        font: wmFont,
        color: rgb(0.35, 0.4, 0.5),
        opacity: watermark.opacity,
        rotate: degrees(watermark.rotation),
      });
    }
    out.addPage(copied);
  }
  return out.save();
}

export async function makeBlankPage(setup: PageSetup): Promise<File> {
  const doc = await PDFDocument.create();
  let [w, h] = resolveSize(setup.size);
  if (setup.orientation === "landscape") [w, h] = [h, w];
  doc.addPage([w, h]);
  const bytes = await doc.save();
  return new File([toArrayBufferView(bytes)], "blank.pdf", {
    type: "application/pdf",
  });
}

export function parseRanges(input: string, total: number): number[][] {
  const ranges: number[][] = [];
  for (const part of input.split(",")) {
    const seg = part.trim();
    if (!seg) continue;
    const m = seg.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) continue;
    const start = Math.max(1, parseInt(m[1], 10));
    const end = Math.min(total, parseInt(m[2] ?? m[1], 10));
    if (start > end) continue;
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i - 1);
    ranges.push(arr);
  }
  return ranges.length ? ranges : [Array.from({ length: total }, (_, i) => i)];
}

export async function splitByIndices(
  page: PageItem,
  indices: number[],
  overlays: Overlay[] = [],
  watermark?: Watermark,
): Promise<Uint8Array> {
  const src = await PDFDocument.load(await page.file.arrayBuffer());
  const out = await PDFDocument.create();
  const fontCache = new Map<string, PDFFont>();
  const wmFont = await out.embedFont(StandardFonts.HelveticaBold);
  const copiedPages = await out.copyPages(src, indices);

  for (const copiedPage of copiedPages) {
    const { width, height } = copiedPage.getSize();
    if (page.rotation) copiedPage.setRotation(degrees(page.rotation));
    const pageOverlays = overlays
      .filter((o) => o.pageId === page.id)
      .sort((a, b) => (a.z ?? 1) - (b.z ?? 1));

    for (const o of pageOverlays) {
      if (o.type === "text" || o.type === "note") {
        if (!o.text.trim()) continue;

        if (o.type === "note" && o.bgColor) {
          copiedPage.drawRectangle({
            x: o.x - 4,
            y: height - o.y - o.fontSize * (o.lineHeight ?? 1.2) - 8,
            width: (o.width ?? 150) + 8,
            height: o.fontSize * (o.lineHeight ?? 1.2) + 8,
            color: hexToRgb(o.bgColor),
          });
        }

        const font = await getFont(
          out,
          fontCache,
          o.fontFamily ?? "sans",
          !!o.bold,
          !!o.italic,
        );

        o.text.split("\n").forEach((line, i) => {
          const textStr = sanitizeText(line || " ");
          const textWidth = font.widthOfTextAtSize(textStr, o.fontSize);
          let drawX = o.x;

          if (o.width) {
            if (o.align === "center") drawX = o.x + (o.width - textWidth) / 2;
            else if (o.align === "right") drawX = o.x + o.width - textWidth;
          }

          const drawY =
            height - o.y - o.fontSize - i * o.fontSize * (o.lineHeight ?? 1.2);

          copiedPage.drawText(textStr, {
            x: drawX,
            y: drawY,
            size: o.fontSize,
            font,
            color: hexToRgb(o.color),
          });

          if (o.underline) {
            copiedPage.drawLine({
              start: { x: drawX, y: drawY - 2 },
              end: { x: drawX + textWidth, y: drawY - 2 },
              thickness: Math.max(0.5, o.fontSize * 0.05),
              color: hexToRgb(o.color),
            });
          }
        });
      } else if (o.type === "image") {
        const bytes = dataUrlToBytes(o.dataUrl);
        const img = o.dataUrl.startsWith("data:image/png")
          ? await out.embedPng(bytes)
          : await out.embedJpg(bytes);
        copiedPage.drawImage(img, {
          x: o.x,
          y: height - o.y - o.height,
          width: o.width,
          height: o.height,
        });
      } else if (o.type === "shape") {
        const {
          x,
          y,
          width: sw,
          height: sh,
          shapeType,
          strokeColor,
          fillColor,
          strokeWidth,
        } = o;
        const pdfX = x;
        const pdfY = height - y - sh;
        const options = {
          x: pdfX,
          y: pdfY,
          width: sw,
          height: sh,
          borderColor: strokeColor ? hexToRgb(strokeColor) : undefined,
          borderWidth: strokeWidth ?? 1,
          color:
            fillColor && fillColor !== "transparent"
              ? hexToRgb(fillColor)
              : undefined,
        };

        if (shapeType === "rect") copiedPage.drawRectangle(options);
        if (shapeType === "circle") copiedPage.drawEllipse(options);
        if (shapeType === "line")
          copiedPage.drawLine({
            start: { x: pdfX, y: pdfY + sh },
            end: { x: pdfX + sw, y: pdfY },
            thickness: strokeWidth ?? 1,
            color: strokeColor ? hexToRgb(strokeColor) : rgb(0, 0, 0),
          });
      }
    }

    if (watermark && watermark.enabled && watermark.text.trim()) {
      const wmSize = 60;
      const w = wmFont.widthOfTextAtSize(watermark.text, wmSize);
      copiedPage.drawText(sanitizeText(watermark.text), {
        x: width / 2 - w / 2,
        y: height / 2 - wmSize / 2,
        size: wmSize,
        font: wmFont,
        color: rgb(0.35, 0.4, 0.5),
        opacity: watermark.opacity,
        rotate: degrees(watermark.rotation),
      });
    }
    out.addPage(copiedPage);
  }
  return out.save();
}

function hexToRgb(hex: string) {
  const m = hex.replace("#", "");
  const n = parseInt(
    m.length === 3
      ? m
          .split("")
          .map((c) => c + c)
          .join("")
      : m,
    16,
  );
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function downloadBytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([toArrayBufferView(bytes)], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
