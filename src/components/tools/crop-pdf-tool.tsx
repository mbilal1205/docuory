"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Crop, Check, Info, AlertCircle, Layers, HardDrive,
  Sparkles, RotateCcw, ChevronLeft, ChevronRight, Ruler,
  Wand2, ScanLine, Eye, Maximize2,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type Unit = "pt" | "mm" | "in";
type Crop = { top: number; right: number; bottom: number; left: number }; // always points

type PageItem = {
  index: number;
  thumbUrl: string | null;
  loading: boolean;
  error: boolean;
  widthPt: number;   // unrotated width from pdf-lib coords
  heightPt: number;  // unrotated height
  rotation: number;  // 0 / 90 / 180 / 270
};

/* ═══════════════════════════════ Constants ═══════════════════════════════ */

const UNITS: Record<Unit, { label: string; ptPerUnit: number }> = {
  pt: { label: "pt", ptPerUnit: 1 },
  mm: { label: "mm", ptPerUnit: 72 / 25.4 },
  in: { label: "in", ptPerUnit: 72 },
};

const PRESETS = [
  { key: "none",   label: "None",   pts: 0 },
  { key: "light",  label: "Light",  pts: 9 },
  { key: "medium", label: "Medium", pts: 18 },
  { key: "heavy",  label: "Heavy",  pts: 36 },
] as const;

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

const toDisplay = (pt: number, unit: Unit) => pt / UNITS[unit].ptPerUnit;
const toPoints = (val: number, unit: Unit) => val * UNITS[unit].ptPerUnit;

const fmt = (pt: number, unit: Unit): string => {
  const v = toDisplay(pt, unit);
  if (unit === "pt") return Math.round(v).toString();
  return v.toFixed(2);
};

/** Display dims (swapped for 90/270 rotation). */
function displayDims(widthPt: number, heightPt: number, rotation: number) {
  const r = ((rotation % 360) + 360) % 360;
  return (r === 90 || r === 270)
    ? { w: heightPt, h: widthPt }
    : { w: widthPt, h: heightPt };
}

/**
 * Convert user's DISPLAY-space crop (top/right/bottom/left in pt)
 * into UNROTATED cropBox coords {x, y, w, h} that pdf-lib expects.
 */
function computeCropBox(
  rotation: number, W: number, H: number,
  top: number, right: number, bottom: number, left: number
): { x: number; y: number; w: number; h: number } {
  const r = ((rotation % 360) + 360) % 360;
  if (r === 90) {
    return { x: top, y: left, w: Math.max(0, W - bottom - top), h: Math.max(0, H - right - left) };
  }
  if (r === 180) {
    return { x: right, y: top, w: Math.max(0, W - left - right), h: Math.max(0, H - top - bottom) };
  }
  if (r === 270) {
    return { x: bottom, y: right, w: Math.max(0, W - top - bottom), h: Math.max(0, H - left - right) };
  }
  return { x: left, y: bottom, w: Math.max(0, W - left - right), h: Math.max(0, H - top - bottom) };
}

