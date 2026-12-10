"use client";

import { useState, useCallback, useEffect, useRef, useMemo, memo } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2, Zap,
  Settings2, Sliders, Trash2, RotateCcw, ChevronDown, ChevronUp,
  Download, Clock, TrendingDown, AlertCircle, Info, Gauge,
  Sparkles, StopCircle, Files,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type Preset = "web" | "email" | "print" | "archive" | "custom";

type Settings = {
  preset: Preset;
  dpi: number;
  quality: number; // 10-100
  grayscale: boolean;
};

type PendingFile = {
  id: string;
  file: File;
  thumbUrl: string | null;
  loading: boolean;
  pageCount: number | null;
  error: boolean;
};

type Result = {
  id: string;
  name: string;
  originalSize: number;
  newSize: number;
  pageCount: number;
  downloadUrl: string;
  timeMs: number;
};

/* ═══════════════════════════════ Constants ═══════════════════════════════ */

const PRESET_SETTINGS: Record<Exclude<Preset, "custom">, { dpi: number; quality: number; grayscale: boolean }> = {
  web:     { dpi: 96,  quality: 55, grayscale: false },
  email:   { dpi: 72,  quality: 45, grayscale: false },
  print:   { dpi: 200, quality: 85, grayscale: false },
  archive: { dpi: 150, quality: 85, grayscale: false },
};

const PRESET_INFO: Record<Exclude<Preset, "custom">, { label: string; desc: string; icon: any }> = {
  web:     { label: "Web",     desc: "Smallest",  icon: Zap },
  email:   { label: "Email",   desc: "Tiny",      icon: Download },
  print:   { label: "Print",   desc: "High res",  icon: Sparkles },
  archive: { label: "Archive", desc: "Balanced",  icon: Files },
};

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const formatSize = (bytes: number) => {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 / 1024).toFixed(2) + " MB";
};

const estimatedPerPageKB = (s: Settings) =>
  Math.max(15, Math.round(((s.dpi / 72) ** 2) * 60 * (s.quality / 55)));

/* ═══════════════════════════════ Rendering ═══════════════════════════════ */

async function renderThumbnail(file: File): Promise<{ url: string; pages: number } | null> {
  try {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const page = await pdf.getPage(1);
    const vp = page.getViewport({ scale: 0.4 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) { pdf.cleanup(); return null; }
    canvas.width = vp.width;
    canvas.height = vp.height;
    await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;
    const url = canvas.toDataURL("image/jpeg", 0.7);
    const pages = pdf.numPages;
    pdf.cleanup();
    canvas.width = canvas.height = 0;
    return { url, pages };
  } catch {
    return null;
  }
}

/* ═══════════════════════════════ Compression ═══════════════════════════════ */

async function compressFile(
  file: File,
  settings: Settings,
  onProgress: (pageNum: number, totalPages: number) => void,
  shouldCancel: () => boolean
): Promise<Result | null> {
  const start = performance.now();
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  const newPdf = await PDFDocument.create();

  const scale = settings.dpi / 72;
  const jpegQ = settings.quality / 100;
  const total = pdf.numPages;

  for (let i = 1; i <= total; i++) {
    if (shouldCancel()) { pdf.cleanup(); return null; }

    const page = await pdf.getPage(i);
    const renderVp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    canvas.width = Math.max(1, Math.floor(renderVp.width));
    canvas.height = Math.max(1, Math.floor(renderVp.height));
    if (settings.grayscale) ctx.filter = "grayscale(1)";

    await page.render({ canvasContext: ctx, viewport: renderVp, canvas } as any).promise;

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, "image/jpeg", jpegQ)
    );
    canvas.width = canvas.height = 0; // free memory immediately
    if (!blob) continue;

    const img = await newPdf.embedJpg(await blob.arrayBuffer());
    const origVp = page.getViewport({ scale: 1 });
    const pdfPage = newPdf.addPage([origVp.width, origVp.height]);
    pdfPage.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });

    onProgress(i, total);
  }

  pdf.cleanup();
  const bytes = await newPdf.save();
  const outBlob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(outBlob);

  return {
    id: uid(),
    name: file.name,
    originalSize: file.size,
    newSize: outBlob.size,
    pageCount: total,
    downloadUrl: url,
    timeMs: Math.round(performance.now() - start),
  };
}

