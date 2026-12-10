"use client";

import { useState, useCallback, useRef, useEffect, useMemo, memo } from "react";
import * as pdfjsLib from "pdfjs-dist";
import JSZip from "jszip";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Image as ImageIcon, Check, AlertCircle, Info, RotateCcw,
  Download, Archive, Settings2, ChevronDown, ChevronUp,
  StopCircle, Shuffle, Layers, HardDrive, FileImage, Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════ Types ═══════════════════════════ */

type Format = "jpg" | "png" | "webp";

type Result = {
  id: string;
  pageNum: number;
  filename: string;
  blobUrl: string;
  blob: Blob;
  size: number;
  width: number;
  height: number;
};

const FORMATS: Record<Format, { label: string; mime: string; ext: string; supportsQuality: boolean }> = {
  jpg:  { label: "JPG",  mime: "image/jpeg", ext: "jpg",  supportsQuality: true  },
  png:  { label: "PNG",  mime: "image/png",  ext: "png",  supportsQuality: false },
  webp: { label: "WebP", mime: "image/webp", ext: "webp", supportsQuality: true  },
};

const SCALES: { value: number; label: string; dpi: number }[] = [
  { value: 1,   label: "1×",   dpi: 72  },
  { value: 1.5, label: "1.5×", dpi: 108 },
  { value: 2,   label: "2×",   dpi: 144 },
  { value: 3,   label: "3×",   dpi: 216 },
  { value: 4,   label: "4×",   dpi: 288 },
];

/* ═══════════════════════════ Utils ═══════════════════════════ */

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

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
    await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.65);
    canvas.width = 0;
    canvas.height = 0;
    return url;
  } catch {
    return null;
  }
}

async function renderPageToImage(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNum: number,
  scale: number,
  format: Format,
  quality: number,
  grayscale: boolean
): Promise<{ blob: Blob; width: number; height: number } | null> {
  const page = await pdf.getPage(pageNum);
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = Math.max(1, Math.floor(vp.width));
  const h = Math.max(1, Math.floor(vp.height));
  canvas.width = w;
  canvas.height = h;

  if (grayscale) ctx.filter = "grayscale(1)";

  await page.render({ canvasContext: ctx, viewport: vp } as any).promise;

  const fmt = FORMATS[format];
  const q = fmt.supportsQuality ? quality / 100 : undefined;
  const blob = await new Promise<Blob | null>((res) =>
    canvas.toBlob(res, fmt.mime, q)
  );

  canvas.width = 0;
  canvas.height = 0;

  if (!blob) return null;
  return { blob, width: w, height: h };
}

/* ═══════════════════════════ Sub-components ═══════════════════════════ */

const PageThumb = memo(function PageThumb({
  index,
  thumb,
  selected,
  onClick,
}: {
  index: number;
  thumb: string | null;
  selected: boolean;
  onClick: (shift: boolean) => void;
}) {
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

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 [&>svg]:h-4 [&>svg]:w-4">
        {icon}
      </div>
      <span className="text-[10px] uppercase tracking-wide text-gray-500 sm:text-[11px]">{label}</span>
      <span className="text-sm font-bold text-gray-900">{value}</span>
    </div>
  );
}

/* ═══════════════════════════ Main ═══════════════════════════ */