async function renderThumb(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNum: number
): Promise<{ url: string | null; widthPt: number; heightPt: number; rotation: number }> {
  try {
    const page = await pdf.getPage(pageNum);
    const vp1 = page.getViewport({ scale: 1 });
    const rotation = ((page.rotate || 0) % 360 + 360) % 360;
    // viewport already accounts for /Rotate — getSize returns unrotated dims
    const isSwap = rotation === 90 || rotation === 270;
    const widthPt = isSwap ? vp1.height : vp1.width;
    const heightPt = isSwap ? vp1.width : vp1.height;

    const vp = page.getViewport({ scale: 0.4 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return { url: null, widthPt, heightPt, rotation };
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.75);
    canvas.width = 0;
    canvas.height = 0;
    return { url, widthPt, heightPt, rotation };
  } catch {
    return { url: null, widthPt: 0, heightPt: 0, rotation: 0 };
  }
}

/**
 * Detect content bounds (per-page, in DISPLAY-space points).
 * White/near-white pixels are treated as empty.
 */
async function detectBounds(
  file: File,
  pagesToScan: number[]
): Promise<{ top: number; right: number; bottom: number; left: number } | null> {
  try {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    let minTop = Infinity, minLeft = Infinity, maxBottom = 0, maxRight = 0;
    const SCALE = 1.5;
    const THRESHOLD = 245;

    for (const pageNum of pagesToScan) {
      const page = await pdf.getPage(pageNum);
      const vp = page.getViewport({ scale: SCALE });
      const W = Math.floor(vp.width);
      const H = Math.floor(vp.height);
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      await page.render({ canvasContext: ctx, viewport: vp } as any).promise;

      const data = ctx.getImageData(0, 0, W, H).data;
      let minX = W, minY = H, maxX = 0, maxY = 0;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const a = data[i + 3];
          if (a < 20) continue;
          if (data[i] < THRESHOLD || data[i + 1] < THRESHOLD || data[i + 2] < THRESHOLD) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      canvas.width = 0;
      canvas.height = 0;

      const topPt = minY / SCALE;
      const leftPt = minX / SCALE;
      const bottomPt = (H - maxY) / SCALE;
      const rightPt = (W - maxX) / SCALE;

      // intersection across all scanned pages
      minTop = Math.min(minTop, topPt);
      minLeft = Math.min(minLeft, leftPt);
      maxBottom = Math.max(maxBottom, bottomPt);
      maxRight = Math.max(maxRight, rightPt);
    }
    await pdf.cleanup();;

    if (!isFinite(minTop) || minTop === Infinity) return null;
    const pad = 6; // small safety pad
    return {
      top: Math.max(0, minTop - pad),
      left: Math.max(0, minLeft - pad),
      bottom: Math.max(0, maxBottom - pad),
      right: Math.max(0, maxRight - pad),
    };
  } catch {
    return null;
  }
}

/* ═══════════════════════════════ Preview with crop overlay ═══════════════════════════════ */

const CropPreview = memo(function CropPreview({
  thumbUrl, widthPt, heightPt, rotation, crop,
}: {
  thumbUrl: string | null;
  widthPt: number;
  heightPt: number;
  rotation: number;
  crop: Crop;
}) {
  const { w: dispW, h: dispH } = displayDims(widthPt, heightPt, rotation);

  const valid = dispW > 0 && dispH > 0
    && crop.left + crop.right < dispW - 1
    && crop.top + crop.bottom < dispH - 1;

  const leftPct   = dispW > 0 ? (crop.left / dispW) * 100 : 0;
  const rightPct  = dispW > 0 ? (crop.right / dispW) * 100 : 0;
  const topPct    = dispH > 0 ? (crop.top / dispH) * 100 : 0;
  const bottomPct = dispH > 0 ? (crop.bottom / dispH) * 100 : 0;

  return (
    <div
      className="relative w-full overflow-hidden rounded-lg border border-border bg-card"
      style={{
        aspectRatio: dispW > 0 && dispH > 0 ? `${dispW} / ${dispH}` : "3 / 4",
      }}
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

      {valid && (
        <>
          {/* Dark overlay outside crop area (via giant box-shadow) */}
          <div
            className="pointer-events-none absolute border-2 border-primary"
            style={{
              top: `${topPct}%`,
              left: `${leftPct}%`,
              right: `${rightPct}%`,
              bottom: `${bottomPct}%`,
              boxShadow: "0 0 0 9999px rgba(11, 18, 32, 0.68)",
            }}
          />
          {/* Rule-of-thirds guides */}
          <div
            className="pointer-events-none absolute"
            style={{
              top: `${topPct}%`,
              left: `${leftPct}%`,
              right: `${rightPct}%`,
              bottom: `${bottomPct}%`,
            }}
          >
            <div className="absolute inset-0 opacity-25">
              <div className="absolute inset-x-0 top-1/3 h-px bg-white" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-white" />
              <div className="absolute inset-y-0 left-1/3 w-px bg-white" />
              <div className="absolute inset-y-0 left-2/3 w-px bg-white" />
            </div>
          </div>
          {/* Corner ticks */}
          <div
            className="pointer-events-none absolute"
            style={{
              top: `${topPct}%`,
              left: `${leftPct}%`,
              right: `${rightPct}%`,
              bottom: `${bottomPct}%`,
            }}
          >
            <span className="absolute -left-1 -top-1 h-3 w-3 rounded-sm border-l-2 border-t-2 border-primary" />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-sm border-r-2 border-t-2 border-primary" />
            <span className="absolute -bottom-1 -left-1 h-3 w-3 rounded-sm border-b-2 border-l-2 border-primary" />
            <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-sm border-b-2 border-r-2 border-primary" />
          </div>
        </>
      )}
    </div>
  );
});

/* ═══════════════════════════════ Page thumb ═══════════════════════════════ */

const PageThumb = memo(function PageThumb({
  page, selected, isPreview, disabled, onToggle, onPreview,
}: {
  page: PageItem;
  selected: boolean;
  isPreview: boolean;
  disabled: boolean;
  onToggle: (shift: boolean) => void;
  onPreview: () => void;
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        onClick={(e) => onToggle(e.shiftKey)}
        onDoubleClick={(e) => { e.preventDefault(); onPreview(); }}
        disabled={disabled}
        className={cn(
          "relative block w-full aspect-[3/4] overflow-hidden rounded-lg border-2 bg-card transition-all disabled:opacity-60",
          selected
            ? "border-primary shadow-md ring-2 ring-primary/25"
            : "border-border hover:border-primary/50 hover:shadow-sm",
          isPreview && "outline outline-2 outline-offset-2 outline-brand-teal"
        )}
        aria-pressed={selected}
        title={isPreview ? "Previewing this page" : "Click to toggle · Double-click to preview"}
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
          <span className="absolute bottom-1 left-1 rounded bg-brand-teal px-1 py-0.5 text-[9px] font-bold text-white shadow-sm">
            <Eye className="mr-0.5 inline h-2.5 w-2.5" /> view
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onPreview(); }}
        disabled={disabled}
        className="absolute bottom-1 right-1 rounded-md bg-card/95 p-1 text-foreground opacity-0 shadow-sm backdrop-blur-sm transition-all hover:bg-brand-teal hover:text-white group-hover:opacity-100"
        aria-label="Set as preview page"
      >
        <Maximize2 className="h-3 w-3" />
      </button>
    </div>
  );
});

