"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
  type CSSProperties,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Palette, Check, Info, AlertCircle, Layers, HardDrive,
  Sparkles, FileText, RotateCcw, Type, ChevronLeft, ChevronRight,
  Hash, Eye, Grid3x3, Calendar, FileDigit, ListOrdered,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type Position =
  | "top-left" | "top-center" | "top-right"
  | "middle-left" | "middle-center" | "middle-right"
  | "bottom-left" | "bottom-center" | "bottom-right";

type NumberFormat =
  | "plain"
  | "page-n"
  | "page-n-of-total"
  | "n-slash-total"
  | "n-of-total"
  | "dash-n-dash";

type Parity = "all" | "odd" | "even";

type PageItem = {
  index: number;
  thumbUrl: string | null;
  loading: boolean;
  error: boolean;
  widthPt: number;
  heightPt: number;
};

type FontOption = {
  key: string;
  label: string;
  value: typeof StandardFonts[keyof typeof StandardFonts];
  css: string;
  weight: number;
};

/* ═══════════════════════════════ Constants ═══════════════════════════════ */

const FONTS: FontOption[] = [
  { key: "helvetica",      label: "Helvetica",      value: StandardFonts.Helvetica,      css: "Helvetica, Arial, sans-serif",       weight: 400 },
  { key: "helvetica-bold", label: "Helvetica Bold", value: StandardFonts.HelveticaBold,  css: "Helvetica, Arial, sans-serif",       weight: 700 },
  { key: "times",          label: "Times Bold",     value: StandardFonts.TimesRomanBold, css: "'Times New Roman', Times, serif",    weight: 700 },
  { key: "courier",        label: "Courier Bold",   value: StandardFonts.CourierBold,    css: "'Courier New', Courier, monospace",  weight: 700 },
];

const COLORS = [
  { name: "Gray",   hex: "#6B7280" },
  { name: "Black",  hex: "#111827" },
  { name: "Red",    hex: "#DC2626" },
  { name: "Blue",   hex: "#1D4ED8" },
  { name: "Teal",   hex: "#0F766E" },
  { name: "Purple", hex: "#7C3AED" },
];

const FORMATS: { key: NumberFormat; label: string; sample: string }[] = [
  { key: "plain",           label: "1",           sample: "1" },
  { key: "page-n",          label: "Page 1",      sample: "Page 1" },
  { key: "page-n-of-total", label: "Page 1 of 10",sample: "Page 1 of 10" },
  { key: "n-slash-total",   label: "1 / 10",      sample: "1 / 10" },
  { key: "n-of-total",      label: "1 of 10",     sample: "1 of 10" },
  { key: "dash-n-dash",     label: "– 1 –",       sample: "– 1 –" },
];

const POSITIONS: { value: Position; label: string }[] = [
  { value: "top-left",      label: "Top left" },
  { value: "top-center",    label: "Top center" },
  { value: "top-right",     label: "Top right" },
  { value: "middle-left",   label: "Middle left" },
  { value: "middle-center", label: "Middle center" },
  { value: "middle-right",  label: "Middle right" },
  { value: "bottom-left",   label: "Bottom left" },
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right",  label: "Bottom right" },
];

const PRESETS: {
  key: string; label: string;
  format: NumberFormat; position: Position;
  fontSize: number; colorHex: string; fontKey: string;
}[] = [
  { key: "classic", label: "Classic", format: "page-n-of-total", position: "bottom-center", fontSize: 11, colorHex: "#111827", fontKey: "helvetica" },
  { key: "minimal", label: "Minimal", format: "plain",           position: "bottom-right",  fontSize: 10, colorHex: "#6B7280", fontKey: "helvetica" },
  { key: "bold",    label: "Bold",    format: "n-slash-total",   position: "bottom-center", fontSize: 14, colorHex: "#1D4ED8", fontKey: "helvetica-bold" },
  { key: "elegant", label: "Elegant", format: "dash-n-dash",     position: "bottom-center", fontSize: 11, colorHex: "#0F766E", fontKey: "times" },
];

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  const v = /^[0-9a-fA-F]{6}$/.test(h) ? h : "6B7280";
  return {
    r: parseInt(v.slice(0, 2), 16) / 255,
    g: parseInt(v.slice(2, 4), 16) / 255,
    b: parseInt(v.slice(4, 6), 16) / 255,
  };
}

