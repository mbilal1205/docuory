"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Trash2, Check, Shuffle, Info, AlertCircle, Layers,
  HardDrive, RotateCcw, FileX, Sparkles, ChevronFirst,
  ChevronLast, ListFilter, Eye, EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type PageItem = {
  index: number;
  thumbUrl: string | null;
  loading: boolean;
  error: boolean;
};

type Range = { start: number; end: number };
type ParseResult = { ok: true; ranges: Range[] } | { ok: false; error: string };

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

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
    await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.7);
    canvas.width = 0;
    canvas.height = 0;
    return url;
  } catch {
    return null;
  }
}

function parseRanges(input: string, totalPages: number): ParseResult {
  const parts = input.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return { ok: false, error: "Enter at least one page or range" };
  const out: Range[] = [];
  for (const part of parts) {
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return { ok: false, error: `Invalid: "${part}"` };
    const start = parseInt(m[1], 10);
    const end = m[2] ? parseInt(m[2], 10) : start;
    if (start < 1) return { ok: false, error: "Pages start at 1" };
    if (end > totalPages) return { ok: false, error: `Page ${end} > total ${totalPages}` };
    if (start > end) return { ok: false, error: `Invalid range ${start}-${end}` };
    out.push({ start, end });
  }
  return { ok: true, ranges: out };
}

