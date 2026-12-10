"use client";

import * as pdfLib from "pdf-lib";
import { PDFDocument as StdPDF, rgb } from "pdf-lib";
import { configure, lock } from "pdf-lib-encrypt";
import * as pdfjsLib from "pdfjs-dist";
import JSZip from "jszip";
import type { ConvertResult, ProgressFn, RedactionMap } from "./types";
import { baseName, canvasToBlob } from "./utils";

// 🔥 pdf-lib-encrypt ko configure karein
configure(pdfLib);

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════ Helpers ═══════════ */

async function loadPdfJs(file: File): Promise<pdfjsLib.PDFDocumentProxy> {
  const buf = await file.arrayBuffer();
  return pdfjsLib.getDocument({ data: buf }).promise;
}

async function renderPageCanvas(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNum: number,
  scale: number
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const page = await pdf.getPage(pageNum);
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas ctx unavailable");
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
  const originalVp = page.getViewport({ scale: 1 });
  return { canvas, width: originalVp.width, height: originalVp.height };
}

function applyRedactions(
  canvas: HTMLCanvasElement,
  rects: Array<{ x: number; y: number; w: number; h: number }>,
  style: string,
  blurStrength: number,
  customColor?: string,
  addLabel?: boolean,
  addBorder?: boolean
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  for (const r of rects) {
    const px = (r.x / 100) * canvas.width;
    const py = (r.y / 100) * canvas.height;
    const pw = (r.w / 100) * canvas.width;
    const ph = (r.h / 100) * canvas.height;

    if (style === "black") {
      ctx.fillStyle = "#000000";
      ctx.fillRect(px, py, pw, ph);
    } else if (style === "white") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(px, py, pw, ph);
    } else if (style === "red") {
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(px, py, pw, ph);
    } else if (style === "custom") {
      ctx.fillStyle = customColor || "#000000";
      ctx.fillRect(px, py, pw, ph);
    } else if (style === "blur") {
      const tmp = document.createElement("canvas");
      tmp.width = Math.max(1, Math.floor(pw));
      tmp.height = Math.max(1, Math.floor(ph));
      const tctx = tmp.getContext("2d")!;
      tctx.filter = `blur(${Math.max(1, Math.round(blurStrength))}px)`;
      tctx.drawImage(canvas, -px, -py);
      ctx.drawImage(tmp, px, py);
    }

    if (addBorder) {
      ctx.strokeStyle = style === "white" ? "#000000" : "#FFFFFF";
      ctx.lineWidth = Math.max(1, Math.round(canvas.width / 500));
      ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    }

   if (addLabel && (style === "black" || style === "red" || style === "custom")) {
  const labelText = "REDACTED";
  const labelSize = Math.max(8, Math.min(pw * 0.15, ph * 0.5, 14));

  ctx.save();
  ctx.font = `bold ${labelSize}px Helvetica, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF"; // Dark boxes par white text hi readable hoga
  ctx.fillText(labelText, px + pw / 2, py + ph / 2, Math.max(10, pw - 6));
  ctx.restore();
}

  }
}

async function buildRedactedPdf(
  file: File,
  redactions: RedactionMap,
  style: string,
  blurStrength: number,
  scale: number,
  onProgress?: ProgressFn,
  customColor?: string,
  addLabel?: boolean,
  addBorder?: boolean
): Promise<ConvertResult> {
  const pdf = await loadPdfJs(file);
  const out = await StdPDF.create();
  const total = pdf.numPages;

  for (let i = 1; i <= total; i++) {
    const { canvas, width, height } = await renderPageCanvas(pdf, i, scale);
    const rects = redactions[i] || [];
    if (rects.length > 0) {
      applyRedactions(canvas, rects, style, blurStrength, customColor, addLabel, addBorder);
    }
    const pngBlob = await canvasToBlob(canvas, "image/png", 1);
    const png = await out.embedPng(await pngBlob.arrayBuffer());
    const page = out.addPage([width, height]);
    page.drawImage(png, { x: 0, y: 0, width, height });
    canvas.width = 0;
    canvas.height = 0;
    onProgress?.((i / total) * 100, `Redacting page ${i}/${total}`);
  }

  const bytes = await out.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-redacted.pdf` };
}

function parsePagesStr(s: string, total: number): number[] {
  if (!s || s.trim().toLowerCase() === "all") {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const out = new Set<number>();
  for (const part of s.split(",")) {
    const t = part.trim();
    const m = t.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) continue;
    const a = parseInt(m[1], 10);
    const b = m[2] ? parseInt(m[2], 10) : a;
    for (let i = a; i <= b; i++) if (i >= 1 && i <= total) out.add(i);
  }
  return [...out].sort((x, y) => x - y);
}