/* ═══════════════════════════════ Stat card ═══════════════════════════════ */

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

export function CropPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [previewIndex, setPreviewIndex] = useState(0);

  const [crop, setCrop] = useState<Crop>({ top: 0, right: 0, bottom: 0, left: 0 });
  const [unit, setUnit] = useState<Unit>("pt");
  const [presetKey, setPresetKey] = useState<string>("none");

  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const lastClickedRef = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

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
    setCrop({ top: 0, right: 0, bottom: 0, left: 0 });
    setPresetKey("none");
    setError(null);
    setDownloadUrl(null);
    setOutputSize(0);
    setThumbsLoading(true);

    try {
      const buf = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const n = pdf.numPages;
      setSelected(new Set(Array.from({ length: n }, (_, i) => i)));

      setPages(Array.from({ length: n }, (_, i) => ({
        index: i, thumbUrl: null, loading: true, error: false,
        widthPt: 0, heightPt: 0, rotation: 0,
      })));

      for (let i = 0; i < n; i += 4) {
        const batch: Promise<void>[] = [];
        for (let j = i; j < Math.min(i + 4, n); j++) {
          batch.push(renderThumb(pdf, j + 1).then((res) => {
            setPages((prev) => prev.map((p) =>
              p.index === j
                ? {
                    ...p,
                    thumbUrl: res.url, loading: false, error: !res.url,
                    widthPt: res.widthPt, heightPt: res.heightPt, rotation: res.rotation,
                  }
                : p
            ));
          }));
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

  /* ────────────── Selection ────────────── */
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

  /* ────────────── Crop setters ────────────── */
  const setCropSide = (side: keyof Crop, valueInUnit: number) => {
    const pt = Math.max(0, toPoints(valueInUnit, unit));
    setCrop((prev) => ({ ...prev, [side]: pt }));
    setPresetKey("custom");
  };

  const applyPreset = (key: string) => {
    const p = PRESETS.find((x) => x.key === key);
    if (!p) return;
    setCrop({ top: p.pts, right: p.pts, bottom: p.pts, left: p.pts });
    setPresetKey(key);
  };

  const resetCrop = () => {
    setCrop({ top: 0, right: 0, bottom: 0, left: 0 });
    setPresetKey("none");
  };

  /* ────────────── Auto-detect ────────────── */
  const autoDetect = async (allPages: boolean) => {
    if (!file || isDetecting) return;
    setIsDetecting(true);
    setError(null);
    try {
      const scanTargets = allPages
        ? Array.from({ length: pages.length }, (_, i) => i + 1)
        : [previewIndex + 1];

      const bounds = await detectBounds(file, scanTargets);
      if (!bounds) {
        setError("Couldn't detect content bounds — the page may be blank.");
      } else {
        setCrop(bounds);
        setPresetKey("custom");
      }
    } catch (e) {
      console.error(e);
      setError("Auto-detect failed. Please try again.");
    } finally {
      setIsDetecting(false);
    }
  };

  /* ────────────── Derived ────────────── */
  const previewPage = pages[previewIndex];
  const { w: dispW, h: dispH } = displayDims(
    previewPage?.widthPt ?? 0, previewPage?.heightPt ?? 0, previewPage?.rotation ?? 0
  );

  const newW = Math.max(0, dispW - crop.left - crop.right);
  const newH = Math.max(0, dispH - crop.top - crop.bottom);

  const isValidCrop =
    dispW > 0 && dispH > 0 &&
    crop.left + crop.right < dispW - 5 &&
    crop.top + crop.bottom < dispH - 5;

  const canApply = !!file && selected.size > 0 && isValidCrop && !isSaving;

  /* ────────────── Save ────────────── */
  const processPdf = async () => {
    if (!file || !canApply) return;
    setIsSaving(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pdfPages = pdf.getPages();

      pdfPages.forEach((page, i) => {
        if (!selected.has(i)) return;
        const { width, height } = page.getSize();
        const rotation = page.getRotation().angle;
        const box = computeCropBox(
          rotation, width, height,
          crop.top, crop.right, crop.bottom, crop.left
        );
        if (box.w > 1 && box.h > 1) {
          page.setMediaBox(box.x, box.y, box.w, box.h);
          page.setCropBox(box.x, box.y, box.w, box.h);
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
      setError("Couldn't crop this PDF. It may be encrypted or corrupted.");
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
    setCrop({ top: 0, right: 0, bottom: 0, left: 0 });
    setPresetKey("none");
    lastClickedRef.current = null;
  };

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (downloadUrl) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">PDF cropped!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {selected.size} page{selected.size !== 1 && "s"} cropped
            {isValidCrop && ` · new size ${fmt(newW, unit)}×${fmt(newH, unit)} ${unit}`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Layers />} label="Pages" value={String(selected.size)} />
          <StatCard icon={<Crop />} label="New size" value={`${fmt(newW, unit)}×${fmt(newH, unit)}`} />
          <StatCard icon={<HardDrive />} label="Size" value={formatSize(outputSize)} />
        </div>

        <a
          href={downloadUrl}
          download={`cropped-${file?.name || "document.pdf"}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 sm:py-4 sm:text-lg"
        >
          <ArrowDown className="h-5 w-5" /> Download cropped PDF
        </a>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Crop another PDF
        </button>

        <p className="text-center text-xs text-muted-foreground">
          🔒 Files are processed locally in your browser — nothing is uploaded.
        </p>
      </div>
    );
  }

  /* ═══════════════════════════════ EMPTY ═══════════════════════════════ */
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
            True crop with per-side control, auto-detect, and live overlay preview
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

  /* ═══════════════════════════════ CONFIG ═══════════════════════════════ */
  const sides: { key: keyof Crop; label: string; max: number }[] = [
    { key: "top",    label: "Top",    max: dispH * 0.9 },
    { key: "right",  label: "Right",  max: dispW * 0.9 },
    { key: "bottom", label: "Bottom", max: dispH * 0.9 },
    { key: "left",   label: "Left",   max: dispW * 0.9 },
  ];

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
            {selected.size < pages.length && (
              <span className="ml-1 font-medium text-brand-teal">
                · {selected.size} selected
              </span>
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

      {/* Two column: controls + preview */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* LEFT: controls */}
        <div className="space-y-3">
          {/* Presets + units */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
                Trim presets
              </p>
              <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
                {(Object.keys(UNITS) as Unit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    disabled={isSaving}
                    className={cn(
                      "rounded px-2 py-0.5 text-[10px] font-bold transition-colors sm:text-xs",
                      unit === u
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {UNITS[u].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => {
                const active = presetKey === p.key;
                return (
                  <button
                    key={p.key}
                    onClick={() => applyPreset(p.key)}
                    disabled={isSaving}
                    className={cn(
                      "flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-all sm:text-xs",
                      active
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {p.label}
                    {p.pts > 0 && (
                      <span className="text-[9px] font-normal opacity-60">
                        {fmt(p.pts, unit)}{unit}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-side sliders */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
                <Crop className="h-3.5 w-3.5" /> Crop from edges
              </p>
              <button
                onClick={resetCrop}
                disabled={isSaving || (crop.top + crop.right + crop.bottom + crop.left === 0)}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
                title="Reset crop"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            {/* Visual crop diagram */}
            <div className="mb-3 flex items-center justify-center py-1">
              <div className="relative h-20 w-16 rounded border-2 border-border bg-muted/50">
                <div
                  className="absolute border-2 border-primary bg-primary/10"
                  style={{
                    top: `${(crop.top / Math.max(1, dispH)) * 100}%`,
                    right: `${(crop.right / Math.max(1, dispW)) * 100}%`,
                    bottom: `${(crop.bottom / Math.max(1, dispH)) * 100}%`,
                    left: `${(crop.left / Math.max(1, dispW)) * 100}%`,
                  }}
                />
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground">T</span>
                <span className="absolute -right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground">R</span>
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground">B</span>
                <span className="absolute -left-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-muted-foreground">L</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {sides.map((s) => (
                <div key={s.key}>
                  <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                    <label className="font-medium text-muted-foreground">{s.label}</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        max={toDisplay(s.max, unit)}
                        step={unit === "pt" ? 1 : 0.1}
                        value={Number(fmt(crop[s.key], unit))}
                        onChange={(e) => setCropSide(s.key, +e.target.value)}
                        disabled={isSaving}
                        className="w-14 rounded border border-input bg-card px-1.5 py-0.5 text-right text-[11px] font-bold text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:opacity-50 sm:w-16 sm:text-xs"
                      />
                      <span className="w-4 text-[10px] text-muted-foreground">{unit}</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={toDisplay(s.max, unit)}
                    step={unit === "pt" ? 1 : 0.1}
                    value={toDisplay(crop[s.key], unit)}
                    onChange={(e) => setCropSide(s.key, +e.target.value)}
                    disabled={isSaving}
                    className="w-full accent-primary"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Auto-detect */}
          <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
              <Wand2 className="h-3.5 w-3.5" /> Smart detection
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => autoDetect(false)}
                disabled={isSaving || isDetecting || !previewPage}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-2 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-40 sm:text-xs"
              >
                {isDetecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanLine className="h-3.5 w-3.5" />}
                This page
              </button>
              <button
                onClick={() => autoDetect(true)}
                disabled={isSaving || isDetecting || pages.length === 0}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-2 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-40 sm:text-xs"
              >
                {isDetecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                All pages
              </button>
            </div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">
              Detects whitespace and trims it automatically
            </p>
          </div>

          {/* Size readout */}
          {previewPage && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-xs shadow-sm sm:px-4">
              <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                <Ruler className="h-3.5 w-3.5" /> New page size
              </span>
              <span className="font-mono font-bold text-foreground">
                {fmt(newW, unit)} × {fmt(newH, unit)} {unit}
              </span>
            </div>
          )}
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

          <CropPreview
            thumbUrl={previewPage?.thumbUrl ?? null}
            widthPt={previewPage?.widthPt ?? 0}
            heightPt={previewPage?.heightPt ?? 0}
            rotation={previewPage?.rotation ?? 0}
            crop={crop}
          />

          {!isValidCrop && previewPage && (
            <p className="flex items-center gap-1 rounded-lg bg-destructive/10 px-2 py-1 text-[10px] text-destructive">
              <AlertCircle className="h-3 w-3" /> Crop area is empty
            </p>
          )}
          <p className="text-center text-[10px] text-muted-foreground">
            Dark region will be removed · matches downloaded PDF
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
            <span className="text-muted-foreground">pages will be cropped</span>
          </div>
          <div className="flex items-center gap-0.5">
            <button onClick={selectAll}  className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"><Check className="h-3 w-3" /> All</button>
            <button onClick={selectNone} className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">None</button>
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
            <span className="font-medium text-foreground">Shift+click</span> range ·{" "}
            <span className="font-medium text-foreground">Double-click</span> to preview
          </span>
        </div>
      </div>

      {/* Saving indicator */}
      {isSaving && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Cropping {selected.size} page{selected.size !== 1 && "s"}…</span>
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
          <><Loader2 className="h-5 w-5 animate-spin" /> Cropping…</>
        ) : selected.size === 0 ? (
          <><Info className="h-5 w-5" /> Select at least one page</>
        ) : !isValidCrop ? (
          <><AlertCircle className="h-5 w-5" /> Crop area is empty</>
        ) : (
          <><Sparkles className="h-5 w-5" /> Crop {selected.size} page{selected.size !== 1 && "s"}</>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}