function formatPageNumber(n: number, total: number, fmt: NumberFormat): string {
  switch (fmt) {
    case "plain":           return `${n}`;
    case "page-n":          return `Page ${n}`;
    case "page-n-of-total": return `Page ${n} of ${total}`;
    case "n-slash-total":   return `${n} / ${total}`;
    case "n-of-total":      return `${n} of ${total}`;
    case "dash-n-dash":     return `– ${n} –`;
  }
}

function computePdfXY(
  pos: Position,
  pageW: number, pageH: number,
  textW: number, ascent: number,
  margin: number
): { x: number; y: number } {
  let x = margin;
  if (pos.endsWith("center")) x = (pageW - textW) / 2;
  else if (pos.endsWith("right")) x = pageW - textW - margin;

  let y = margin;
  if (pos.startsWith("top")) y = pageH - margin - ascent;
  else if (pos.startsWith("middle")) y = pageH / 2 - ascent / 2;

  return { x, y };
}

function getPreviewStyle(pos: Position, marginPx: number): CSSProperties {
  const style: CSSProperties = {
    position: "absolute",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    userSelect: "none",
    lineHeight: 1,
  };

  if (pos.startsWith("top"))         style.top = marginPx;
  else if (pos.startsWith("middle")) style.top = "50%";
  else                               style.bottom = marginPx;

  if (pos.endsWith("left"))         style.left = marginPx;
  else if (pos.endsWith("center"))  style.left = "50%";
  else                              style.right = marginPx;

  const cx = pos.endsWith("center");
  const cy = pos.startsWith("middle");
  if (cx && cy) style.transform = "translate(-50%, -50%)";
  else if (cx)  style.transform = "translateX(-50%)";
  else if (cy)  style.transform = "translateY(-50%)";

  return style;
}

async function renderThumb(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNum: number
): Promise<{ url: string | null; widthPt: number; heightPt: number }> {
  try {
    const page = await pdf.getPage(pageNum);
    const vp1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: 0.4 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return { url: null, widthPt: vp1.width, heightPt: vp1.height };
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.75);
    canvas.width = 0;
    canvas.height = 0;
    return { url, widthPt: vp1.width, heightPt: vp1.height };
  } catch {
    return { url: null, widthPt: 0, heightPt: 0 };
  }
}

/* ═══════════════════════════════ Preview component ═══════════════════════════════ */

const NumberPreview = memo(function NumberPreview({
  thumbUrl, pageW, pageH, displayText, position, fontSize, margin,
  colorHex, fontCss, fontWeight,
}: {
  thumbUrl: string | null;
  pageW: number;
  pageH: number;
  displayText: string | null;
  position: Position;
  fontSize: number;
  margin: number;
  colorHex: string;
  fontCss: string;
  fontWeight: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, x: 0, y: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || pageW <= 0 || pageH <= 0) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const aspect = pageW / pageH;
      const cAspect = rect.width / rect.height;
      let w: number, h: number, x: number, y: number;
      if (aspect > cAspect) {
        w = rect.width;
        h = rect.width / aspect;
        x = 0;
        y = (rect.height - h) / 2;
      } else {
        h = rect.height;
        w = rect.height * aspect;
        x = (rect.width - w) / 2;
        y = 0;
      }
      setBox({ w, h, x, y });
    };

    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [pageW, pageH]);

  const scale = box.w > 0 ? box.w / pageW : 0;
  const fontPx = fontSize * scale;
  const marginPx = margin * scale;

  return (
    <div
      ref={containerRef}
      className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-border bg-card"
    >
      {thumbUrl ? (
        <img
          src={thumbUrl}
          alt="Preview"
          className="absolute inset-0 h-full w-full object-contain"
          draggable={false}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      )}

      {box.w > 0 && displayText && (
        <div
          style={{
            position: "absolute",
            left: box.x,
            top: box.y,
            width: box.w,
            height: box.h,
          }}
        >
          <span
            style={{
              ...getPreviewStyle(position, marginPx),
              fontSize: `${fontPx}px`,
              fontFamily: fontCss,
              fontWeight,
              color: colorHex,
            }}
          >
            {displayText}
          </span>
        </div>
      )}
    </div>
  );
});

/* ═══════════════════════════════ Page Thumb with number badge ═══════════════════════════════ */