/* ═══════════ ENCRYPTION (10) ═══════════ */

export async function protectPdf(
  file: File,
  s: Record<string, any>
): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
  
  // 1. Pehle normal PDF save karein
  const plainBytes = await pdf.save();
  
  // 2. Phir agar password diya gaya hai to lock() se encrypt karein (AES-256)
  const finalBytes = s.userPassword
    ? await lock(plainBytes, s.userPassword)
    : plainBytes;

  const blob = new Blob([finalBytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-protected.pdf` };
}

export async function unlockPdf(
  file: File,
  s: Record<string, any>
): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  // Standard pdf-lib ignoreEncryption safely strips standard owner restrictions
  const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
  const out = await pdf.save();
  const blob = new Blob([out as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-unlocked.pdf` };
}

export async function restrictPrint(
  file: File,
  s: Record<string, any>
): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
  const plainBytes = await pdf.save();
  // Lock with owner password to prevent easy bypass
  const finalBytes = await lock(plainBytes, s.ownerPassword || "owner");
  const blob = new Blob([finalBytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-restricted.pdf` };
}

export async function disableCopy(
  file: File,
  s: Record<string, any>
): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
  const plainBytes = await pdf.save();
  const finalBytes = await lock(plainBytes, s.ownerPassword || "owner");
  const blob = new Blob([finalBytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-no-copy.pdf` };
}

export async function preventEdit(
  file: File,
  s: Record<string, any>
): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
  const plainBytes = await pdf.save();
  const finalBytes = await lock(plainBytes, s.ownerPassword || "owner");
  const blob = new Blob([finalBytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-readonly.pdf` };
}

export async function setPermissions(
  file: File,
  s: Record<string, any>
): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
  const plainBytes = await pdf.save();
  const finalBytes = await lock(plainBytes, s.ownerPassword || "owner");
  const blob = new Blob([finalBytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-permissions.pdf` };
}

export async function batchEncrypt(
  file: File,
  s: Record<string, any>,
  onProgress?: ProgressFn
): Promise<ConvertResult> {
  const files = (s.files as File[]) || [file];
  const zip = new JSZip();
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onProgress?.(((i + 1) / files.length) * 100, `Encrypting ${f.name} (${i + 1}/${files.length})`);
    try {
      const bytes = await f.arrayBuffer();
      const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
      const plainBytes = await pdf.save();
      const finalBytes = await lock(plainBytes, s.userPassword || "secret");
      
      zip.file(f.name.replace(/\.pdf$/i, "") + "-protected.pdf", finalBytes);
    } catch (e) {
      console.error("Failed:", f.name, e);
    }
  }
  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: "encrypted-batch.zip" };
}

export async function batchUnlock(
  file: File,
  s: Record<string, any>,
  onProgress?: ProgressFn
): Promise<ConvertResult> {
  const files = (s.files as File[]) || [file];
  const zip = new JSZip();
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onProgress?.(((i + 1) / files.length) * 100, `Unlocking ${f.name} (${i + 1}/${files.length})`);
    try {
      const bytes = await f.arrayBuffer();
      const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
      const out = await pdf.save();
      zip.file(f.name.replace(/\.pdf$/i, "") + "-unlocked.pdf", out);
    } catch (e) {
      console.error("Failed:", f.name, e);
    }
  }
  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: "unlocked-batch.zip" };
}

export async function checkEncryption(file: File): Promise<ConvertResult> {
  const bytes = await file.arrayBuffer();
  let encrypted = false;
  let passwordProtected = false;
  let version = "unknown";
  let pages = 0;
  try {
    const pdf = await StdPDF.load(bytes, { ignoreEncryption: true });
    pages = pdf.getPageCount();
  } catch { /* ignore */ }

  const header = new TextDecoder("latin1").decode(bytes.slice(0, 20));
  const m = header.match(/PDF-(\d+\.\d+)/);
  if (m) version = m[1];

  try {
    const encPdf = await StdPDF.load(bytes);
    encrypted = false;
  } catch (e: any) {
    if (e.message?.toLowerCase().includes("password")) {
      passwordProtected = true;
      encrypted = true;
    }
  }

  const text = new TextDecoder("latin1").decode(bytes);
  if (text.includes("/Encrypt")) encrypted = true;

  let encryptionType = "None";
  if (encrypted) {
    if (text.includes("/AESV3") || text.includes("/V 5")) encryptionType = "AES-256";
    else if (text.includes("/AESV2")) encryptionType = "AES-128";
    else if (text.includes("/V 2")) encryptionType = "RC4-128";
    else if (text.includes("/V 1")) encryptionType = "RC4-40";
    else encryptionType = "Unknown";
  }

  const report = [
    "════════ PDF Security Report ════════",
    "",
    `File: ${file.name}`,
    `Size: ${(file.size / 1024).toFixed(1)} KB`,
    `PDF Version: ${version}`,
    `Pages: ${pages}`,
    "",
    `Encrypted: ${encrypted ? "YES ⚠️" : "No ✅"}`,
    `Password Protected: ${passwordProtected ? "YES" : "No"}`,
    `Encryption Type: ${encryptionType}`,
    "",
    "═════════════════════════════════════",
  ].join("\n");

  return {
    blob: new Blob([report], { type: "text/plain;charset=utf-8" }),
    filename: `${baseName(file.name)}-security-report.txt`,
  };
}