/** Convert a sorted list of 0-based indices to a compact "1–3, 5, 8–10" string. */
function summarize(indices: number[]): string {
  if (indices.length === 0) return "none";
  const sorted = [...indices].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(start === prev ? `${start + 1}` : `${start + 1}–${prev + 1}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(start === prev ? `${start + 1}` : `${start + 1}–${prev + 1}`);
  return ranges.join(", ");
}

/* ═══════════════════════════════ Page Thumb ═══════════════════════════════ */

type PageThumbProps = {
  page: PageItem;
  marked: boolean;
  disabled: boolean;
  onToggle: (shift: boolean) => void;
};

const PageThumb = memo(function PageThumb({
  page, marked, disabled, onToggle,
}: PageThumbProps) {
  return (
    <button
      type="button"
      onClick={(e) => onToggle(e.shiftKey)}
      disabled={disabled}
      className={cn(
        "group relative block w-full aspect-[3/4] overflow-hidden rounded-lg border-2 transition-all disabled:opacity-60",
        marked
          ? "border-destructive bg-destructive/5 shadow-sm"
          : "border-border bg-card hover:border-destructive/40 hover:shadow-sm"
      )}
      aria-label={`Page ${page.index + 1}${marked ? " marked for removal" : ""}`}
      aria-pressed={marked}
    >
      {page.thumbUrl ? (
        <img
          src={page.thumbUrl}
          alt=""
          draggable={false}
          className={cn(
            "h-full w-full object-contain transition-all",
            marked && "opacity-40 grayscale"
          )}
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

      {/* Deletion strike-through */}
      {marked && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 rotate-[-28deg] bg-destructive/70" />
          <span className="rounded-full bg-destructive p-1 text-destructive-foreground shadow">
            <X className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
        </span>
      )}

      {/* Page number */}
      <span
        className={cn(
          "absolute left-1 top-1 rounded px-1.5 py-0.5 text-[10px] font-bold shadow-sm backdrop-blur-sm",
          marked
            ? "bg-destructive text-destructive-foreground"
            : "bg-brand-midnight/75 text-white"
        )}
      >
        {page.index + 1}
      </span>

      {/* Keep/remove indicator */}
      <span
        className={cn(
          "absolute bottom-1 right-1 flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold shadow-sm",
          marked
            ? "bg-destructive/90 text-destructive-foreground"
            : "bg-success/90 text-success-foreground opacity-0 group-hover:opacity-100"
        )}
      >
        {marked ? (
          <><Trash2 className="h-2.5 w-2.5" /> Remove</>
        ) : (
          <><Eye className="h-2.5 w-2.5" /> Keep</>
        )}
      </span>

      {/* Hover hint when not marked */}
      {!marked && (
        <span className="pointer-events-none absolute inset-0 bg-destructive/0 transition-colors group-hover:bg-destructive/5" />
      )}
    </button>
  );
});

/* ═══════════════════════════════ Stat Card ═══════════════════════════════ */

function StatCard({ icon, label, value, tone = "default" }: {
  icon: React.ReactNode; label: string; value: string;
  tone?: "default" | "destructive" | "success";
}) {
  const toneBg = {
    default:     "bg-brand-soft-blue text-brand-blue",
    destructive: "bg-destructive/10 text-destructive",
    success:     "bg-success/15 text-success",
  }[tone];
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card p-3 shadow-sm">
      <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg [&>svg]:h-4 [&>svg]:w-4", toneBg)}>
        {icon}
      </div>
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground sm:text-[11px]">{label}</span>
      <span className="text-sm font-bold text-foreground">{value}</span>
    </div>
  );
}

/* ═══════════════════════════════ Main ═══════════════════════════════ */

export function RemovePagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Range-helper state
  const [showRangeInput, setShowRangeInput] = useState(false);
  const [rangeText, setRangeText] = useState("");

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
    setRemoved(new Set());
    setError(null);
    setDownloadUrl(null);
    setOutputSize(0);
    setRangeText("");
    setShowRangeInput(false);
    setThumbsLoading(true);

    try {
      const buf = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const n = pdf.numPages;

      const initial: PageItem[] = Array.from({ length: n }, (_, i) => ({
        index: i,
        thumbUrl: null,
        loading: true,
        error: false,
      }));
      setPages(initial);

      // batch render, 4 at a time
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

  /* ────────────── Selection ────────────── */
  const togglePage = useCallback((index: number, shiftKey: boolean) => {
    setRemoved((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastClickedRef.current !== null) {
        const [lo, hi] = [lastClickedRef.current, index].sort((a, b) => a - b);
        const shouldRemove = !prev.has(index);
        for (let i = lo; i <= hi; i++) {
          if (shouldRemove) next.add(i);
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

  const selectAll    = () => setRemoved(new Set(pages.map((p) => p.index)));
  const selectNone   = () => setRemoved(new Set());
  const selectInvert = () =>
    setRemoved(new Set(pages.map((p) => p.index).filter((i) => !removed.has(i))));
  const selectOdd    = () =>
    setRemoved(new Set(pages.map((p) => p.index).filter((i) => i % 2 === 0)));
  const selectEven   = () =>
    setRemoved(new Set(pages.map((p) => p.index).filter((i) => i % 2 === 1)));
  const selectFirst  = () => {
    if (pages.length === 0) return;
    setRemoved((prev) => {
      const next = new Set(prev);
      next.add(0);
      return next;
    });
  };
  const selectLast = () => {
    if (pages.length === 0) return;
    setRemoved((prev) => {
      const next = new Set(prev);
      next.add(pages.length - 1);
      return next;
    });
  };

  /* ────────────── Range helper ────────────── */
  const parsedRange = useMemo(
    () => (rangeText.trim() && pages.length > 0
      ? parseRanges(rangeText, pages.length)
      : null),
    [rangeText, pages.length]
  );

  const applyRange = () => {
    if (!parsedRange?.ok) return;
    setRemoved((prev) => {
      const next = new Set(prev);
      for (const r of parsedRange.ranges) {
        for (let p = r.start - 1; p <= r.end - 1; p++) next.add(p);
      }
      return next;
    });
    setRangeText("");
  };

  /* ────────────── Derived ────────────── */
  const derived = useMemo(() => {
    const total = pages.length;
    const removedCount = removed.size;
    const remainingCount = total - removedCount;
    const remainingIndices = pages.map((p) => p.index).filter((i) => !removed.has(i));
    const remainingSummary = summarize(remainingIndices);
    return { total, removedCount, remainingCount, remainingIndices, remainingSummary };
  }, [pages, removed]);

  const canRemove = derived.total > 0 && derived.removedCount > 0 && derived.remainingCount > 0 && !isSaving;

  /* ────────────── Process ────────────── */
  const processPdf = async () => {
    if (!file || !canRemove) return;
    setIsSaving(true);
    setIsProcessing(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const srcPdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const newPdf = await PDFDocument.create();

      const keepIndices = Array.from(
        { length: srcPdf.getPageCount() },
        (_, i) => i
      ).filter((i) => !removed.has(i));

      const copied = await newPdf.copyPages(srcPdf, keepIndices);
      copied.forEach((p) => newPdf.addPage(p));

      const bytes = await newPdf.save();
      const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      setOutputSize(blob.size);
      setDownloadUrl(url);
    } catch (e) {
      console.error(e);
      setError("Couldn't remove pages. The file may be encrypted or corrupted.");
    } finally {
      setIsSaving(false);
      setIsProcessing(false);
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
    setRemoved(new Set());
    setDownloadUrl(null);
    setOutputSize(0);
    setError(null);
    setRangeText("");
    setShowRangeInput(false);
    lastClickedRef.current = null;
  };

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (downloadUrl) {
    const remainingPages = pages.filter((p) => !removed.has(p.index) && p.thumbUrl);

    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">Pages removed!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {derived.removedCount} page{derived.removedCount !== 1 && "s"} deleted ·{" "}
            {derived.remainingCount} kept
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Trash2 />} label="Removed" value={String(derived.removedCount)} tone="destructive" />
          <StatCard icon={<Layers />} label="Remaining" value={String(derived.remainingCount)} tone="success" />
          <StatCard icon={<HardDrive />} label="Size" value={formatSize(outputSize)} />
        </div>

        {remainingPages.length > 0 && (
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
              New PDF preview — {remainingPages.length} page{remainingPages.length !== 1 && "s"}
            </p>
            <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-border bg-muted/30 p-2 sm:grid-cols-6 sm:gap-2.5 sm:p-3">
              {remainingPages.map((p) => (
                <div
                  key={p.index}
                  className="relative aspect-[3/4] overflow-hidden rounded-md border border-border bg-card"
                >
                  <img src={p.thumbUrl!} alt="" className="h-full w-full object-contain" />
                  <span className="absolute left-0.5 top-0.5 rounded bg-success/90 px-1 py-0.5 text-[9px] font-bold text-success-foreground">
                    p.{p.index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <a
          href={downloadUrl}
          download={`cleaned-${file?.name || "document.pdf"}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 sm:py-4 sm:text-lg"
        >
          <ArrowDown className="h-5 w-5" /> Download cleaned PDF
        </a>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Remove pages from another PDF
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
            Visually mark pages to delete — preview the final file before saving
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
  const wouldRemoveAll = derived.remainingCount === 0 && derived.total > 0;

  return (
    <div className="space-y-4">
      {/* ── File card ── */}
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-2.5 shadow-sm sm:gap-3 sm:p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive sm:h-10 sm:w-10">
          <File className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
          <p className="text-[11px] text-muted-foreground sm:text-xs">
            {formatSize(file.size)}
            {derived.total > 0 && ` · ${derived.total} page${derived.total !== 1 ? "s" : ""}`}
            {derived.removedCount > 0 && (
              <span className="ml-1 font-medium text-destructive">
                · {derived.removedCount} to delete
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

      {/* ── Bulk toolbar ── */}
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card px-3 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <span className="mr-1 flex items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-bold text-destructive sm:text-xs">
            <Trash2 className="h-3 w-3" />
            {derived.removedCount} of {derived.total} marked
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
          <button
            onClick={selectFirst}
            disabled={derived.total === 0}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 sm:text-xs"
            title="Mark first page"
          >
            <ChevronFirst className="h-3 w-3" /> First
          </button>
          <button
            onClick={selectLast}
            disabled={derived.total === 0}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 sm:text-xs"
            title="Mark last page"
          >
            Last <ChevronLast className="h-3 w-3" />
          </button>
        </div>

        <button
          onClick={() => setShowRangeInput((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 self-start rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors sm:self-auto sm:text-xs",
            showRangeInput
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          <ListFilter className="h-3.5 w-3.5" />
          {showRangeInput ? "Hide range input" : "Type ranges"}
        </button>
      </div>

      {/* ── Range helper ── */}
      {showRangeInput && (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
          <label className="block text-[11px] font-medium text-muted-foreground sm:text-xs">
            Add pages to remove · e.g. <span className="font-mono text-foreground">2, 5-7, 10</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={rangeText}
              onChange={(e) => setRangeText(e.target.value)}
              disabled={isProcessing}
              placeholder="2, 5-7, 10"
              className={cn(
                "w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50",
                parsedRange && !parsedRange.ok ? "border-destructive" : "border-input"
              )}
            />
            <button
              onClick={applyRange}
              disabled={!parsedRange?.ok || isProcessing}
              className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-40"
            >
              Add
            </button>
          </div>
          {parsedRange && !parsedRange.ok && (
            <p className="flex items-center gap-1 text-[11px] text-destructive">
              <AlertCircle className="h-3 w-3" /> {parsedRange.error}
            </p>
          )}
          {parsedRange?.ok && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {parsedRange.ranges.map((r, i) => (
                <span key={i} className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">
                  {r.start === r.end ? `p${r.start}` : `${r.start}–${r.end}`}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Warning: would remove all pages ── */}
      {wouldRemoveAll && (
        <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-xs text-warning-foreground sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <span className="flex-1">
            <strong className="font-semibold">Can't remove every page.</strong> Keep at least
            one page in the output PDF.
          </span>
        </div>
      )}

      {/* ── Page grid ── */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/30 p-2 sm:grid-cols-4 sm:gap-2.5 sm:p-3 md:grid-cols-5 lg:grid-cols-6">
          {pages.map((p) => (
            <PageThumb
              key={p.index}
              page={p}
              marked={removed.has(p.index)}
              disabled={isProcessing}
              onToggle={(shift) => togglePage(p.index, shift)}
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
            <span className="font-medium text-foreground">Click a page</span> to mark it for removal ·{" "}
            <span className="font-medium text-foreground">Shift+click</span> to mark a range
          </span>
        </div>
      </div>

      {/* ── Remaining preview summary ── */}
      {derived.removedCount > 0 && derived.remainingCount > 0 && (
        <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
              <Eye className="h-3.5 w-3.5" /> Remaining pages
            </span>
            <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success sm:text-xs">
              {derived.remainingCount} kept
            </span>
          </div>
          <p className="mt-1.5 break-words text-xs text-foreground sm:text-sm">
            {derived.remainingSummary}
          </p>
        </div>
      )}

      {/* ── Saving indicator ── */}
      {isSaving && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-foreground sm:text-sm">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Removing pages and saving PDF…</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      )}

      {/* ── Remove button ── */}
      <button
        onClick={processPdf}
        disabled={!canRemove}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
      >
        {isSaving ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Saving…</>
        ) : derived.removedCount === 0 ? (
          <><Info className="h-5 w-5" /> Mark pages to remove</>
        ) : wouldRemoveAll ? (
          <><FileX className="h-5 w-5" /> Can't remove every page</>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            Remove {derived.removedCount} page{derived.removedCount !== 1 && "s"} · keep {derived.remainingCount}
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}