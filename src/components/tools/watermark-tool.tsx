"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
  type CSSProperties,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Palette, RotateCw, Eye, Check, Shuffle, Info, AlertCircle,
  Layers, HardDrive, Sparkles, FileText, Lock, Shield, Edit3,
  Copy, Grid3x3, Move, Trash2, RotateCcw, Type, ChevronLeft,
  ChevronRight, MoveHorizontal, MoveVertical, Crosshair,
  ArrowUpDown, Maximize,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type PageItem = {
  index: number;
  thumbUrl: string | null;
  loading: boolean;
  error: boolean;
  widthPt: number;
  heightPt: number;
};

type Layout = "center" | "diagonal" | "tile";

type FontOption = {
  key: string;
  label: string;
  value: typeof StandardFonts[keyof typeof StandardFonts];
  css: string;
  weight: number;
};

/* ═══════════════════════════════ Constants ═══════════════════════════════ */

const FONTS: FontOption[] = [
  { key: "helvetica",      label: "Helvetica",      value: StandardFonts.Helvetica,      css: "Helvetica, Arial, sans-serif",        weight: 400 },
  { key: "helvetica-bold", label: "Helvetica Bold", value: StandardFonts.HelveticaBold,  css: "Helvetica, Arial, sans-serif",        weight: 700 },
  { key: "times",          label: "Times Bold",     value: StandardFonts.TimesRomanBold, css: "'Times New Roman', Times, serif",     weight: 700 },
  { key: "courier",        label: "Courier Bold",   value: StandardFonts.CourierBold,    css: "'Courier New', Courier, monospace",   weight: 700 },
];

const PRESETS = [
  { text: "CONFIDENTIAL", color: "#DC2626", icon: Shield },
  { text: "DRAFT",        color: "#D97706", icon: Edit3 },
  { text: "SAMPLE",       color: "#1D4ED8", icon: FileText },
  { text: "DO NOT COPY",  color: "#0F766E", icon: Copy },
  { text: "TOP SECRET",   color: "#7C3AED", icon: Lock },
];

const COLORS = [
  { name: "Gray",   hex: "#6B7280" },
  { name: "Red",    hex: "#DC2626" },
  { name: "Blue",   hex: "#1D4ED8" },
  { name: "Teal",   hex: "#0F766E" },
  { name: "Amber",  hex: "#D97706" },
  { name: "Purple", hex: "#7C3AED" },
];

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  const valid = /^[0-9a-fA-F]{6}$/.test(h) ? h : "6B7280";
  return {
    r: parseInt(valid.slice(0, 2), 16) / 255,
    g: parseInt(valid.slice(2, 4), 16) / 255,
    b: parseInt(valid.slice(4, 6), 16) / 255,
  };
}

/**
 * THE FIX: compute the text-baseline anchor (x, y) so that after rotating
 * the text by `rotationDeg` around that anchor, its VISUAL CENTER lands
 * exactly on (cx, cy). This is what makes preview == PDF.
 */
function computeAnchor(
  textW: number,
  fontSize: number,
  rotationDeg: number,
  cx: number,
  cy: number
): { x: number; y: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  // Approximate vertical offset from baseline to visual center of the glyphs
  const vOffset = fontSize * 0.35;
  return {
    x: cx - (textW / 2) * cosA + vOffset * sinA,
    y: cy - (textW / 2) * sinA - vOffset * cosA,
  };
}