export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [thumbnails, setThumbnails] = useState<(string | null)[]>([]);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());

  const [format, setFormat] = useState<Format>("jpg");
  const [quality, setQuality] = useState(90);
  const [scale, setScale] = useState(2);
  const [grayscale, setGrayscale] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const cancelRef = useRef(false);
  const urlsRef = useRef<string[]>([]);
  const lastClickedRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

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
      setSelectedPages(new Set(Array.from({ length: n }, (_, i) => i)));

      const thumbs: (string | null)[] = new Array(n).fill(null);
      for (let i = 0; i < n; i += 4) {
        const batch: Promise<void>[] = [];
        for (let j = i; j < Math.min(i + 4, n); j++) {
          batch.push(renderThumb(pdf, j + 1).then((url) => { thumbs[j] = url; }));
        }
        await Promise.all(batch);
        setThumbnails([...thumbs]);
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

  /* ─── Page selection ─── */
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
  const selectInvert = () =>
    setSelectedPages(
      new Set(Array.from({ length: totalPages }, (_, i) => i).filter((i) => !selectedPages.has(i)))
    );
  const selectOdd = () =>
    setSelectedPages(new Set(Array.from({ length: totalPages }, (_, i) => i).filter((i) => i % 2 === 0)));
  const selectEven = () =>
    setSelectedPages(new Set(Array.from({ length: totalPages }, (_, i) => i).filter((i) => i % 2 === 1)));

  /* ─── Convert ─── */
  const convert = async () => {
    if (!file || selectedPages.size === 0 || isProcessing) return;

    setIsProcessing(true);
    cancelRef.current = false;
    setError(null);
    setResults([]);
    setProgress(0);

    const pages = [...selectedPages].sort((a, b) => a - b);
    const total = pages.length;
    const baseName = file.name.replace(/\.pdf$/i, "");
    const fmt = FORMATS[format];

    try {
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const newResults: Result[] = [];

      for (let i = 0; i < total; i++) {
        if (cancelRef.current) break;
        const pageNum = pages[i] + 1;
        setProgressLabel(`Rendering page ${pageNum} (${i + 1} of ${total})…`);

        try {
          const out = await renderPageToImage(pdf, pageNum, scale, format, quality, grayscale);
          if (out) {
            const url = URL.createObjectURL(out.blob);
            urlsRef.current.push(url);
            newResults.push({
              id: uid(),
              pageNum,
              filename: `${baseName}-page-${pageNum}.${fmt.ext}`,
              blobUrl: url,
              blob: out.blob,
              size: out.blob.size,
              width: out.width,
              height: out.height,
            });
            setResults([...newResults]);
          }
        } catch (e) {
          console.error(`Page ${pageNum} failed:`, e);
        }

        setProgress(Math.round(((i + 1) / total) * 100));
      }

      await pdf.cleanup();
    } catch (e) {
      console.error(e);
      setError("Couldn't convert this PDF.");
    } finally {
      setIsProcessing(false);
      setProgress(0);
      setProgressLabel("");
    }
  };

  const cancel = () => { cancelRef.current = true; };

  /* ─── ZIP download ─── */
  const downloadZip = async () => {
    if (results.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      for (const r of results) {
        zip.file(r.filename, r.blob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(file?.name || "images").replace(/\.pdf$/i, "")}-${format}.zip`;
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

  /* ─── Reset ─── */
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
    lastClickedRef.current = null;
  };

  const currentFormat = FORMATS[format];
  const totalOutput = useMemo(() => results.reduce((s, r) => s + r.size, 0), [results]);

  /* ═══════════════════════════ SUCCESS VIEW ═══════════════════════════ */
  if (results.length > 0 && !isProcessing) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            {results.length === 1 ? "Image ready!" : `${results.length} images ready!`}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {results.length} page{results.length !== 1 && "s"} rendered as {currentFormat.label}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<ImageIcon />} label="Images" value={String(results.length)} />
          <StatCard icon={<Layers />} label="Format" value={currentFormat.label} />
          <StatCard icon={<HardDrive />} label="Total size" value={formatSize(totalOutput)} />
        </div>

        {results.length > 1 && (
          <button
            onClick={downloadZip}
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

        <div className="grid max-h-96 grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-2 sm:grid-cols-4 sm:gap-3 sm:p-3">
          {results.map((r) => (
            <a
              key={r.id}
              href={r.blobUrl}
              download={r.filename}
              className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-gray-200 bg-white transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
            >
              <img src={r.blobUrl} alt={`Page ${r.pageNum}`} className="h-full w-full object-contain" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-3 text-white">
                <p className="truncate text-[10px] font-medium">p.{r.pageNum}</p>
                <p className="text-[9px] opacity-80">{formatSize(r.size)}</p>
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/40 group-hover:opacity-100">
                <Download className="h-6 w-6 text-white drop-shadow" />
              </div>
            </a>
          ))}
        </div>

        {results.length === 1 && (
          <a
            href={results[0].blobUrl}
            download={results[0].filename}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-green-700 sm:py-4 sm:text-lg"
          >
            <ArrowDown className="h-5 w-5" /> Download image
          </a>
        )}

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <RotateCcw className="h-4 w-4" /> Convert another PDF
        </button>

        <p className="text-center text-xs text-gray-400">
          🔒 Files processed locally in your browser — nothing is uploaded.
        </p>
      </div>
    );
  }

  /* ═══════════════════════════ EMPTY / DROPZONE ═══════════════════════════ */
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
              isDragging ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-500"
            )}
          >
            <UploadCloud className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <p className="text-center text-base font-semibold text-gray-900 sm:text-lg">
            Click or drag a PDF here
          </p>
          <p className="mt-1 text-center text-xs text-gray-500 sm:text-sm">
            Convert pages to JPG, PNG, or WebP — with page preview & quality control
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

  /* ═══════════════════════════ CONFIG VIEW ═══════════════════════════ */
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

      {/* Page selection */}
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
            <Loader2 className="h-3 w-3 animate-spin" /> Loading previews…
          </p>
        )}
        <p className="flex items-center gap-1 text-[10px] text-gray-400 sm:text-xs">
          <Info className="h-3 w-3" /> Tip: <span className="font-medium">Shift + click</span> to select a range
        </p>
      </div>

      {/* Settings (collapsible) */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <button
          onClick={() => setShowSettings((v) => !v)}
          disabled={isProcessing}
          className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-gray-50 disabled:opacity-60 sm:px-4 sm:py-3"
        >
          <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700 sm:text-sm">
            <Settings2 className="h-3.5 w-3.5 text-gray-400" />
            Output settings
            <span className="ml-1 hidden text-[10px] font-normal text-gray-400 sm:inline">
              {currentFormat.label} · {scale}× · {quality}%
              {grayscale && " · gray"}
            </span>
          </span>
          {showSettings ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
        </button>

        {showSettings && (
          <div className="space-y-3 border-t border-gray-100 p-3 sm:p-4">
            {/* Format */}
            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-600 sm:text-xs">Format</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(FORMATS) as Format[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    disabled={isProcessing}
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-xs font-medium transition-all",
                      format === f
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    )}
                  >
                    {FORMATS[f].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution */}
            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-600 sm:text-xs">Resolution</label>
              <div className="grid grid-cols-5 gap-1">
                {SCALES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setScale(s.value)}
                    disabled={isProcessing}
                    className={cn(
                      "flex flex-col items-center rounded-lg border px-1 py-1.5 transition-all",
                      scale === s.value
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <span className={cn("text-xs font-bold", scale === s.value ? "text-primary" : "text-gray-700")}>
                      {s.label}
                    </span>
                    <span className="text-[9px] text-gray-400">{s.dpi} DPI</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quality */}
            {currentFormat.supportsQuality && (
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                  <label className="flex items-center gap-1 font-medium text-gray-600">
                    Quality
                    <span className="text-[10px] font-normal text-gray-400"><Info className="inline h-3 w-3" /></span>
                  </label>
                  <span className="font-bold text-gray-900">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={2}
                  value={quality}
                  onChange={(e) => setQuality(+e.target.value)}
                  disabled={isProcessing}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>30 (small)</span>
                  <span>100 (max)</span>
                </div>
              </div>
            )}

            {/* Grayscale */}
            <label className="flex cursor-pointer items-center justify-between rounded-lg bg-gray-50 p-2.5">
              <span className="flex items-center gap-2 text-xs font-medium text-gray-700">
                <Palette className="h-3.5 w-3.5 text-gray-400" />
                Grayscale
                <span className="text-[10px] font-normal text-gray-400">(saves size)</span>
              </span>
              <input
                type="checkbox"
                checked={grayscale}
                onChange={(e) => setGrayscale(e.target.checked)}
                disabled={isProcessing}
                className="h-4 w-4 accent-primary"
              />
            </label>
          </div>
        )}
      </div>

      {/* Progress */}
      {isProcessing && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-gray-700 sm:text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
              <span className="min-w-0 truncate">{progressLabel || "Starting…"}</span>
            </span>
            <button
              onClick={cancel}
              className="flex shrink-0 items-center gap-1 rounded-md bg-red-100 px-2 py-1 text-[10px] font-semibold text-red-600 transition-colors hover:bg-red-200 sm:text-xs"
            >
              <StopCircle className="h-3 w-3" /> Cancel
            </button>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-primary transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-right text-[10px] font-bold text-gray-700 sm:text-xs">{progress}%</div>
        </div>
      )}

      {/* Convert button */}
      <button
        onClick={convert}
        disabled={isProcessing || selectedPages.size === 0}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
      >
        {isProcessing ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Converting…</>
        ) : selectedPages.size === 0 ? (
          <>Select at least one page</>
        ) : (
          <><FileImage className="h-5 w-5" /> Convert {selectedPages.size} page{selectedPages.size !== 1 && "s"} to {currentFormat.label}</>
        )}
      </button>

      <p className="text-center text-xs text-gray-400">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}