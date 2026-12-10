"use client";

import { useState, useCallback, useRef, useEffect, useMemo, memo } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Scissors, Split, Layers, Hash, Check, Download, RotateCcw,
  AlertCircle, Info, Files, Archive, Shuffle, FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type Mode = "extract" | "ranges" | "everyN" | "each";
type Result = { id: string; name: string; url: string; size: number; pageCount: number };

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

type Range = { start: number; end: number };
type ParseResult = { ok: true; ranges: Range[] } | { ok: false; error: string };

function parseRanges(input: string, totalPages: number): ParseResult {
  const parts = input.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return { ok: false, error: "Enter at least one page range" };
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

/* ═══════════════════════════════ Thumbnail renderer ═══════════════════════════════ */

async function renderPageThumb(
  pdf: pdfjsLib.PDFDocumentProxy,
  num: number
): Promise<string | null> {
  try {
    const page = await pdf.getPage(num);
    const vp = page.getViewport({ scale: 0.4 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = vp.width;
    canvas.height = vp.height;
    await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.65);
    canvas.width = canvas.height = 0;
    return url;
  } catch {
    return null;
  }
}

/* ═══════════════════════════════ Page Thumb Card ═══════════════════════════════ */

const PageThumb = memo(function PageThumb({
  index, thumb, selected, onClick,
}: { index: number; thumb: string | null; selected: boolean; onClick: (shift: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={(e) => onClick(e.shiftKey)}
      className={cn(
        "group relative aspect-[3/4] overflow-hidden rounded-lg border-2 bg-white transition-all",
        selected
          ? "border-primary shadow-md ring-2 ring-primary/20"
          : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
      )}
      aria-label={`Page ${index + 1}${selected ? " selected" : ""}`}
      aria-pressed={selected}
    >
      {thumb ? (
        <img src={thumb} alt="" className="h-full w-full object-contain" loading="lazy" />
      ) : (
        <div className="flex h-full items-center justify-center text-gray-300">
          <Loader2 className="h-4 w-4 animate-spin" />
        </div>
      )}
      <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">
        {index + 1}
      </span>
      <span
        className={cn(
          "absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full transition-all",
          selected ? "bg-primary text-white" : "border-2 border-white/80 bg-black/20"
        )}
      >
        {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
      </span>
    </button>
  );
});

/* ═══════════════════════════════ Mode Card ═══════════════════════════════ */

const MODES: { key: Mode; label: string; desc: string; icon: typeof Scissors }[] = [
  { key: "extract", label: "Extract pages",  desc: "Pick pages → 1 PDF",    icon: Check },
  { key: "ranges",  label: "Split by ranges", desc: "Each range → its own", icon: Layers },
  { key: "everyN",  label: "Every N pages",  desc: "Split into chunks",     icon: Split },
  { key: "each",    label: "Each page",      desc: "1 PDF per page",        icon: FileText },
];

const ModeCard = memo(function ModeCard({
  m, active, onClick, disabled,
}: { m: typeof MODES[number]; active: boolean; onClick: () => void; disabled: boolean }) {
  const Icon = m.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex flex-col items-start gap-1 rounded-xl border-2 p-2.5 text-left transition-all sm:p-3",
        active
          ? "border-primary bg-primary/5 shadow-sm"
          : "border-gray-200 hover:border-gray-300",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-gray-400")} />
      <span className="text-xs font-semibold leading-tight text-gray-900 sm:text-sm">{m.label}</span>
      <span className="text-[10px] leading-tight text-gray-500 sm:text-[11px]">{m.desc}</span>
    </button>
  );
});

/* ═══════════════════════════════ Main ═══════════════════════════════ */

export function SplitTool() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [thumbnails, setThumbnails] = useState<(string | null)[]>([]);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [mode, setMode] = useState<Mode>("extract");
  const [rangesInput, setRangesInput] = useState("");
  const [everyN, setEveryN] = useState(5);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [zipping, setZipping] = useState(false);

  const lastClickedRef = useRef<number | null>(null);
  const urlsRef = useRef<string[]>([]);
  const fileRef = useRef<File | null>(null);

  useEffect(() => { fileRef.current = file; }, [file]);
  useEffect(() => {
    return () => { urlsRef.current.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  /* ────────────────── File loading + thumbnails ────────────────── */
  const loadFile = useCallback(async (f: File) => {
    if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      return;
    }
    setFile(f);
    setResults([]);
    setSelectedPages(new Set());
    setThumbnails([]);
    setTotalPages(0);
    setError(null);
    setThumbsLoading(true);

    try {
      const buf = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const n = pdf.numPages;
      setTotalPages(n);

      const thumbs: (string | null)[] = new Array(n).fill(null);
      // Batch render so the UI stays responsive on 100+ page PDFs
      for (let i = 0; i < n; i += 4) {
        const batch = [] as Promise<void>[];
        for (let j = i; j < Math.min(i + 4, n); j++) {
          batch.push(
            renderPageThumb(pdf, j + 1).then((url) => { thumbs[j] = url; })
          );
        }
        await Promise.all(batch);
        setThumbnails([...thumbs]);
        // yield to browser
        await new Promise((r) => setTimeout(r, 0));
      }
      pdf.cleanup();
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

  /* ────────────────── Page selection ────────────────── */
  const togglePage = useCallback((index: number, shiftKey: boolean) => {
    setSelectedPages((prev) => {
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

  const selectAll    = () => setSelectedPages(new Set(Array.from({ length: totalPages }, (_, i) => i)));
  const selectNone   = () => setSelectedPages(new Set());
  const selectInvert = () => setSelectedPages(new Set(
    Array.from({ length: totalPages }, (_, i) => i).filter((i) => !selectedPages.has(i))
  ));
  const selectOdd    = () => setSelectedPages(new Set(
    Array.from({ length: totalPages }, (_, i) => i).filter((i) => i % 2 === 0)  // 1-indexed odd
  ));
  const selectEven   = () => setSelectedPages(new Set(
    Array.from({ length: totalPages }, (_, i) => i).filter((i) => i % 2 === 1)  // 1-indexed even
  ));

  /* ────────────────── Derived data ────────────────── */
  const parsedRanges = useMemo(
    () => (mode === "ranges" && rangesInput.trim()
      ? parseRanges(rangesInput, totalPages)
      : null),
    [mode, rangesInput, totalPages]
  );

  const everyNChunks = useMemo(() => {
    if (totalPages === 0 || everyN < 1) return [];
    const chunks: Range[] = [];
    for (let i = 0; i < totalPages; i += everyN) {
      chunks.push({ start: i + 1, end: Math.min(i + everyN, totalPages) });
    }
    return chunks;
  }, [totalPages, everyN]);

  const planCount = useMemo(() => {
    if (!file) return 0;
    if (mode === "extract") return selectedPages.size > 0 ? 1 : 0;
    if (mode === "ranges") return parsedRanges?.ok ? parsedRanges.ranges.length : 0;
    if (mode === "everyN") return everyNChunks.length;
    if (mode === "each") return totalPages;
    return 0;
  }, [mode, file, selectedPages.size, parsedRanges, everyNChunks.length, totalPages]);

  const canSplit = useMemo(() => {
    if (!file || isProcessing || totalPages === 0) return false;
    if (mode === "extract") return selectedPages.size > 0;
    if (mode === "ranges") return parsedRanges?.ok === true;
    if (mode === "everyN") return everyN >= 1 && everyNChunks.length > 0;
    if (mode === "each") return totalPages > 0;
    return false;
  }, [file, isProcessing, totalPages, mode, selectedPages.size, parsedRanges, everyN, everyNChunks.length]);

  /* ────────────────── Execute split ────────────────── */
  const executeSplit = async () => {
    if (!file || !canSplit) return;

    const plan: { pages: number[]; label: string }[] = [];
    const baseName = file.name.replace(/\.pdf$/i, "");

    if (mode === "extract") {
      const pages = [...selectedPages].sort((a, b) => a - b);
      plan.push({ pages, label: "extracted" });
    } else if (mode === "ranges" && parsedRanges?.ok) {
      parsedRanges.ranges.forEach((r, i) => {
        const pages: number[] = [];
        for (let p = r.start - 1; p <= r.end - 1; p++) pages.push(p);
        plan.push({ pages, label: `range-${i + 1}` });
      });
    } else if (mode === "everyN") {
      everyNChunks.forEach((r, i) => {
        const pages: number[] = [];
        for (let p = r.start - 1; p <= r.end - 1; p++) pages.push(p);
        plan.push({ pages, label: `part-${i + 1}` });
      });
    } else if (mode === "each") {
      for (let i = 0; i < totalPages; i++) {
        plan.push({ pages: [i], label: `page-${i + 1}` });
      }
    }

    if (plan.length === 0) return;

    setIsProcessing(true);
    setError(null);
    setResults([]);
    setProgress(0);

    try {
      const buf = await file.arrayBuffer();
      const srcPdf = await PDFDocument.load(buf, { ignoreEncryption: true });
      const newResults: Result[] = [];

      for (let i = 0; i < plan.length; i++) {
        const { pages, label } = plan[i];
        setProgressLabel(`Creating ${i + 1} of ${plan.length}…`);

        const outPdf = await PDFDocument.create();
        const copied = await outPdf.copyPages(srcPdf, pages);
        copied.forEach((p) => outPdf.addPage(p));
        const bytes = await outPdf.save();
        const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);

        newResults.push({
          id: uid(),
          name: `${baseName}-${label}.pdf`,
          url,
          size: blob.size,
          pageCount: pages.length,
        });
        setResults([...newResults]);
        setProgress(Math.round(((i + 1) / plan.length) * 100));
      }
      setProgressLabel("");
    } catch (e) {
      console.error(e);
      setError("Couldn't split this PDF. It may be encrypted or corrupted.");
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  /* ────────────────── Download all as ZIP ────────────────── */
  const downloadAllZip = async () => {
    if (results.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      await Promise.all(
        results.map(async (r) => {
          const blob = await fetch(r.url).then((res) => res.blob());
          zip.file(r.name, blob);
        })
      );
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(file?.name || "split").replace(/\.pdf$/i, "")}-split.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error(e);
      setError("Couldn't build ZIP. Try downloading files one by one.");
    } finally {
      setZipping(false);
    }
  };

  /* ────────────────── Reset ────────────────── */
  const reset = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setFile(null);
    setTotalPages(0);
    setThumbnails([]);
    setSelectedPages(new Set());
    setResults([]);
    setError(null);
    setProgress(0);
    setRangesInput("");
    lastClickedRef.current = null;
  };

  /* ═══════════════════════════════ SUCCESS VIEW ═══════════════════════════════ */
  if (results.length > 0 && !isProcessing) {
    const totalBytes = results.reduce((s, r) => s + r.size, 0);
    const totalPagesOut = results.reduce((s, r) => s + r.pageCount, 0);
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            {results.length === 1 ? "PDF created!" : `${results.length} PDFs created!`}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {totalPagesOut} page{totalPagesOut !== 1 && "s"} · {formatSize(totalBytes)}
          </p>
        </div>

        {results.length > 1 && (
          <button
            onClick={downloadAllZip}
            disabled={zipping}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:py-4 sm:text-lg"
          >
            {zipping ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Preparing ZIP…</>
            ) : (
              <><Archive className="h-5 w-5" /> Download all as ZIP ({results.length})</>
            )}
          </button>
        )}

        <div className="max-h-80 space-y-1.5 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-2">
          {results.map((r) => (
            <a
              key={r.id}
              href={r.url}
              download={r.name}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-red-100 text-red-600">
                <File className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-gray-900 sm:text-sm">{r.name}</p>
                <p className="text-[10px] text-gray-500 sm:text-xs">
                  {r.pageCount} page{r.pageCount !== 1 && "s"} · {formatSize(r.size)}
                </p>
              </div>
              <Download className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            </a>
          ))}
        </div>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <RotateCcw className="h-4 w-4" /> Split another PDF
        </button>

        <p className="text-center text-xs text-gray-400">
          🔒 Files processed locally in your browser — nothing is uploaded.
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
              : "border-gray-300 bg-gray-50 hover:bg-gray-100/60"
          )}
        >
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => { if (e.target.files?.[0]) loadFile(e.target.files[0]); e.target.value = ""; }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Upload PDF"
          />
          <div className={cn(
            "mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-all sm:h-14 sm:w-14",
            isDragging ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-500"
          )}>
            <UploadCloud className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <p className="text-center text-base font-semibold text-gray-900 sm:text-lg">
            Click or drag a PDF here
          </p>
          <p className="mt-1 text-center text-xs text-gray-500 sm:text-sm">
            Visual page picker, range split, or one PDF per page
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 sm:text-sm">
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
      <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm sm:gap-3 sm:p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 sm:h-10 sm:w-10">
          <File className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">{file.name}</p>
          <p className="text-[11px] text-gray-500 sm:text-xs">
            {formatSize(file.size)}
            {totalPages > 0 && ` · ${totalPages} page${totalPages !== 1 ? "s" : ""}`}
          </p>
        </div>
        <button
          onClick={reset}
          disabled={isProcessing}
          className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Mode selector */}
      <div className="space-y-2">
        <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500 sm:text-sm">Split mode</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODES.map((m) => (
            <ModeCard
              key={m.key}
              m={m}
              active={mode === m.key}
              onClick={() => setMode(m.key)}
              disabled={isProcessing}
            />
          ))}
        </div>
      </div>

      {/* Mode-specific UI */}
      {mode === "extract" && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600 sm:text-sm">
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary sm:text-xs">
                {selectedPages.size} / {totalPages}
              </span>
              <span className="text-gray-500">pages selected</span>
            </div>
            <div className="flex flex-wrap items-center gap-0.5">
              <button onClick={selectAll}    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:text-xs"><Check className="h-3 w-3" /> All</button>
              <button onClick={selectNone}   className="rounded-lg px-2 py-1 text-[10px] font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:text-xs">None</button>
              <button onClick={selectInvert} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:text-xs"><Shuffle className="h-3 w-3" /> Invert</button>
              <button onClick={selectOdd}    className="rounded-lg px-2 py-1 text-[10px] font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:text-xs">Odd</button>
              <button onClick={selectEven}   className="rounded-lg px-2 py-1 text-[10px] font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:text-xs">Even</button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-gray-200 bg-gray-50 p-2 sm:grid-cols-6 sm:gap-2 sm:p-3 md:grid-cols-8 lg:grid-cols-10">
            {Array.from({ length: totalPages }).map((_, i) => (
              <PageThumb
                key={i}
                index={i}
                thumb={thumbnails[i] ?? null}
                selected={selectedPages.has(i)}
                onClick={(shift) => togglePage(i, shift)}
              />
            ))}
          </div>
          {thumbsLoading && (
            <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading page previews…
            </p>
          )}
          <p className="flex items-center gap-1 text-[10px] text-gray-400 sm:text-xs">
            <Info className="h-3 w-3" /> Tip: <span className="font-medium">Shift + click</span> to select a range
          </p>
        </div>
      )}

      {mode === "ranges" && (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700 sm:text-sm">
            Page ranges <span className="font-normal text-gray-400">(e.g. 1-3, 5, 8-10)</span>
          </label>
          <input
            type="text"
            value={rangesInput}
            onChange={(e) => setRangesInput(e.target.value)}
            disabled={isProcessing}
            placeholder="1-3, 5, 8-10"
            className={cn(
              "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20",
              parsedRanges && !parsedRanges.ok ? "border-red-300" : "border-gray-300"
            )}
          />
          {parsedRanges && !parsedRanges.ok && (
            <p className="flex items-center gap-1 text-xs text-red-600">
              <AlertCircle className="h-3 w-3" /> {parsedRanges.error}
            </p>
          )}
          {parsedRanges?.ok && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {parsedRanges.ranges.map((r, i) => (
                <span key={i} className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  {r.start === r.end ? `p${r.start}` : `${r.start}–${r.end}`}
                  <span className="ml-1 text-primary/60">→ file {i + 1}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {mode === "everyN" && (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700 sm:text-sm">
            Pages per file
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={totalPages || 1}
              value={everyN}
              onChange={(e) => setEveryN(Math.max(1, parseInt(e.target.value) || 1))}
              disabled={isProcessing}
              className="w-24 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <span className="text-xs text-gray-500">→ {everyNChunks.length} file{everyNChunks.length !== 1 && "s"}</span>
          </div>
          {everyNChunks.length > 0 && everyNChunks.length <= 12 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {everyNChunks.map((r, i) => (
                <span key={i} className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600">
                  {r.start === r.end ? `p${r.start}` : `${r.start}–${r.end}`}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {mode === "each" && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs text-blue-800 sm:text-sm">
          <Info className="h-4 w-4 shrink-0" />
          <span>Creates <strong>{totalPages}</strong> separate PDF file{totalPages !== 1 && "s"} — one per page.</span>
        </div>
      )}

      {/* Progress */}
      {isProcessing && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <div className="flex items-center justify-between text-xs text-gray-700 sm:text-sm">
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              {progressLabel || "Processing…"}
            </span>
            <span className="font-bold text-gray-900">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-primary transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Split button */}
      <button
        onClick={executeSplit}
        disabled={!canSplit || isProcessing}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
      >
        {isProcessing ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Splitting…</>
        ) : (
          <>
            <Scissors className="h-5 w-5" />
            {planCount === 0
              ? "Choose pages or a mode"
              : `Split into ${planCount} PDF${planCount !== 1 ? "s" : ""}`}
          </>
        )}
      </button>

      <p className="text-center text-xs text-gray-400">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}