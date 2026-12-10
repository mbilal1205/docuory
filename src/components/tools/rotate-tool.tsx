"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, degrees } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  RotateCw, RotateCcw, Check, Shuffle, Info, AlertCircle,
  Download, Layers, HardDrive, Trash2, RefreshCw, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type PageItem = {
  index: number;
  thumbUrl: string | null;
  addedRotation: number; // 0 | 90 | 180 | 270
  loading: boolean;
  error: boolean;
};

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

const normRotation = (deg: number) => ((deg % 360) + 360) % 360;

async function renderThumb(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNum: number
): Promise<string | null> {
  try {
    const page = await pdf.getPage(pageNum);
    const vp = page.getViewport({ scale: 0.35 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.7);
    canvas.width = 0;
    canvas.height = 0;
    return url;
  } catch {
    return null;
  }
}

/* ═══════════════════════════════ Page Thumb ═══════════════════════════════ */

type PageThumbProps = {
  page: PageItem;
  selected: boolean;
  isProcessing: boolean;
  onToggle: (shift: boolean) => void;
  onRotate: (delta: number) => void;
  onReset: () => void;
};

const PageThumb = memo(function PageThumb({
  page, selected, isProcessing, onToggle, onRotate, onReset,
}: PageThumbProps) {
  const rot = page.addedRotation;
  return (
    <div className="group relative">
      <button
        type="button"
        onClick={(e) => onToggle(e.shiftKey)}
        disabled={isProcessing}
        className={cn(
          "relative block w-full aspect-[3/4] overflow-hidden rounded-lg border-2 bg-card transition-all",
          selected
            ? "border-primary shadow-md ring-2 ring-primary/25"
            : "border-border hover:border-primary/50 hover:shadow-sm",
          rot !== 0 && !selected && "ring-1 ring-brand-teal/40"
        )}
        aria-label={`Page ${page.index + 1}${selected ? " selected" : ""}${rot ? ` rotated ${rot} degrees` : ""}`}
        aria-pressed={selected}
      >
        {page.thumbUrl ? (
          <img
            src={page.thumbUrl}
            alt=""
            draggable={false}
            className="h-full w-full object-contain transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${rot}deg)` }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            {page.error ? (
              <AlertCircle className="h-4 w-4 text-destructive" />
            ) : (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
          </div>
        )}

        {/* Page number */}
        <span className="absolute left-1 top-1 rounded bg-brand-midnight/75 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
          {page.index + 1}
        </span>

        {/* Rotation badge */}
        {rot !== 0 && (
          <span className="absolute right-1 top-1 flex items-center gap-0.5 rounded bg-brand-teal px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            <RotateCw className="h-2.5 w-2.5" />
            {rot}°
          </span>
        )}

        {/* Selection check */}
        <span
          className={cn(
            "absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded-full transition-all",
            selected
              ? "bg-primary text-primary-foreground shadow"
              : "border-2 border-white/90 bg-black/20 opacity-0 group-hover:opacity-100"
          )}
        >
          {selected && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
      </button>

      {/* Hover controls */}
      <div className="absolute inset-x-1 bottom-1 flex items-center justify-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRotate(-90); }}
          disabled={isProcessing}
          className="rounded-md bg-card/95 p-1 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
          title="Rotate left 90°"
          aria-label="Rotate left"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRotate(90); }}
          disabled={isProcessing}
          className="rounded-md bg-card/95 p-1 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
          title="Rotate right 90°"
          aria-label="Rotate right"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
        {rot !== 0 && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onReset(); }}
            disabled={isProcessing}
            className="rounded-md bg-card/95 p-1 text-destructive shadow-sm backdrop-blur-sm transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-40"
            title="Reset rotation"
            aria-label="Reset rotation"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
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

export function RotateTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const lastClickedRef = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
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
    setError(null);
    setDownloadUrl(null);
    setOutputSize(0);
    setThumbsLoading(true);

    try {
      const buf = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const n = pdf.numPages;

      const initial: PageItem[] = Array.from({ length: n }, (_, i) => ({
        index: i,
        thumbUrl: null,
        addedRotation: 0,
        loading: true,
        error: false,
      }));
      setPages(initial);

      for (let i = 0; i < n; i += 4) {
        const batch: Promise<void>[] = [];
        for (let j = i; j < Math.min(i + 4, n); j++) {
          batch.push(
            renderThumb(pdf, j + 1).then((url) => {
              setPages((prev) =>
                prev.map((p) =>
                  p.index === j
                    ? { ...p, thumbUrl: url, loading: false, error: !url }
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

  /* ────────────── Rotation actions ────────────── */
  const rotatePage = useCallback((index: number, delta: number) => {
    setPages((prev) =>
      prev.map((p) =>
        p.index === index ? { ...p, addedRotation: normRotation(p.addedRotation + delta) } : p
      )
    );
  }, []);

  const resetPage = useCallback((index: number) => {
    setPages((prev) =>
      prev.map((p) => (p.index === index ? { ...p, addedRotation: 0 } : p))
    );
  }, []);

  const rotateAll = (delta: number) => {
    setPages((prev) =>
      prev.map((p) => ({ ...p, addedRotation: normRotation(p.addedRotation + delta) }))
    );
  };

  const rotateSelected = (delta: number) => {
    if (selected.size === 0) return;
    setPages((prev) =>
      prev.map((p) =>
        selected.has(p.index)
          ? { ...p, addedRotation: normRotation(p.addedRotation + delta) }
          : p
      )
    );
  };

  const resetAll = () => {
    setPages((prev) => prev.map((p) => ({ ...p, addedRotation: 0 })));
  };

  /* ────────────── Process & Save ────────────── */
  const processPdf = async () => {
    if (!file || isSaving) return;
    setIsSaving(true);
    setIsProcessing(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pdfPages = pdf.getPages();

      pdfPages.forEach((page, i) => {
        const added = pages[i]?.addedRotation ?? 0;
        if (added !== 0) {
          const current = page.getRotation().angle;
          page.setRotation(degrees(normRotation(current + added)));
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
      setError("Couldn't rotate this PDF. It may be encrypted or corrupted.");
    } finally {
      setIsSaving(false);
      setIsProcessing(false);
    }
  };

  /* ────────────── Reset all ────────────── */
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
    lastClickedRef.current = null;
  };

  /* ────────────── Derived ────────────── */
  const stats = useMemo(() => {
    const rotatedCount = pages.filter((p) => p.addedRotation !== 0).length;
    const totalPages = pages.length;
    return { rotatedCount, totalPages };
  }, [pages]);

  const canProcess = stats.rotatedCount > 0 && !isSaving;

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (downloadUrl) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">PDF rotated!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {stats.rotatedCount} of {stats.totalPages} page{stats.totalPages !== 1 && "s"} rotated.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Layers />} label="Pages" value={String(stats.totalPages)} />
          <StatCard icon={<RotateCw />} label="Rotated" value={String(stats.rotatedCount)} />
          <StatCard icon={<HardDrive />} label="Size" value={formatSize(outputSize)} />
        </div>

        <a
          href={downloadUrl}
          download={`rotated-${file?.name || "document.pdf"}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 sm:py-4 sm:text-lg"
        >
          <ArrowDown className="h-5 w-5" /> Download rotated PDF
        </a>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RefreshCw className="h-4 w-4" /> Rotate another PDF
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
          <div
            className={cn(
              "mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-all sm:h-14 sm:w-14",
              isDragging
                ? "bg-primary/10 text-primary"
                : "bg-brand-soft-blue text-brand-blue"
            )}
          >
            <UploadCloud className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <p className="text-center text-base font-semibold text-foreground sm:text-lg">
            Click or drag a PDF here
          </p>
          <p className="mt-1 text-center text-xs text-muted-foreground sm:text-sm">
            Rotate pages individually, all at once, or odd/even — with live preview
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
            {stats.rotatedCount > 0 && (
              <span className="ml-1 font-medium text-brand-teal">
                · {stats.rotatedCount} rotated
              </span>
            )}
          </p>
        </div>
        <button
          onClick={reset}
          disabled={isProcessing}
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

      {/* Bulk controls bar */}
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card px-3 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1.5 rounded-full bg-brand-soft-blue px-2.5 py-0.5 text-[11px] font-bold text-brand-blue sm:text-xs">
            {selected.size} / {pages.length}
          </span>
          <button
            onClick={selectAll}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"
          >
            <Check className="h-3 w-3" /> All
          </button>
          <button
            onClick={selectNone}
            className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"
          >
            None
          </button>
          <button
            onClick={selectInvert}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"
          >
            <Shuffle className="h-3 w-3" /> Invert
          </button>
          <button
            onClick={selectOdd}
            className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"
          >
            Odd
          </button>
          <button
            onClick={selectEven}
            className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"
          >
            Even
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="hidden text-[10px] font-medium text-muted-foreground sm:inline">Rotate all:</span>
          <button
            onClick={() => rotateAll(-90)}
            disabled={isProcessing}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40 sm:text-xs"
            title="Rotate all pages left 90°"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Left
          </button>
          <button
            onClick={() => rotateAll(90)}
            disabled={isProcessing}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40 sm:text-xs"
            title="Rotate all pages right 90°"
          >
            <RotateCw className="h-3.5 w-3.5" /> Right
          </button>
          <div className="mx-1 h-4 w-px bg-border" />
          <span className="hidden text-[10px] font-medium text-muted-foreground sm:inline">Selected:</span>
          <button
            onClick={() => rotateSelected(-90)}
            disabled={isProcessing || selected.size === 0}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40 sm:text-xs"
            title="Rotate selected pages left 90°"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Left
          </button>
          <button
            onClick={() => rotateSelected(90)}
            disabled={isProcessing || selected.size === 0}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40 sm:text-xs"
            title="Rotate selected pages right 90°"
          >
            <RotateCw className="h-3.5 w-3.5" /> Right
          </button>
          <div className="mx-1 h-4 w-px bg-border" />
          <button
            onClick={resetAll}
            disabled={isProcessing || stats.rotatedCount === 0}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-40 sm:text-xs"
            title="Reset all rotations"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Page grid */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/30 p-2 sm:grid-cols-4 sm:gap-3 sm:p-3 md:grid-cols-5 lg:grid-cols-6">
          {pages.map((p) => (
            <PageThumb
              key={p.index}
              page={p}
              selected={selected.has(p.index)}
              isProcessing={isProcessing}
              onToggle={(shift) => togglePage(p.index, shift)}
              onRotate={(delta) => rotatePage(p.index, delta)}
              onReset={() => resetPage(p.index)}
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
            <span className="font-medium text-foreground">Hover any page</span> for ⟲ / ⟳ ·{" "}
            <span className="font-medium text-foreground">Shift+click</span> to select a range
          </span>
        </div>
      </div>

      {/* Processing indicator */}
      {isSaving && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Saving rotated PDF…</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      )}

      {/* Process button */}
      <button
        onClick={processPdf}
        disabled={!canProcess}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
      >
        {isSaving ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Saving…</>
        ) : stats.rotatedCount === 0 ? (
          <><Info className="h-5 w-5" /> Rotate at least one page</>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            Save rotated PDF ({stats.rotatedCount} page{stats.rotatedCount !== 1 && "s"})
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}