export async function lockFormFields(
  file: File,
  _s: Record<string, any>,
  onProgress?: ProgressFn
): Promise<ConvertResult> {
  const pdf = await loadPdfJs(file);
  const out = await StdPDF.create();
  const total = pdf.numPages;
  for (let i = 1; i <= total; i++) {
    const { canvas, width, height } = await renderPageCanvas(pdf, i, 2);
    const png = await canvasToBlob(canvas, "image/png", 1);
    const img = await out.embedPng(await png.arrayBuffer());
    const page = out.addPage([width, height]);
    page.drawImage(img, { x: 0, y: 0, width, height });
    canvas.width = 0;
    canvas.height = 0;
    onProgress?.((i / total) * 100, `Flattening page ${i}/${total}`);
  }
  const bytes = await out.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  return { blob, filename: `${baseName(file.name)}-flattened.pdf` };
}

/* ═══════════ REDACTION (9) ═══════════ */

export async function redactPdf(
  file: File,
  s: Record<string, any>,
  onProgress?: ProgressFn
): Promise<ConvertResult> {
  const redactions = (s.redactionAreas as RedactionMap) || {};
  if (Object.keys(redactions).length === 0) {
    throw new Error("No redaction areas marked. Click 'Draw redactions' first.");
  }
  return buildRedactedPdf(
    file,
    redactions,
    s.style || "black",
    Number(s.blurStrength ?? 15),
    2,
    onProgress,
    s.customColor,
    !!s.addLabel,
    !!s.addBorder
  );
}

async function extractTextWithPositions(file: File): Promise<{
  pdf: pdfjsLib.PDFDocumentProxy;
  pages: Array<{
    pageNum: number;
    width: number;
    height: number;
    items: Array<{ text: string; x: number; y: number; w: number; h: number }>;
  }>;
}> {
  const pdf = await loadPdfJs(file);
  const pages: any[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const items: any[] = [];
    for (const item of content.items as any[]) {
      if (!item.str || !item.transform) continue;
      const [a, b, c, d, e, f] = item.transform;
      const x = (e / vp.width) * 100;
      const y = ((vp.height - f) / vp.height) * 100;
      const w = ((item.width || 0) / vp.width) * 100;
      const h = ((item.height || 12) / vp.height) * 100;
      items.push({ text: item.str, x, y: y - h, w, h });
    }
    pages.push({ pageNum: p, width: vp.width, height: vp.height, items });
  }
  return { pdf, pages };
}

async function autoRedactByPattern(
  file: File,
  pattern: RegExp,
  style: string,
  blurStrength: number,
  pageRange: string,
  onProgress?: ProgressFn
): Promise<ConvertResult> {
  const { pages } = await extractTextWithPositions(file);
  const selected = new Set(parsePagesStr(pageRange, pages.length));
  const map: RedactionMap = {};
  for (const pg of pages) {
    if (!selected.has(pg.pageNum)) continue;
    const rects: Array<{ x: number; y: number; w: number; h: number }> = [];
    for (const it of pg.items) {
      const matches = it.text.match(pattern);
      if (matches) {
        rects.push({
          x: Math.max(0, it.x - 0.3),
          y: Math.max(0, it.y - 0.3),
          w: Math.min(100 - it.x, it.w + 0.6),
          h: Math.min(100 - it.y, it.h + 0.6),
        });
      }
    }
    if (rects.length > 0) map[pg.pageNum] = rects;
  }
  if (Object.keys(map).length === 0) {
    throw new Error("No matches found in the selected pages.");
  }
  return buildRedactedPdf(file, map, style, blurStrength, 2, onProgress);
}