const PageThumb = memo(function PageThumb({
  page, pageNumber, isPreview, disabled, onPreview,
}: {
  page: PageItem;
  pageNumber: number | undefined;
  isPreview: boolean;
  disabled: boolean;
  onPreview: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPreview}
      disabled={disabled}
      className={cn(
        "group relative block w-full aspect-[3/4] overflow-hidden rounded-lg border-2 bg-card transition-all disabled:opacity-60",
        isPreview
          ? "border-brand-teal ring-2 ring-brand-teal/30 shadow-sm"
          : "border-border hover:border-primary/50 hover:shadow-sm"
      )}
      aria-label={`Page ${page.index + 1}${pageNumber !== undefined ? ` — number ${pageNumber}` : " — skipped"}`}
      title={pageNumber !== undefined ? `This page will show #${pageNumber}` : "This page will be skipped"}
    >
      {page.thumbUrl ? (
        <img src={page.thumbUrl} alt="" draggable={false} className="h-full w-full object-contain" />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          {page.error
            ? <AlertCircle className="h-3.5 w-3.5 text-destructive" />
            : <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        </div>
      )}

      {/* Page number badge (or skipped indicator) */}
      <span
        className={cn(
          "absolute left-1 top-1 flex items-center gap-0.5 rounded px-1 py-0.5 text-[9px] font-bold shadow-sm",
          pageNumber !== undefined
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        )}
      >
        {pageNumber !== undefined ? (
          <>#{pageNumber}</>
        ) : (
          <>
            <X className="h-2.5 w-2.5" /> skip
          </>
        )}
      </span>

      {isPreview && (
        <span className="absolute right-1 top-1 rounded bg-brand-teal px-1 py-0.5 text-[9px] font-bold text-white shadow-sm">
          <Eye className="mr-0.5 inline h-2.5 w-2.5" /> view
        </span>
      )}
    </button>
  );
});

/* ═══════════════════════════════ Stat Card ═══════════════════════════════ */

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card p-3 shadow-sm">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft-blue text-brand-blue [&>svg]:h-4 [&>svg]:w-4">
        {icon}
      </div>
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground sm:text-[11px]">{label}</span>
      <span className="text-sm font-bold text-foreground">{value}</span>
    </div>
  );
}

/* ═══════════════════════════════ Main ═══════════════════════════════ */