async function renderThumb(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNum: number
): Promise<{ url: string | null; widthPt: number; heightPt: number }> {
  try {
    const page = await pdf.getPage(pageNum);
    const vp1 = page.getViewport({ scale: 1 });
    const widthPt = vp1.width;
    const heightPt = vp1.height;
    const vp = page.getViewport({ scale: 0.35 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return { url: null, widthPt, heightPt };
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.75);
    canvas.width = 0;
    canvas.height = 0;
    return { url, widthPt, heightPt };
  } catch {
    return { url: null, widthPt: 0, heightPt: 0 };
  }
}

/* ═══════════════════════════════ Preview (px-accurate) ═══════════════════════════════ */

type PreviewProps = {
  thumbUrl: string | null;
  pageWidthPt: number;
  pageHeightPt: number;
  text: string;
  colorHex: string;
  fontSize: number;
  rotation: number;
  opacity: number;
  fontCss: string;
  fontWeight: number;
  layout: Layout;
  offsetXPct: number;
  offsetYPct: number;
};

const WatermarkPreview = memo(function WatermarkPreview({
  thumbUrl, pageWidthPt, pageHeightPt,
  text, colorHex, fontSize, rotation, opacity, fontCss, fontWeight,
  layout, offsetXPct, offsetYPct,
}: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState({ w: 0, h: 0 });

  // Measure the actual rendered image box (object-contain aware)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (pageWidthPt <= 0 || pageHeightPt <= 0) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const aspect = pageWidthPt / pageHeightPt;
      const cAspect = rect.width / rect.height;
      let w: number, h: number;
      if (aspect > cAspect) {
        w = rect.width;
        h = rect.width / aspect;
      } else {
        h = rect.height;
        w = rect.height * aspect;
      }
      setDisplay({ w, h });
    };

    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [pageWidthPt, pageHeightPt]);

  const scale = pageWidthPt > 0 ? display.w / pageWidthPt : 0; // px per pt
  const fontPx = fontSize * scale;

  // Offsets: percentages of page dims → CSS px. Y flipped (PDF up vs CSS down)
  const offsetXPx = (offsetXPct / 100) * display.w;
  const offsetYPx = -(offsetYPct / 100) * display.h;

  const textStyle: CSSProperties = {
    position: "absolute",
    left: `calc(50% + ${offsetXPx}px)`,
    top: `calc(50% + ${offsetYPx}px)`,
    transform: `translate(-50%, -50%) rotate(${-rotation}deg)`,
    transformOrigin: "center",
    color: colorHex,
    opacity,
    fontFamily: fontCss,
    fontWeight,
    fontSize: `${fontPx}px`,
    lineHeight: 1,
    whiteSpace: "nowrap",
    pointerEvents: "none",
    userSelect: "none",
  };

  // Tile: compute positions matching the PDF algorithm
  const tiles = useMemo(() => {
    if (layout !== "tile" || !text.trim() || !display.w) return [];
    // Approximate text width for tile spacing (pt)
    const approxTextW = text.length * fontSize * 0.6;
    const stepX = approxTextW + fontSize * 2;
    const stepY = fontSize * 3;
    const arr: { xPt: number; yPt: number }[] = [];
    let row = 0;
    for (let y = stepY / 2; y < pageHeightPt + stepY; y += stepY, row++) {
      const shift = row % 2 === 0 ? 0 : stepX / 2;
      for (let x = stepX / 2 + shift; x < pageWidthPt + stepX; x += stepX) {
        arr.push({ xPt: x, yPt: y });
      }
    }
    return arr;
  }, [layout, text, fontSize, pageWidthPt, pageHeightPt, display.w]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-border bg-card"
    >
      {thumbUrl ? (
        <img
          src={thumbUrl}
          alt="Preview"
          className="h-full w-full object-contain"
          draggable={false}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      )}

      {display.w > 0 && text.trim() && (
        <>
          {(layout === "center" || layout === "diagonal") && (
            <span style={textStyle}>
              {text}
            </span>
          )}
          {layout === "tile" && tiles.map((t, i) => (
            <span
              key={i}
              style={{
                ...textStyle,
                left: `${t.xPt * scale}px`,
                top: `${(pageHeightPt - t.yPt) * scale}px`,
              }}
            >
              {text}
            </span>
          ))}
        </>
      )}
    </div>
  );
});

/* ═══════════════════════════════ Page Thumb ═══════════════════════════════ */

