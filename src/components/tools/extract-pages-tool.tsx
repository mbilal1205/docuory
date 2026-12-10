"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  Scissors, Copy, Layers, Hash, Check, Download, RotateCcw,
  AlertCircle, Info, Files, Archive, Shuffle, FileText, FileOutput,
  ListFilter, ChevronFirst, ChevronLast, ChevronLeft, ChevronRight,
  ArrowUpDown, Sparkles, Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type Mode = "combine" | "separate" | "ranges";

type PageItem = {
  index: number;
  thumbUrl: string | null;
  loading: boolean;
  error: boolean;
  widthPt: number;
  heightPt: number;
};

type Range = { start: number; end: number };
type ParseResult = { ok: true; ranges: Range[] } | { ok: false; error: string };

type Result = {
  id: string;
  name: string;
  url: string;
  size: number;
  pageCount: number;
};

/* ═══════════════════════════════ Utils ═══════════════════════════════ */

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const formatSize = (b: number) => {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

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

/* ═══════════════════════════════ Page Thumb ═══════════════════════════════ */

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
        title={isPreview ? "Previewing" : "Click to select · Double-click to preview"}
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

/* ═══════════════════════════════ Mode Card ═══════════════════════════════ */

const MODES: { key: Mode; label: string; desc: string; icon: typeof Scissors }[] = [
  { key: "combine",  label: "Combine",  desc: "Selected → 1 PDF", icon: Layers },
  { key: "separate", label: "Separate", desc: "1 PDF per page",   icon: Copy },
  { key: "ranges",   label: "Ranges",   desc: "Each range → PDF", icon: ListFilter },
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
          : "border-border hover:border-primary/40",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} />
      <span className="text-xs font-semibold leading-tight text-foreground sm:text-sm">{m.label}</span>
      <span className="text-[10px] leading-tight text-muted-foreground sm:text-[11px]">{m.desc}</span>
    </button>
  );
});

/* ═══════════════════════════════ Main ═══════════════════════════════ */