export function AddPageNumbersTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);

  const [position, setPosition] = useState<Position>("bottom-center");
  const [format, setFormat] = useState<NumberFormat>("page-n-of-total");
  const [fontKey, setFontKey] = useState("helvetica");
  const [fontSize, setFontSize] = useState(11);
  const [colorHex, setColorHex] = useState("#111827");
  const [margin, setMargin] = useState(30);
  const [startNumber, setStartNumber] = useState(1);
  const [skipFirst, setSkipFirst] = useState(0);
  const [parity, setParity] = useState<Parity>("all");

  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const urlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const selectedFont = useMemo(
    () => FONTS.find((f) => f.key === fontKey) ?? FONTS[0],
    [fontKey]
  );

  /* ────────────── File loading ────────────── */
  const loadFile = useCallback(async (f: File) => {
    if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      return;
    }
    setFile(f);
    setPages([]);
    setPreviewIndex(0);
    setError(null);
    setDownloadUrl(null);
    setOutputSize(0);
    setThumbsLoading(true);

    try {
      const buf = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const n = pdf.numPages;

      setPages(Array.from({ length: n }, (_, i) => ({
        index: i, thumbUrl: null, loading: true, error: false, widthPt: 0, heightPt: 0,
      })));

      for (let i = 0; i < n; i += 4) {
        const batch: Promise<void>[] = [];
        for (let j = i; j < Math.min(i + 4, n); j++) {
          batch.push(
            renderThumb(pdf, j + 1).then((res) => {
              setPages((prev) =>
                prev.map((p) =>
                  p.index === j
                    ? { ...p, thumbUrl: res.url, widthPt: res.widthPt, heightPt: res.heightPt, loading: false, error: !res.url }
                    : p
                )
              );
            })
          );
        }
        await Promise.all(batch);
        await new Promise((r) => setTimeout(r, 0));
      }
      await pdf.cleanup();;
    } catch (e) {
      console.error(e);
      setError("Couldn't read this PDF — it may be encrypted or corrupted.");
    } finally {
      setThumbsLoading(false);
    }
  }, []);

  const onDropZone = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) loadFile(f);
  }, [loadFile]);

  const isFileDrag = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes("Files");

  /* ────────────── Compute per-page numbers ────────────── */
  const pageNumbers = useMemo(() => {
    const map = new Map<number, number>();
    let counter = startNumber - 1;
    for (let i = 0; i < pages.length; i++) {
      if (i < skipFirst) continue;
      if (parity === "odd" && i % 2 !== 0) continue;
      if (parity === "even" && i % 2 !== 1) continue;
      counter++;
      map.set(i, counter);
    }
    return map;
  }, [pages.length, skipFirst, parity, startNumber]);

  const numberedCount = pageNumbers.size;

  /* ────────────── Preset apply ────────────── */
  const applyPreset = (p: typeof PRESETS[number]) => {
    setFormat(p.format);
    setPosition(p.position);
    setFontSize(p.fontSize);
    setColorHex(p.colorHex);
    setFontKey(p.fontKey);
  };

  /* ────────────── Live preview text ────────────── */
  const previewPage = pages[previewIndex];
  const previewWidthPt = previewPage?.widthPt ?? 0;
  const previewHeightPt = previewPage?.heightPt ?? 0;
  const previewNumber = pageNumbers.get(previewIndex);
  const previewDisplayText = previewNumber !== undefined
    ? formatPageNumber(previewNumber, pages.length, format)
    : null;

  /* ────────────── Save ────────────── */
  const processPdf = async () => {
    if (!file || numberedCount === 0 || isSaving) return;
    setIsSaving(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const font = await pdf.embedFont(selectedFont.value);
      const c = hexToRgb01(colorHex);
      const colorRgb = rgb(c.r, c.g, c.b);

      const pdfPages = pdf.getPages();
      pdfPages.forEach((page, i) => {
        const num = pageNumbers.get(i);
        if (num === undefined) return;

        const { width, height } = page.getSize();
        const text = formatPageNumber(num, pdfPages.length, format);
        const textW = font.widthOfTextAtSize(text, fontSize);
        const ascent = font.heightAtSize(fontSize, { descender: false });

        const { x, y } = computePdfXY(position, width, height, textW, ascent, margin);

        page.drawText(text, {
          x, y,
          size: fontSize,
          font,
          color: colorRgb,
        });
      });

      const bytes = await pdf.save();
      const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      setOutputSize(blob.size);
      setDownloadUrl(url);
    } catch (e) {
      console.error(e);
      setError("Couldn't add page numbers. The file may be encrypted or corrupted.");
    } finally {
      setIsSaving(false);
    }
  };

  /* ────────────── Reset ────────────── */
  const reset = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setFile(null);
    setPages([]);
    setDownloadUrl(null);
    setOutputSize(0);
    setError(null);
    setPreviewIndex(0);
  };

  const canApply = !!file && numberedCount > 0 && !isSaving;

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (downloadUrl) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">Page numbers added!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {numberedCount} page{numberedCount !== 1 && "s"} numbered
            {skipFirst > 0 && ` · first ${skipFirst} skipped`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Hash />} label="Numbered" value={String(numberedCount)} />
          <StatCard icon={<FileDigit />} label="Total" value={String(pages.length)} />
          <StatCard icon={<HardDrive />} label="Size" value={formatSize(outputSize)} />
        </div>

        <a
          href={downloadUrl}
          download={`numbered-${file?.name || "document.pdf"}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 sm:py-4 sm:text-lg"
        >
          <ArrowDown className="h-5 w-5" /> Download numbered PDF
        </a>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Add numbers to another PDF
        </button>

        <p className="text-center text-xs text-muted-foreground">
          🔒 Files are processed locally in your browser — nothing is uploaded.
        </p>
      </div>
    );
  }

  /* ═══════════════════════════════ EMPTY / DROPZONE ═══════════════════════════════ */
  if (!file) {
    return (
      <div className="space-y-4">
        <div
          onDragOver={(e) => { if (isFileDrag(e)) { e.preventDefault(); setIsDragging(true); } }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={onDropZone}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 transition-all sm:p-10",
            isDragging
              ? "scale-[1.01] border-primary bg-primary/5 shadow-md"
              : "border-border bg-muted/40 hover:bg-accent/40"
          )}
        >
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              if (e.target.files?.[0]) loadFile(e.target.files[0]);
              e.target.value = "";
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Upload PDF"
          />
          <div className={cn(
            "mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-all sm:h-14 sm:w-14",
            isDragging ? "bg-primary/10 text-primary" : "bg-brand-soft-blue text-brand-blue"
          )}>
            <UploadCloud className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <p className="text-center text-base font-semibold text-foreground sm:text-lg">
            Click or drag a PDF here
          </p>
          <p className="mt-1 text-center text-xs text-muted-foreground sm:text-sm">
            Number pages with 9 positions, 6 formats, custom colors, and live preview
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-xs text-destructive sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ═══════════════════════════════ CONFIG VIEW ═══════════════════════════════ */
  return (
    <div className="space-y-4">
      {/* File card */}
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-2.5 shadow-sm sm:gap-3 sm:p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive sm:h-10 sm:w-10">
          <File className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
          <p className="text-[11px] text-muted-foreground sm:text-xs">
            {formatSize(file.size)}
            {pages.length > 0 && ` · ${pages.length} page${pages.length !== 1 ? "s" : ""}`}
            {numberedCount > 0 && (
              <span className="ml-1 font-medium text-brand-teal">· {numberedCount} to number</span>
            )}
          </p>
        </div>
        <button
          onClick={reset}
          disabled={isSaving}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-xs text-destructive sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Two-column: controls + preview */}
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* LEFT: controls */}
        <div className="space-y-3">
          {/* Presets */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => {
                const active = format === p.format && position === p.position && fontSize === p.fontSize && colorHex === p.colorHex && fontKey === p.fontKey;
                return (
                  <button
                    key={p.key}
                    onClick={() => applyPreset(p)}
                    disabled={isSaving}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-all sm:text-xs",
                      active
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <p className="mb-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">Number format</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {FORMATS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFormat(f.key)}
                  disabled={isSaving}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-lg border px-2 py-1.5 transition-all",
                    format === f.key
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  <span className="text-[10px] font-semibold sm:text-xs">{f.label}</span>
                  <span className="text-[9px] text-muted-foreground/70 sm:text-[10px]">{f.sample}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Appearance */}
          <div className="space-y-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div>
              <p className="mb-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">Font</p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {FONTS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFontKey(f.key)}
                    disabled={isSaving}
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-[10px] font-medium transition-all sm:text-xs",
                      fontKey === f.key
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                    style={{ fontFamily: f.css, fontWeight: f.weight }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">Color</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setColorHex(c.hex)}
                    disabled={isSaving}
                    title={c.name}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition-all",
                      colorHex.toLowerCase() === c.hex.toLowerCase()
                        ? "scale-110 border-foreground shadow-md ring-2 ring-primary/40"
                        : "border-border hover:scale-105"
                    )}
                    style={{ backgroundColor: c.hex }}
                    aria-label={`Use ${c.name}`}
                  />
                ))}
                <div className="ml-auto flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    disabled={isSaving}
                    className="h-7 w-9 cursor-pointer rounded border border-border bg-card disabled:opacity-50"
                    aria-label="Custom color"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                <label className="flex items-center gap-1 font-medium text-muted-foreground">
                  <Type className="h-3 w-3" /> Size
                </label>
                <span className="font-bold text-foreground">{fontSize}pt</span>
              </div>
              <input
                type="range" min={8} max={48} step={1}
                value={fontSize}
                onChange={(e) => setFontSize(+e.target.value)}
                disabled={isSaving}
                className="w-full accent-primary"
              />
            </div>
          </div>

          {/* Position */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
                <Grid3x3 className="h-3.5 w-3.5" /> Position
              </p>
              <span className="text-[10px] font-medium text-muted-foreground">
                {POSITIONS.find((p) => p.value === position)?.label}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-lg border-2 border-border bg-white p-1">
              {POSITIONS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPosition(p.value)}
                  disabled={isSaving}
                  className={cn(
                    "flex h-7 items-center justify-center rounded text-[10px] font-bold transition-all",
                    position === p.value
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground/40 hover:bg-muted/60 hover:text-muted-foreground"
                  )}
                  aria-label={p.label}
                  aria-pressed={position === p.value}
                >
                  1
                </button>
              ))}
            </div>

            <div className="mt-2.5">
              <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                <label className="font-medium text-muted-foreground">Margin from edge</label>
                <span className="font-bold text-foreground">{margin}pt</span>
              </div>
              <input
                type="range" min={5} max={80} step={1}
                value={margin}
                onChange={(e) => setMargin(+e.target.value)}
                disabled={isSaving}
                className="w-full accent-primary"
              />
            </div>
          </div>

          {/* Numbering logic */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
              <ListOrdered className="h-3.5 w-3.5" /> Numbering
            </p>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-medium text-muted-foreground sm:text-xs">
                  Start at
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={startNumber}
                  onChange={(e) => setStartNumber(Math.max(0, parseInt(e.target.value) || 0))}
                  disabled={isSaving}
                  className="w-full rounded-lg border border-input bg-card px-2.5 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-medium text-muted-foreground sm:text-xs">
                  Skip first N
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={skipFirst}
                  onChange={(e) => setSkipFirst(Math.max(0, parseInt(e.target.value) || 0))}
                  disabled={isSaving}
                  className="w-full rounded-lg border border-input bg-card px-2.5 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="mt-2.5">
              <p className="mb-1.5 text-[10px] font-medium text-muted-foreground sm:text-xs">Apply to</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(["all", "odd", "even"] as Parity[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setParity(p)}
                    disabled={isSaving}
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-[10px] font-medium capitalize transition-all sm:text-xs",
                      parity === p
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {p === "all" ? "All pages" : p === "odd" ? "Odd only" : "Even only"}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-accent/40 px-2.5 py-1.5 text-[10px] text-muted-foreground sm:text-xs">
              <Info className="mt-0.5 h-3 w-3 shrink-0 text-brand-blue" />
              <span>
                <strong className="font-semibold text-foreground">{numberedCount}</strong> of{" "}
                <strong className="font-semibold text-foreground">{pages.length}</strong> pages will be numbered
                {numberedCount > 0 && (
                  <> · range: <span className="font-mono">#{pageNumbers.get(pages.findIndex((p) => pageNumbers.has(p.index))!) ?? startNumber}</span></>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: Live preview */}
        <div className="space-y-2 lg:sticky lg:top-4 lg:self-start">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
              <Eye className="h-3.5 w-3.5" /> Live preview
            </p>
            {pages.length > 1 && (
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => setPreviewIndex((i) => Math.max(0, i - 1))}
                  disabled={previewIndex === 0}
                  className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[42px] text-center text-[10px] font-semibold text-foreground">
                  {previewIndex + 1} / {pages.length}
                </span>
                <button
                  onClick={() => setPreviewIndex((i) => Math.min(pages.length - 1, i + 1))}
                  disabled={previewIndex === pages.length - 1}
                  className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <NumberPreview
            thumbUrl={previewPage?.thumbUrl ?? null}
            pageW={previewWidthPt}
            pageH={previewHeightPt}
            displayText={previewDisplayText}
            position={position}
            fontSize={fontSize}
            margin={margin}
            colorHex={colorHex}
            fontCss={selectedFont.css}
            fontWeight={selectedFont.weight}
          />

          <p className="text-center text-[10px] text-muted-foreground">
            {previewDisplayText
              ? "Matches downloaded PDF exactly"
              : previewNumber === undefined && previewIndex < skipFirst
                ? `Skipped — first ${skipFirst} pages have no number`
                : "Skipped by parity filter"}
          </p>
        </div>
      </div>

      {/* Page thumbnails with numbers */}
      <div className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
          Each page's new number — click to preview
        </p>
        <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-border bg-muted/30 p-2 sm:grid-cols-6 sm:gap-2 sm:p-3 md:grid-cols-8">
          {pages.map((p) => (
            <PageThumb
              key={p.index}
              page={p}
              pageNumber={pageNumbers.get(p.index)}
              isPreview={previewIndex === p.index}
              disabled={isSaving}
              onPreview={() => setPreviewIndex(p.index)}
            />
          ))}
        </div>
        {thumbsLoading && (
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" /> Loading page previews…
          </p>
        )}
      </div>

      {/* Saving indicator */}
      {isSaving && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Adding numbers to {numberedCount} page{numberedCount !== 1 && "s"}…</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      )}

      {/* Apply button */}
      <button
        onClick={processPdf}
        disabled={!canApply}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
      >
        {isSaving ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Adding…</>
        ) : numberedCount === 0 ? (
          <><Info className="h-5 w-5" /> No pages to number — check skip / parity</>
        ) : (
          <><Sparkles className="h-5 w-5" /> Add numbers to {numberedCount} page{numberedCount !== 1 && "s"}</>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}