export async function autoRedactSsn(file: File, s: Record<string, any>, p?: ProgressFn) {
  return autoRedactByPattern(
    file,
    /\b\d{3}-?\d{2}-?\d{4}\b/g,
    s.style || "black",
    Number(s.blurStrength ?? 15),
    s.pages || "all",
    p
  );
}

export async function autoRedactCreditCard(file: File, s: Record<string, any>, p?: ProgressFn) {
  return autoRedactByPattern(
    file,
    /\b(?:\d{4}[-\s]?){3}\d{4}\b|\b\d{13,19}\b/g,
    s.style || "black",
    Number(s.blurStrength ?? 15),
    s.pages || "all",
    p
  );
}

export async function autoRedactContact(file: File, s: Record<string, any>, p?: ProgressFn) {
  const patterns: RegExp[] = [];
  if (s.redactEmails !== false) patterns.push(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  if (s.redactPhones !== false) patterns.push(/\+?\d{1,3}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g);
  if (patterns.length === 0) throw new Error("Enable at least one filter.");
  const combined = new RegExp(patterns.map((r) => r.source).join("|"), "g");
  return autoRedactByPattern(file, combined, s.style || "black", Number(s.blurStrength ?? 15), s.pages || "all", p);
}

export async function redactImages(file: File, s: Record<string, any>, p?: ProgressFn) {
  const redactions = (s.redactionAreas as RedactionMap) || {};
  if (Object.keys(redactions).length === 0) {
    throw new Error("No areas marked. Click 'Draw areas' first.");
  }
  return buildRedactedPdf(file, redactions, s.style || "black", Number(s.blurStrength ?? 20), 2, p);
}

export async function searchRedact(file: File, s: Record<string, any>, p?: ProgressFn) {
  const keywords = String(s.keywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  if (keywords.length === 0) throw new Error("Enter at least one keyword.");
  const flags = s.caseSensitive ? "g" : "gi";
  const escaped = keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = s.wholeWord
    ? new RegExp(`\\b(?:${escaped.join("|")})\\b`, flags)
    : new RegExp(`(?:${escaped.join("|")})`, flags);
  return autoRedactByPattern(file, pattern, s.style || "black", Number(s.blurStrength ?? 15), s.pages || "all", p);
}

export async function piiScanner(file: File, _s: Record<string, any>, p?: ProgressFn): Promise<ConvertResult> {
  const { pages } = await extractTextWithPositions(file);
  const patterns: Array<{ name: string; re: RegExp }> = [
    { name: "SSN", re: /\b\d{3}-?\d{2}-?\d{4}\b/g },
    { name: "Credit Card", re: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g },
    { name: "Email", re: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
    { name: "Phone", re: /\+?\d{1,3}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g },
  ];
  const lines: string[] = ["════════ PII Scan Report ════════", "", `File: ${file.name}`, `Pages: ${pages.length}`, ""];
  let totalFindings = 0;
  for (const pg of pages) {
    const text = pg.items.map((it) => it.text).join(" ");
    const pageFindings: string[] = [];
    for (const pat of patterns) {
      const m = text.match(pat.re);
      if (m) {
        pageFindings.push(`  ${pat.name}: ${m.length} match${m.length > 1 ? "es" : ""}`);
        totalFindings += m.length;
      }
    }
    if (pageFindings.length > 0) {
      lines.push(`Page ${pg.pageNum}:`);
      lines.push(...pageFindings);
    }
    p?.((pg.pageNum / pages.length) * 100, `Scanning page ${pg.pageNum}/${pages.length}`);
  }
  lines.push("", `Total findings: ${totalFindings}`, "═══════════════════════════════════");
  return {
    blob: new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }),
    filename: `${baseName(file.name)}-pii-scan.txt`,
  };
}

export async function blurArea(file: File, s: Record<string, any>, p?: ProgressFn) {
  const redactions = (s.redactionAreas as RedactionMap) || {};
  if (Object.keys(redactions).length === 0) {
    throw new Error("No areas marked. Click 'Draw areas' first.");
  }
  return buildRedactedPdf(file, redactions, "blur", Number(s.blurStrength ?? 15), 2, p);
}

export async function whiteout(file: File, s: Record<string, any>, p?: ProgressFn) {
  const redactions = (s.redactionAreas as RedactionMap) || {};
  if (Object.keys(redactions).length === 0) {
    throw new Error("No areas marked. Click 'Draw areas' first.");
  }
  return buildRedactedPdf(
    file, redactions, "custom",
    Number(s.blurStrength ?? 15), 2, p,
    s.customColor || "#FFFFFF",
    false,
    !!s.addBorder
  );
}