export function ExtractPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [mode, setMode] = useState<Mode>("combine");
  const [reverse, setReverse] = useState(false);
  const [rangeText, setRangeText] = useState("");
  const [previewIndex, setPreviewIndex] = useState(0);

  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastClickedRef = useRef<number | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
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
    setResults([]);
    setPreviewIndex(0);
    setError(null);
    setRangeText("");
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
          batch.push(renderThumb(pdf, j + 1).then((res) => {
            setPages((prev) => prev.map((p) =>
              p.index === j
                ? { ...p, thumbUrl: res.url, widthPt: res.widthPt, heightPt: res.heightPt, loading: false, error: !res.url }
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

  const selectAll    = () => setSelected(new Set(pages.map((p) => p.index)));
  const selectNone   = () => setSelected(new Set());
  const selectInvert = () =>
    setSelected(new Set(pages.map((p) => p.index).filter((i) => !selected.has(i))));
  const selectOdd    = () =>
    setSelected(new Set(pages.map((p) => p.index).filter((i) => i % 2 === 0)));
  const selectEven   = () =>
    setSelected(new Set(pages.map((p) => p.index).filter((i) => i % 2 === 1)));
  const selectFirst  = () => {
    if (pages.length === 0) return;
    setSelected((prev) => {
      const next = new Set(prev); next.add(0); return next;
    });
  };
  const selectLast = () => {
    if (pages.length === 0) return;
    setSelected((prev) => {
      const next = new Set(prev); next.add(pages.length - 1); return next;
    });
  };

  /* ────────────── Range helper ────────────── */
  const parsedRanges = useMemo(
    () => (mode === "ranges" && rangeText.trim() && pages.length > 0
      ? parseRanges(rangeText, pages.length)
      : null),
    [mode, rangeText, pages.length]
  );

  /* ────────────── Output plan ────────────── */
  const extractPlan = useMemo(() => {
    if (mode === "combine") {
      return {
        outputCount: selected.size > 0 ? 1 : 0,
        totalPages: selected.size,
      };
    }
    if (mode === "separate") {
      return { outputCount: selected.size, totalPages: selected.size };
    }
    if (parsedRanges?.ok) {
      const total = parsedRanges.ranges.reduce((sum, r) => sum + (r.end - r.start + 1), 0);
      return { outputCount: parsedRanges.ranges.length, totalPages: total };
    }
    return { outputCount: 0, totalPages: 0 };
  }, [mode, selected, parsedRanges]);

  const canExtract = useMemo(() => {
    if (!file || isSaving) return false;
    if (mode === "ranges") return parsedRanges?.ok === true;
    return selected.size > 0;
  }, [file, isSaving, mode, selected.size, parsedRanges]);

  const previewPage = pages[previewIndex];

  /* ────────────── Process ────────────── */
  const processPdf = async () => {
    if (!file || !canExtract) return;
    setIsSaving(true);
    setError(null);
    setResults([]);
    setProgress(0);

    try {
      const srcBuf = await file.arrayBuffer();
      const srcPdf = await PDFDocument.load(srcBuf, { ignoreEncryption: true });
      const baseName = file.name.replace(/\.pdf$/i, "");
      const newResults: Result[] = [];

      if (mode === "combine") {
        const indices = [...selected].sort((a, b) => a - b);
        if (reverse) indices.reverse();
        setProgressLabel(`Extracting ${indices.length} page${indices.length !== 1 ? "s" : ""}…`);

        const outPdf = await PDFDocument.create();
        const copied = await outPdf.copyPages(srcPdf, indices);
        copied.forEach((p) => outPdf.addPage(p));
        const bytes = await outPdf.save();
        const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);

        newResults.push({
          id: uid(),
          name: `${baseName}-extracted.pdf`,
          url,
          size: blob.size,
          pageCount: indices.length,
        });
        setResults([...newResults]);
        setProgress(100);
      } else if (mode === "separate") {
        const indices = [...selected].sort((a, b) => a - b);
        for (let i = 0; i < indices.length; i++) {
          setProgressLabel(`Creating page ${indices[i] + 1} (${i + 1}/${indices.length})…`);
          const outPdf = await PDFDocument.create();
          const copied = await outPdf.copyPages(srcPdf, [indices[i]]);
          copied.forEach((p) => outPdf.addPage(p));
          const bytes = await outPdf.save();
          const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);
          newResults.push({
            id: uid(),
            name: `${baseName}-page-${indices[i] + 1}.pdf`,
            url,
            size: blob.size,
            pageCount: 1,
          });
          setResults([...newResults]);
          setProgress(Math.round(((i + 1) / indices.length) * 100));
          await new Promise((r) => setTimeout(r, 0));
        }
      } else {
        if (!parsedRanges?.ok) return;
        for (let i = 0; i < parsedRanges.ranges.length; i++) {
          const r = parsedRanges.ranges[i];
          const indices: number[] = [];
          for (let p = r.start - 1; p <= r.end - 1; p++) indices.push(p);
          setProgressLabel(`Creating range ${i + 1} of ${parsedRanges.ranges.length}…`);

          const outPdf = await PDFDocument.create();
          const copied = await outPdf.copyPages(srcPdf, indices);
          copied.forEach((p) => outPdf.addPage(p));
          const bytes = await outPdf.save();
          const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);

          const label = r.start === r.end ? `page-${r.start}` : `pages-${r.start}-${r.end}`;
          newResults.push({
            id: uid(),
            name: `${baseName}-${label}.pdf`,
            url,
            size: blob.size,
            pageCount: indices.length,
          });
          setResults([...newResults]);
          setProgress(Math.round(((i + 1) / parsedRanges.ranges.length) * 100));
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } catch (e) {
      console.error(e);
      setError(
        e instanceof Error
          ? e.message
          : "Couldn't extract pages. The file may be encrypted or corrupted."
      );
    } finally {
      setIsSaving(false);
      setProgress(0);
      setProgressLabel("");
    }
  };

  /* ────────────── Download ZIP ────────────── */
  const downloadZip = async () => {
    if (results.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      for (const r of results) {
        const blob = await fetch(r.url).then((res) => res.blob());
        zip.file(r.name, blob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(file?.name || "extracted").replace(/\.pdf$/i, "")}-extracted.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error(e);
      setError("Couldn't build ZIP. Try downloading files individually.");
    } finally {
      setZipping(false);
    }
  };

  /* ────────────── Reset ────────────── */
  const reset = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setFile(null);
    setPages([]);
    setSelected(new Set());
    setResults([]);
    setError(null);
    setPreviewIndex(0);
    setRangeText("");
    setReverse(false);
    lastClickedRef.current = null;
  };

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (results.length > 0 && !isSaving) {
    const totalPagesOut = results.reduce((s, r) => s + r.pageCount, 0);
    const totalSize = results.reduce((s, r) => s + r.size, 0);
    const isSingle = results.length === 1;

    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            {isSingle ? "PDF extracted!" : `${results.length} PDFs extracted!`}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalPagesOut} page{totalPagesOut !== 1 && "s"} · {formatSize(totalSize)}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Files />} label="Files" value={String(results.length)} />
          <StatCard icon={<Layers />} label="Pages" value={String(totalPagesOut)} />
          <StatCard icon={<Hash />} label="Size" value={formatSize(totalSize)} />
        </div>

        {isSingle ? (
          <a
            href={results[0].url}
            download={results[0].name}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 sm:py-4 sm:text-lg"
          >
            <ArrowDown className="h-5 w-5" /> Download {results[0].name}
          </a>
        ) : (
          <button
            onClick={downloadZip}
            disabled={zipping}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-success px-5 py-3.5 text-base font-semibold text-success-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-success/90 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:py-4 sm:text-lg"
          >
            {zipping ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Preparing ZIP…</>
            ) : (
              <><Archive className="h-5 w-5" /> Download all as ZIP ({results.length})</>
            )}
          </button>
        )}

        {!isSingle && (
          <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-border bg-muted/30 p-2">
            {results.map((r) => (
              <a
                key={r.id}
                href={r.url}
                download={r.name}
                className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-destructive/10 text-destructive">
                  <File className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground sm:text-sm">{r.name}</p>
                  <p className="text-[10px] text-muted-foreground sm:text-xs">
                    {r.pageCount} page{r.pageCount !== 1 && "s"} · {formatSize(r.size)}
                  </p>
                </div>
                <Download className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </a>
            ))}
          </div>
        )}

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Extract from another PDF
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
            Visually pick pages → combine into one PDF, split per page, or extract ranges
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
            {mode !== "ranges" && selected.size > 0 && (
              <span className="ml-1 font-medium text-brand-teal">· {selected.size} selected</span>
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

      {/* Mode selector */}
      <div className="space-y-2">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground sm:text-sm">
          Output mode
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => (
            <ModeCard
              key={m.key}
              m={m}
              active={mode === m.key}
              onClick={() => setMode(m.key)}
              disabled={isSaving}
            />
          ))}
        </div>
      </div>

      {/* Mode-specific input */}
      {mode === "ranges" ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
          <label className="block text-[11px] font-medium text-muted-foreground sm:text-xs">
            Page ranges · <span className="font-mono text-foreground">1-3, 5, 8-10</span>
          </label>
          <input
            type="text"
            value={rangeText}
            onChange={(e) => setRangeText(e.target.value)}
            disabled={isSaving}
            placeholder="1-3, 5, 8-10"
            className={cn(
              "w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50",
              parsedRanges && !parsedRanges.ok ? "border-destructive" : "border-input"
            )}
          />
          {parsedRanges && !parsedRanges.ok && (
            <p className="flex items-center gap-1 text-[11px] text-destructive">
              <AlertCircle className="h-3 w-3" /> {parsedRanges.error}
            </p>
          )}
          {parsedRanges?.ok && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {parsedRanges.ranges.map((r, i) => (
                <span key={i} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary sm:text-[11px]">
                  {r.start === r.end ? `p${r.start}` : `${r.start}–${r.end}`}
                  <span className="ml-1 text-primary/60">→ file {i + 1}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Bulk toolbar */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card px-3 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
            <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
              <span className="mr-1 flex items-center gap-1.5 rounded-full bg-brand-soft-blue px-2.5 py-0.5 text-[11px] font-bold text-brand-blue sm:text-xs">
                {selected.size} / {pages.length}
              </span>
              <button onClick={selectAll}    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"><Check className="h-3 w-3" /> All</button>
              <button onClick={selectNone}   className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">None</button>
              <button onClick={selectInvert} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs"><Shuffle className="h-3 w-3" /> Invert</button>
              <button onClick={selectOdd}    className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">Odd</button>
              <button onClick={selectEven}   className="rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:text-xs">Even</button>
              <button onClick={selectFirst}  disabled={pages.length === 0} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 sm:text-xs" title="Add first page"><ChevronFirst className="h-3 w-3" /> First</button>
              <button onClick={selectLast}   disabled={pages.length === 0} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 sm:text-xs" title="Add last page">Last <ChevronLast className="h-3 w-3" /></button>
            </div>

            {mode === "combine" && (
              <button
                onClick={() => setReverse((v) => !v)}
                className={cn(
                  "flex items-center gap-1.5 self-start rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors sm:self-auto sm:text-xs",
                  reverse
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
                title="Toggle extraction order"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {reverse ? "Reverse order" : "Ascending"}
              </button>
            )}
          </div>

          {/* Page grid */}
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
              <span className="font-medium text-foreground">Click</span> to select ·{" "}
              <span className="font-medium text-foreground">Shift+click</span> to select a range ·{" "}
              <span className="font-medium text-foreground">Double-click</span> to preview
            </span>
          </div>
        </>
      )}

      {/* Output plan */}
      {extractPlan.outputCount > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-info/25 bg-info/10 px-3 py-2 text-xs sm:text-sm">
          <span className="flex items-center gap-1.5 font-medium text-info-foreground">
            <FileOutput className="h-3.5 w-3.5" /> Output
          </span>
          <span className="font-bold text-foreground">
            {extractPlan.totalPages} page{extractPlan.totalPages !== 1 && "s"} →{" "}
            {extractPlan.outputCount} PDF{extractPlan.outputCount !== 1 && "s"}
            {extractPlan.outputCount > 1 && " (ZIP)"}
          </span>
        </div>
      )}

      {/* Progress */}
      {isSaving && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
          <div className="flex items-center justify-between text-xs text-foreground sm:text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
              <span className="min-w-0 truncate">{progressLabel || "Starting…"}</span>
            </span>
            <span className="font-bold text-foreground">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Extract button */}
      <button
        onClick={processPdf}
        disabled={!canExtract}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
      >
        {isSaving ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Extracting…</>
        ) : mode === "ranges" && !parsedRanges?.ok ? (
          <><Info className="h-5 w-5" /> Enter valid page ranges</>
        ) : selected.size === 0 && mode !== "ranges" ? (
          <><Info className="h-5 w-5" /> Select pages to extract</>
        ) : (
          <>
            <Scissors className="h-5 w-5" />
            {extractPlan.outputCount === 1
              ? `Extract ${extractPlan.totalPages} page${extractPlan.totalPages !== 1 ? "s" : ""} to PDF`
              : `Extract ${extractPlan.outputCount} PDFs`}
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 Files are processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  );
}