/* ═══════════════════════════════ Preset Card ═══════════════════════════════ */

const PresetCard = memo(function PresetCard({
  preset, active, onClick, disabled,
}: { preset: Exclude<Preset, "custom">; active: boolean; onClick: () => void; disabled: boolean }) {
  const info = PRESET_INFO[preset];
  const Icon = info.icon;
  const s = PRESET_SETTINGS[preset];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex flex-col items-center gap-1 rounded-xl border-2 p-3 transition-all sm:p-4",
        active ? "border-primary bg-primary/5 shadow-sm" : "border-gray-200 hover:border-gray-300",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <Icon className={cn("h-5 w-5 sm:h-6 sm:w-6", active ? "text-primary" : "text-gray-400")} />
      <span className="text-sm font-semibold text-gray-900">{info.label}</span>
      <span className="text-center text-[10px] leading-tight text-gray-500 sm:text-xs">{info.desc}</span>
      <span className="mt-0.5 text-[9px] text-gray-400">{s.dpi} DPI · {s.quality}%</span>
    </button>
  );
});

/* ═══════════════════════════════ Pending File Row ═══════════════════════════════ */

const PendingRow = memo(function PendingRow({
  entry, onRemove, disabled,
}: { entry: PendingFile; onRemove: () => void; disabled: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-2 rounded-lg border bg-white p-2 transition-all sm:gap-3 sm:p-2.5",
      entry.error ? "border-red-200 bg-red-50/30" : "border-gray-200"
    )}>
      <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded border border-gray-200 bg-gray-50 sm:h-14 sm:w-11">
        {entry.thumbUrl ? (
          <img src={entry.thumbUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            {entry.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <File className="h-4 w-4" />}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">{entry.file.name}</p>
        <p className="truncate text-[11px] text-gray-500 sm:text-xs">
          {formatSize(entry.file.size)}
          {" · "}
          {entry.loading ? (
            "reading…"
          ) : entry.error ? (
            <span className="font-medium text-red-500">unreadable PDF</span>
          ) : (
            `${entry.pageCount} page${entry.pageCount !== 1 ? "s" : ""}`
          )}
        </p>
      </div>
      <button
        onClick={onRemove}
        disabled={disabled}
        className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40 sm:p-2"
        aria-label={`Remove ${entry.file.name}`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
});

/* ═══════════════════════════════ Result Row ═══════════════════════════════ */

const ResultRow = memo(function ResultRow({ r }: { r: Result }) {
  const saved = Math.max(0, 1 - r.newSize / r.originalSize);
  const savedPct = Math.round(saved * 100);
  const ratio = (r.originalSize / Math.max(1, r.newSize)).toFixed(1);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-600">
          <CheckCircle2 className="h-4 w-4" />
        </div>
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">{r.name}</p>
        <span className={cn(
          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
          savedPct > 0 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
        )}>
          {savedPct > 0 ? `−${savedPct}%` : "No gain"}
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-2 text-xs">
        <span className="text-gray-400 line-through">{formatSize(r.originalSize)}</span>
        <ArrowDown className="h-3 w-3 rotate-[-90deg] text-gray-400" />
        <span className="font-bold text-green-600">{formatSize(r.newSize)}</span>
        {savedPct > 0 && (
          <span className="ml-auto text-[10px] text-gray-400">{ratio}× smaller</span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-3 text-[10px] text-gray-400">
        <span className="flex items-center gap-0.5"><Files className="h-3 w-3" /> {r.pageCount} pages</span>
        <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" /> {(r.timeMs / 1000).toFixed(1)}s</span>
      </div>

      <a
        href={r.downloadUrl}
        download={`compressed-${r.name}`}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-700"
      >
        <Download className="h-3.5 w-3.5" /> Download
      </a>
    </div>
  );
});

/* ═══════════════════════════════ Main ═══════════════════════════════ */

export function CompressTool() {
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [settings, setSettings] = useState<Settings>({
    preset: "web",
    dpi: 96, quality: 55, grayscale: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState("");
  const [pageInfo, setPageInfo] = useState<{ cur: number; total: number } | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [advanced, setAdvanced] = useState(false);

  const cancelRef = useRef(false);
  const urlsRef = useRef<string[]>([]);
  const pendingRef = useRef<PendingFile[]>([]);

  useEffect(() => { pendingRef.current = pending; }, [pending]);
  useEffect(() => () => { urlsRef.current.forEach((u) => URL.revokeObjectURL(u)); }, []);

  /* ── Add files ── */
  const addFiles = useCallback(async (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const pdfs = arr.filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    const skipped = arr.length - pdfs.length;

    const existing = new Set(pendingRef.current.map((p) => `${p.file.name}|${p.file.size}`));
    const fresh = pdfs.filter((f) => !existing.has(`${f.name}|${f.size}`));
    const dupes = pdfs.length - fresh.length;

    if (skipped || dupes) {
      const parts: string[] = [];
      if (skipped) parts.push(`${skipped} non-PDF skipped`);
      if (dupes) parts.push(`${dupes} duplicate${dupes > 1 ? "s" : ""} ignored`);
      setError(parts.join(" · "));
    } else setError(null);

    if (!fresh.length) return;

    const entries: PendingFile[] = fresh.map((file) => ({
      id: uid(), file, thumbUrl: null, loading: true, pageCount: null, error: false,
    }));
    setPending((p) => [...p, ...entries]);

    await Promise.all(entries.map(async (e) => {
      const info = await renderThumbnail(e.file);
      setPending((p) => p.map((x) => x.id === e.id
        ? { ...x, thumbUrl: info?.url ?? null, pageCount: info?.pages ?? null, loading: false, error: !info }
        : x
      ));
    }));
  }, []);

  const onDropZone = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const isFileDrag = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes("Files");

  /* ── Settings ── */
  const applyPreset = (p: Exclude<Preset, "custom">) => {
    const s = PRESET_SETTINGS[p];
    setSettings({ preset: p, dpi: s.dpi, quality: s.quality, grayscale: s.grayscale });
  };

  const setDpi = (v: number) => setSettings((s) => ({ ...s, dpi: v, preset: "custom" }));
  const setQuality = (v: number) => setSettings((s) => ({ ...s, quality: v, preset: "custom" }));
  const setGrayscale = (v: boolean) => setSettings((s) => ({ ...s, grayscale: v, preset: "custom" }));

  /* ── Estimates ── */
  const estimate = useMemo(() => {
    const validFiles = pending.filter((p) => !p.error);
    const totalOrig = validFiles.reduce((s, f) => s + f.file.size, 0);
    const totalPages = validFiles.reduce((s, f) => s + (f.pageCount ?? 0), 0);
    if (!totalPages) return null;
    const perPage = estimatedPerPageKB(settings) * 1024;
    const est = Math.min(totalOrig, totalPages * perPage);
    return { totalOrig, totalPages, est, savedPct: Math.round((1 - est / Math.max(1, totalOrig)) * 100) };
  }, [pending, settings]);

  /* ── Compress all ── */
  const compressAll = async () => {
    const valid = pending.filter((p) => !p.error);
    if (!valid.length || isProcessing) return;

    setIsProcessing(true);
    cancelRef.current = false;
    setError(null);
    setResults([]);
    setProgress(0);

    const total = valid.length;
    const newResults: Result[] = [];

    for (let i = 0; i < total; i++) {
      if (cancelRef.current) break;
      const pf = valid[i];
      setCurrentFile(pf.file.name);
      setPageInfo(null);
      const sliceStart = (i / total) * 100;
      const sliceSize = 100 / total;

      try {
        const r = await compressFile(
          pf.file, settings,
          (cur, tot) => {
            setPageInfo({ cur, total: tot });
            setProgress(Math.round(sliceStart + (cur / tot) * sliceSize));
          },
          () => cancelRef.current
        );
        if (r) {
          newResults.push(r);
          urlsRef.current.push(r.downloadUrl);
          setResults([...newResults]);
        }
      } catch (err) {
        console.error("Compression error:", pf.file.name, err);
        setError(`Could not compress "${pf.file.name}" — it may be encrypted or corrupted.`);
      }
    }

    setIsProcessing(false);
    setCurrentFile("");
    setPageInfo(null);
    setProgress(0);
  };

  const cancel = () => { cancelRef.current = true; };

  const downloadAll = () => {
    results.forEach((r, i) => {
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = r.downloadUrl;
        a.download = `compressed-${r.name}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }, i * 400);
    });
  };

  const resetAll = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setPending([]);
    setResults([]);
    setError(null);
    setProgress(0);
    setCurrentFile("");
    setPageInfo(null);
  };

  const totals = useMemo(() => ({
    orig: results.reduce((s, r) => s + r.originalSize, 0),
    new: results.reduce((s, r) => s + r.newSize, 0),
  }), [results]);

  /* ═══════════════════════════ SUCCESS VIEW ═══════════════════════════ */
  if (results.length > 0 && !isProcessing) {
    const savedPct = Math.round((1 - totals.new / Math.max(1, totals.orig)) * 100);
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            {results.length === 1 ? "PDF compressed!" : `${results.length} PDFs compressed!`}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Saved <strong className="text-green-600">{savedPct}%</strong> — {formatSize(totals.orig - totals.new)} less
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:gap-3 sm:p-4">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-wide text-gray-500 sm:text-xs">Original</p>
            <p className="text-sm font-bold text-gray-700 line-through sm:text-base">{formatSize(totals.orig)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-wide text-green-600 sm:text-xs">New size</p>
            <p className="text-sm font-bold text-green-600 sm:text-base">{formatSize(totals.new)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-wide text-gray-500 sm:text-xs">Saved</p>
            <p className="flex items-center justify-center gap-0.5 text-sm font-bold text-gray-900 sm:text-base">
              <TrendingDown className="h-3.5 w-3.5" /> {savedPct}%
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {results.map((r) => <ResultRow key={r.id} r={r} />)}
        </div>

        {results.length > 1 && (
          <button
            onClick={downloadAll}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-green-700 sm:py-4 sm:text-lg"
          >
            <Download className="h-5 w-5" /> Download all ({results.length})
          </button>
        )}

        <button
          onClick={resetAll}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <RotateCcw className="h-4 w-4" /> Compress more files
        </button>

        <p className="text-center text-xs text-gray-400">
          🔒 Files processed locally in your browser — nothing is uploaded.
        </p>
      </div>
    );
  }

  /* ═══════════════════════════ MAIN VIEW ═══════════════════════════ */
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Dropzone */}
      <div
        onDragOver={(e) => { if (isFileDrag(e)) { e.preventDefault(); setIsDragging(true); } }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        onDrop={onDropZone}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 transition-all sm:p-7",
          isDragging
            ? "scale-[1.01] border-primary bg-primary/5 shadow-md"
            : "border-gray-300 bg-gray-50 hover:bg-gray-100/60"
        )}
      >
        <input
          type="file"
          multiple
          accept=".pdf,application/pdf"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label="Upload PDF files"
        />
        <div className={cn(
          "mb-3 flex h-11 w-11 items-center justify-center rounded-full transition-all sm:h-14 sm:w-14",
          isDragging ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-500"
        )}>
          <UploadCloud className="h-5 w-5 sm:h-7 sm:w-7" />
        </div>
        <p className="text-center text-sm font-semibold text-gray-900 sm:text-lg">
          {pending.length === 0 ? "Click or drag PDF files here" : "Add more PDFs"}
        </p>
        <p className="mt-1 text-center text-xs text-gray-500 sm:text-sm">
          One or many files — compress everything at once
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="text-amber-600 hover:text-amber-800" aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {pending.length > 0 && (
        <>
          {/* Pending files */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500 sm:text-sm">
                Files ({pending.length})
              </h3>
              <button
                onClick={resetAll}
                disabled={isProcessing}
                className="flex items-center gap-1 text-xs text-gray-400 transition-colors hover:text-red-500 disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" /> Remove all
              </button>
            </div>
            {pending.map((p) => (
              <PendingRow
                key={p.id}
                entry={p}
                disabled={isProcessing}
                onRemove={() => setPending((arr) => arr.filter((x) => x.id !== p.id))}
              />
            ))}
          </div>

          {/* Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 sm:text-sm">
                <Gauge className="h-3.5 w-3.5" /> Compression level
              </h3>
              <button
                onClick={() => setAdvanced((v) => !v)}
                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <Settings2 className="h-3 w-3" />
                {advanced ? "Hide" : "Advanced"}
                {advanced ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(PRESET_SETTINGS) as Array<Exclude<Preset, "custom">>).map((p) => (
                <PresetCard
                  key={p}
                  preset={p}
                  active={settings.preset === p}
                  onClick={() => applyPreset(p)}
                  disabled={isProcessing}
                />
              ))}
            </div>

            {/* Advanced panel */}
            {advanced && (
              <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50/50 p-3 sm:p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  <Sliders className="h-3.5 w-3.5" />
                  Custom settings
                  {settings.preset === "custom" && (
                    <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">Custom</span>
                  )}
                </div>

                {/* DPI */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label className="font-medium text-gray-700">
                      Resolution (DPI)
                      <span className="ml-1 text-[10px] text-gray-400" title="Higher DPI = sharper images, larger files">
                        <Info className="inline h-3 w-3" />
                      </span>
                    </label>
                    <span className="font-bold text-gray-900">{settings.dpi}</span>
                  </div>
                  <input
                    type="range" min={72} max={300} step={4}
                    value={settings.dpi}
                    onChange={(e) => setDpi(+e.target.value)}
                    disabled={isProcessing}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>72 (screen)</span><span>300 (print)</span>
                  </div>
                </div>

                {/* Quality */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label className="font-medium text-gray-700">Image quality</label>
                    <span className="font-bold text-gray-900">{settings.quality}%</span>
                  </div>
                  <input
                    type="range" min={10} max={100} step={5}
                    value={settings.quality}
                    onChange={(e) => setQuality(+e.target.value)}
                    disabled={isProcessing}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>10 (blurry)</span><span>100 (lossless-ish)</span>
                  </div>
                </div>

                {/* Grayscale */}
                <label className="flex cursor-pointer items-center justify-between rounded-lg bg-white p-2.5">
                  <span className="flex items-center gap-2 text-xs font-medium text-gray-700">
                    <Sparkles className="h-3.5 w-3.5 text-gray-400" />
                    Grayscale
                    <span className="text-[10px] font-normal text-gray-400">(saves ~40%)</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.grayscale}
                    onChange={(e) => setGrayscale(e.target.checked)}
                    disabled={isProcessing}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Estimate */}
          {estimate && (
            <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs sm:text-sm">
              <span className="flex items-center gap-1.5 text-blue-800">
                <Info className="h-3.5 w-3.5" /> Estimated output
              </span>
              <span className="font-bold text-blue-900">
                ~{formatSize(estimate.est)}{" "}
                {estimate.savedPct > 0 && (
                  <span className="text-green-600">(−{estimate.savedPct}%)</span>
                )}
              </span>
            </div>
          )}

          {/* Progress */}
          {isProcessing && (
            <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-gray-700 sm:text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
                  <span className="min-w-0 truncate">
                    {pageInfo
                      ? `Page ${pageInfo.cur}/${pageInfo.total} · ${currentFile}`
                      : currentFile || "Starting…"}
                  </span>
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
            </div>
          )}

          {/* Compress button */}
          <button
            onClick={compressAll}
            disabled={isProcessing || pending.filter((p) => !p.error).length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
          >
            {isProcessing ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Compressing…</>
            ) : (
              <><Zap className="h-5 w-5" /> Compress {pending.filter((p) => !p.error).length} PDF{pending.length !== 1 && "s"}</>
            )}
          </button>

          <p className="text-center text-xs text-gray-400">
            🔒 Files are processed locally in your browser — nothing is uploaded.
          </p>
        </>
      )}
    </div>
  );
}