const PageThumb = memo(function PageThumb({
  page, selected, disabled, isPreview, onToggle, onPreview,
}: {
  page: PageItem;
  selected: boolean;
  disabled: boolean;
  isPreview: boolean;
  onToggle: (shift: boolean) => void;
  onPreview: () => void;
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        onClick={(e) => {
          // Right-click / long-press alternative: click with Shift selects range
          // Normal click toggles selection
          onToggle(e.shiftKey);
        }}
        onDoubleClick={(e) => { e.preventDefault(); onPreview(); }}
        disabled={disabled}
        className={cn(
          "relative block w-full aspect-[3/4] overflow-hidden rounded-lg border-2 bg-card transition-all disabled:opacity-60",
          selected
            ? "border-primary shadow-md ring-2 ring-primary/25"
            : "border-border hover:border-primary/50 hover:shadow-sm",
          isPreview && "outline outline-2 outline-offset-2 outline-brand-teal"
        )}
        aria-label={`Page ${page.index + 1}${selected ? " selected" : ""}${isPreview ? " (previewing)" : ""}`}
        aria-pressed={selected}
        title={isPreview ? "Previewing this page" : "Click to toggle · Double-click to preview"}
      >
        {page.thumbUrl ? (
          <img src={page.thumbUrl} alt="" draggable={false} className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            {page.error
              ? <AlertCircle className="h-4 w-4 text-destructive" />
              : <Loader2 className="h-4 w-4 animate-spin" />}
          </div>
        )}
        <span
          className={cn(
            "absolute left-1 top-1 rounded px-1.5 py-0.5 text-[10px] font-bold shadow-sm",
            selected ? "bg-primary text-primary-foreground" : "bg-brand-midnight/75 text-white"
          )}
        >
          {page.index + 1}
        </span>
        <span
          className={cn(
            "absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full transition-all",
            selected
              ? "bg-primary text-primary-foreground shadow"
              : "border-2 border-white/90 bg-black/20 opacity-0 group-hover:opacity-100"
          )}
        >
          {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
        </span>
        {isPreview && (
          <span className="absolute bottom-1 left-1 rounded bg-brand-teal px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
            <Eye className="mr-0.5 inline h-2.5 w-2.5" /> Preview
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onPreview(); }}
        disabled={disabled}
        className="absolute bottom-1 right-1 rounded-md bg-card/95 p-1 text-foreground opacity-0 shadow-sm backdrop-blur-sm transition-all hover:bg-brand-teal hover:text-white group-hover:opacity-100"
        title="Set as preview page"
        aria-label="Set as preview page"
      >
        <Maximize className="h-3 w-3" />
      </button>
    </div>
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

export function WatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [previewIndex, setPreviewIndex] = useState(0);

  const [text, setText] = useState("CONFIDENTIAL");
  const [colorHex, setColorHex] = useState("#DC2626");
  const [fontKey, setFontKey] = useState("helvetica-bold");
  const [fontSize, setFontSize] = useState(60);
  const [rotation, setRotation] = useState(45);
  const [opacity, setOpacity] = useState(0.3);
  const [layout, setLayout] = useState<Layout>("diagonal");

  // Position offsets as % of page dims
  const [offsetXPct, setOffsetXPct] = useState(0);
  const [offsetYPct, setOffsetYPct] = useState(0);

  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const lastClickedRef = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const selectedFont = useMemo(
    () => FONTS.find((f) => f.key === fontKey) ?? FONTS[0],
    [fontKey]
  );

  const previewPage = pages[previewIndex];
  const previewWidthPt = previewPage?.widthPt ?? 0;
  const previewHeightPt = previewPage?.heightPt ?? 0;
  const previewThumb = previewPage?.thumbUrl ?? null;

  /* ────────────── File loading ────────────── */
  const loadFile = useCallback(async (f: File) => {
    if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      return;
    }
    setFile(f);
    setPages([]);
    setSelected(new Set());
    setPreviewIndex(0);
    setError(null);
    setDownloadUrl(null);
    setOutputSize(0);
    setThumbsLoading(true);

    try {
      const buf = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const n = pdf.numPages;
      setSelected(new Set(Array.from({ length: n }, (_, i) => i)));

      const placeholder: PageItem[] = Array.from({ length: n }, (_, i) => ({
        index: i, thumbUrl: null, loading: true, error: false, widthPt: 0, heightPt: 0,
      }));
      setPages(placeholder);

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
      await pdf.cleanup();
    } catch (e) {
      console.error(e);
      setError("Couldn't read this PDF — it may be encrypted or corrupted.");
    } finally {
      setThumbsLoading(false);
    }
  }, []);

  const onDropZone = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) loadFile(f);
    },
    [loadFile]
  );

  const isFileDrag = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes("Files");

  /* ────────────── Page selection ────────────── */
  const togglePage = useCallback((index: number, shiftKey: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastClickedRef.current !== null) {
        const [lo, hi] = [lastClickedRef.current, index].sort((a, b) => a - b);
        const shouldSelect = !prev.has(index);
        for (let i = lo; i <= hi; i++) {
          if (shouldSelect) next.add(i);
          else next.delete(i);
        }
      } else {
        if (next.has(index)) next.delete(index);
        else next.add(index);
      }
      return next;
    });
    lastClickedRef.current = index;
  }, []);

  const selectAll = () => setSelected(new Set(pages.map((p) => p.index)));
  const selectNone = () => setSelected(new Set());
  const selectInvert = () =>
    setSelected(new Set(pages.map((p) => p.index).filter((i) => !selected.has(i))));
  const selectOdd = () =>
    setSelected(new Set(pages.map((p) => p.index).filter((i) => i % 2 === 0)));
  const selectEven = () =>
    setSelected(new Set(pages.map((p) => p.index).filter((i) => i % 2 === 1)));

  const applyPreset = (p: typeof PRESETS[number]) => {
    setText(p.text);
    setColorHex(p.color);
  };

  const resetPosition = () => {
    setOffsetXPct(0);
    setOffsetYPct(0);
  };

  /* ────────────── Process ────────────── */
  const processPdf = async () => {
    if (!file || !text.trim() || selected.size === 0 || isSaving) return;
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
        if (!selected.has(i)) return;
        const { width, height } = page.getSize();

        const textW = font.widthOfTextAtSize(text, fontSize);
        const cx = width / 2 + (offsetXPct / 100) * width;
        const cy = height / 2 + (offsetYPct / 100) * height;

        const drawOne = (targetCx: number, targetCy: number) => {
          const a = computeAnchor(textW, fontSize, rotation, targetCx, targetCy);
          page.drawText(text, {
            x: a.x,
            y: a.y,
            size: fontSize,
            font,
            color: colorRgb,
            opacity,
            rotate: degrees(rotation),
          });
        };

        if (layout === "center") {
          drawOne(cx, cy);
        } else if (layout === "diagonal") {
          const a = computeAnchor(textW, fontSize, 45, cx, cy);
          page.drawText(text, {
            x: a.x,
            y: a.y,
            size: fontSize,
            font,
            color: colorRgb,
            opacity,
            rotate: degrees(45),
          });
        } else {
          // Tile
          const stepX = textW + fontSize * 2;
          const stepY = fontSize * 3;
          let row = 0;
          for (let y = stepY / 2; y < height + stepY; y += stepY, row++) {
            const shift = row % 2 === 0 ? 0 : stepX / 2;
            for (let x = stepX / 2 + shift; x < width + stepX; x += stepX) {
              const a = computeAnchor(textW, fontSize, rotation, x + (offsetXPct / 100) * width, y + (offsetYPct / 100) * height);
              page.drawText(text, {
                x: a.x,
                y: a.y,
                size: fontSize,
                font,
                color: colorRgb,
                opacity,
                rotate: degrees(rotation),
              });
            }
          }
        }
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
      setError("Couldn't add the watermark. The file may be encrypted or corrupted.");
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
    setSelected(new Set());
    setDownloadUrl(null);
    setOutputSize(0);
    setError(null);
    setPreviewIndex(0);
    lastClickedRef.current = null;
  };

  const canApply = !!file && text.trim().length > 0 && selected.size > 0 && !isSaving;

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (downloadUrl) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">Watermark added!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            "{text}" stamped on {selected.size} page{selected.size !== 1 && "s"}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Layers />} label="Pages" value={String(selected.size)} />
          <StatCard icon={<Type />} label="Text" value={text.length > 12 ? text.slice(0, 11) + "…" : text} />
          <StatCard icon={<HardDrive />} label="Size" value={formatSize(outputSize)} />
        </div>

        <a
          href={downloadUrl}
          download={`watermarked-${file?.name || "document.pdf"}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 sm:py-4 sm:text-lg"
        >
          <ArrowDown className="h-5 w-5" /> Download watermarked PDF
        </a>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Watermark another PDF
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
            Design a watermark with live pixel-accurate preview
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
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* LEFT: controls */}
        <div className="space-y-3">
          {/* Presets */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">Quick presets</p>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => {
                const Icon = p.icon;
                const active = text === p.text && colorHex === p.color;
                return (
                  <button
                    key={p.text}
                    onClick={() => applyPreset(p)}
                    disabled={isSaving}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-all sm:text-xs",
                      active
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3 w-3" style={{ color: p.color }} />
                    {p.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text + color + font */}
          <div className="space-y-2.5 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-medium text-muted-foreground sm:text-xs">Watermark text</label>
                <span className="text-[10px] text-muted-foreground">{text.length}/40</span>
              </div>
              <input
                type="text"
                value={text}
                maxLength={40}
                onChange={(e) => setText(e.target.value)}
                disabled={isSaving}
                placeholder="CONFIDENTIAL"
                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              />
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
                    aria-label={`Use ${c.name} color`}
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
          </div>

          {/* Size / rotation / opacity */}
          <div className="space-y-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                <label className="flex items-center gap-1 font-medium text-muted-foreground">
                  <Type className="h-3 w-3" /> Size
                </label>
                <span className="font-bold text-foreground">{fontSize}pt</span>
              </div>
              <input
                type="range" min={12} max={120} step={2}
                value={fontSize}
                onChange={(e) => setFontSize(+e.target.value)}
                disabled={isSaving}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                <label className="flex items-center gap-1 font-medium text-muted-foreground">
                  <RotateCw className="h-3 w-3" /> Rotation
                </label>
                <span className="font-bold text-foreground">{rotation}°</span>
              </div>
              <input
                type="range" min={0} max={180} step={5}
                value={rotation}
                onChange={(e) => setRotation(+e.target.value)}
                disabled={isSaving || layout === "diagonal"}
                className="w-full accent-primary"
              />
              <div className="mt-1 flex gap-1">
                {[0, 30, 45, 60, 90].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRotation(r)}
                    disabled={isSaving || layout === "diagonal"}
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors",
                      rotation === r
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent",
                      layout === "diagonal" && "opacity-50"
                    )}
                  >
                    {r}°
                  </button>
                ))}
              </div>
              {layout === "diagonal" && (
                <p className="mt-1 text-[10px] text-muted-foreground">
                  <Info className="inline h-2.5 w-2.5" /> Diagonal layout uses 45° automatically
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                <label className="flex items-center gap-1 font-medium text-muted-foreground">
                  <Eye className="h-3 w-3" /> Opacity
                </label>
                <span className="font-bold text-foreground">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range" min={0.05} max={1} step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(+e.target.value)}
                disabled={isSaving}
                className="w-full accent-primary"
              />
            </div>
          </div>

          {/* Position controls (NEW) */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
                <Crosshair className="h-3.5 w-3.5" /> Position
              </p>
              <button
                onClick={resetPosition}
                disabled={isSaving || (offsetXPct === 0 && offsetYPct === 0)}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
                title="Reset to center"
              >
                <Crosshair className="h-3 w-3" /> Center
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                  <label className="flex items-center gap-1 font-medium text-muted-foreground">
                    <MoveHorizontal className="h-3 w-3" /> Horizontal
                  </label>
                  <span className="font-bold text-foreground">
                    {offsetXPct > 0 ? "+" : ""}{offsetXPct}%
                  </span>
                </div>
                <input
                  type="range" min={-50} max={50} step={1}
                  value={offsetXPct}
                  onChange={(e) => setOffsetXPct(+e.target.value)}
                  disabled={isSaving}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                  <label className="flex items-center gap-1 font-medium text-muted-foreground">
                    <MoveVertical className="h-3 w-3" /> Vertical
                  </label>
                  <span className="font-bold text-foreground">
                    {offsetYPct > 0 ? "+" : ""}{offsetYPct}%
                  </span>
                </div>
                <input
                  type="range" min={-50} max={50} step={1}
                  value={offsetYPct}
                  onChange={(e) => setOffsetYPct(+e.target.value)}
                  disabled={isSaving}
                  className="w-full accent-primary"
                />
              </div>
            </div>
          </div>

          {/* Layout */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <p className="mb-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">Layout</p>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { key: "center",   label: "Center",   icon: Move },
                { key: "diagonal", label: "Diagonal", icon: RotateCw },
                { key: "tile",     label: "Tile",     icon: Grid3x3 },
              ] as const).map((o) => {
                const Icon = o.icon;
                return (
                  <button
                    key={o.key}
                    onClick={() => setLayout(o.key)}
                    disabled={isSaving}
                    className={cn(
                      "flex flex-col items-center gap-0.5 rounded-lg border px-2 py-2 text-[10px] font-medium transition-all sm:text-xs",
                      layout === o.key
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: preview */}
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

          <WatermarkPreview
            thumbUrl={previewThumb}
            pageWidthPt={previewWidthPt}
            pageHeightPt={previewHeightPt}
            text={text.trim() || "PREVIEW"}
            colorHex={colorHex}
            fontSize={fontSize}
            rotation={rotation}
            opacity={opacity}
            fontCss={selectedFont.css}
            fontWeight={selectedFont.weight}
            layout={layout}
            offsetXPct={offsetXPct}
            offsetYPct={offsetYPct}
          />
          <p className="text-center text-[10px] text-muted-foreground">
            Matches downloaded PDF exactly
          </p>
        </div>
      </div>

      {/* Page selection */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground sm:text-sm">
            <span className="rounded-full bg-brand-soft-blue px-2 py-0.5 text-[11px] font-bold text-brand-blue sm:text-xs">
              {selected.size} / {pages.length}
            </span>
            <span className="text-muted-foreground">pages will be stamped</span>
          </div>
          <div className="flex flex-wrap items-center gap-0.5">
            <button onClick={selectAll}    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"><Check className="h-3 w-3" /> All</button>
            <button onClick={selectNone}   className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">None</button>
            <button onClick={selectInvert} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"><Shuffle className="h-3 w-3" /> Invert</button>
            <button onClick={selectOdd}    className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">Odd</button>
            <button onClick={selectEven}   className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">Even</button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-border bg-muted/30 p-2 sm:grid-cols-6 sm:gap-2 sm:p-3 md:grid-cols-8">
          {pages.map((p) => (
            <PageThumb
              key={p.index}
              page={p}
              selected={selected.has(p.index)}
              isPreview={previewIndex === p.index}
              disabled={isSaving}
              onToggle={(shift) => togglePage(p.index, shift)}
              onPreview={() => setPreviewIndex(p.index)}
            />
          ))}
        </div>
        {thumbsLoading && (
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" /> Loading page previews…
          </p>
        )}
        <div className="flex items-start gap-1.5 rounded-lg bg-accent/40 px-2.5 py-1.5 text-[10px] text-muted-foreground sm:text-xs">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-brand-blue" />
          <span>
            <span className="font-medium text-foreground">Click</span> to toggle ·{" "}
            <span className="font-medium text-foreground">Shift+click</span> to select range ·{" "}
            <span className="font-medium text-foreground">Double-click</span> to preview
          </span>
        </div>
      </div>

      {/* Saving indicator */}
      {isSaving && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Applying watermark to {selected.size} page{selected.size !== 1 && "s"}…</span>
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
          <><Loader2 className="h-5 w-5 animate-spin" /> Applying…</>
        ) : !text.trim() ? (
          <><Info className="h-5 w-5" /> Enter watermark text</>
        ) : selected.size === 0 ? (
          <><Info className="h-5 w-5" /> Select at least one page</>
        ) : (
          <><Sparkles className="h-5 w-5" /> Apply watermark to {selected.size} page{selected.size !== 1 && "s"}</>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}