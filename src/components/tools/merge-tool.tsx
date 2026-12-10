"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
  type ReactNode,
} from "react";
import { PDFDocument } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  GripVertical, Trash2, AlertCircle, RotateCcw, Hash,
  HardDrive, Layers, Files, ArrowUpDown, ChevronUp, ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ──────────────────────────── types ──────────────────────────── */

type PdfEntry = {
  id: string;
  file: File;
  pageCount: number | null;
  loading: boolean;
};

type DropTarget = { index: number } | null; // normalized "insert-before index"

/* ──────────────────────────── utils ──────────────────────────── */

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

/* ──────────────────────────── small UI ──────────────────────────── */

function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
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

function DropLine() {
  return (
    <div className="pointer-events-none absolute -top-1.5 left-0 right-0 z-20 flex items-center gap-1.5">
      <div className="h-2 w-2 rounded-full bg-primary shadow" />
      <div className="h-0.5 flex-1 rounded bg-primary shadow" />
    </div>
  );
}

/* ──────────────────────────── FileRow (memoized) ──────────────────────────── */

type FileRowProps = {
  entry: PdfEntry;
  index: number;
  total: number;
  isProcessing: boolean;
  isDragging: boolean;
  showDropLine: boolean;
  onRemove: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onMove: (from: number, to: number) => void;
};

const FileRow = memo(function FileRow({
  entry,
  index,
  total,
  isProcessing,
  isDragging,
  showDropLine,
  onRemove,
  onDragStart,
  onDragEnd,
  onDragOver,
  onMove,
}: FileRowProps) {
  const unreadable = !entry.loading && entry.pageCount === null;

  return (
    <div className="relative">
      {showDropLine && <DropLine />}
      <div
        draggable={!isProcessing}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          try { e.dataTransfer.setData("text/plain", String(index)); } catch {}
          onDragStart(index);
        }}
        onDragEnd={onDragEnd}
        onDragOver={(e) => onDragOver(e, index)}
        className={cn(
          "group relative flex items-center gap-2 rounded-lg border bg-white p-2.5 transition-all sm:gap-3 sm:p-3",
          unreadable ? "border-red-200" : "border-gray-200",
          isDragging && "opacity-40 ring-2 ring-primary/30",
          !isProcessing && "cursor-grab active:cursor-grabbing hover:shadow-sm"
        )}
      >
        {/* grip + number (desktop drag hint) */}
        <div className="flex items-center gap-0.5 text-gray-300 transition-colors group-hover:text-gray-400 sm:gap-1">
          <GripVertical className="hidden h-5 w-5 sm:block" />
          <span className="w-5 text-center text-xs font-semibold text-gray-400">
            {index + 1}
          </span>
        </div>

        {/* file icon */}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 sm:h-10 sm:w-10">
          <File className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>

        {/* name + meta */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">{entry.file.name}</p>
          <p className="truncate text-[11px] text-gray-500 sm:text-xs">
            {formatSize(entry.file.size)}
            {" · "}
            {entry.loading ? (
              <span className="inline-flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin" /> reading…
              </span>
            ) : entry.pageCount !== null ? (
              `${entry.pageCount} page${entry.pageCount !== 1 ? "s" : ""}`
            ) : (
              <span className="font-medium text-red-500">unreadable</span>
            )}
          </p>
        </div>

        {/* move up/down — always visible on mobile, hover-reveal on desktop */}
        <div className="flex flex-col gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button
            onClick={() => onMove(index, index - 1)}
            disabled={index === 0 || isProcessing}
            className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
            aria-label="Move up"
            title="Move up"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            onClick={() => onMove(index, index + 1)}
            disabled={index === total - 1 || isProcessing}
            className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
            aria-label="Move down"
            title="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* remove */}
        <button
          onClick={() => onRemove(entry.id)}
          disabled={isProcessing}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40 sm:p-2"
          aria-label={`Remove ${entry.file.name}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
});

/* ──────────────────────────── main component ──────────────────────────── */

export function MergeTool() {
  const [files, setFiles] = useState<PdfEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // drag-reorder state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget>(null);
  const dragIndexRef = useRef<number | null>(null);

  const filesRef = useRef(files);
  const urlRef = useRef<string | null>(null);

  useEffect(() => { filesRef.current = files; }, [files]);

  useEffect(() => {
    return () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); };
  }, []);

  /* ────────────────── page count loader ────────────────── */
  const getPageCount = async (file: File): Promise<number | null> => {
    try {
      const buf = await file.arrayBuffer();
      const pdf = await PDFDocument.load(buf, { ignoreEncryption: true });
      return pdf.getPageCount();
    } catch {
      return null;
    }
  };

  /* ────────────────── add files ────────────────── */
  const handleFiles = useCallback(async (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const pdfs = arr.filter(
      (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name)
    );
    const nonPdf = arr.length - pdfs.length;

    const existing = new Set(
      filesRef.current.map((f) => `${f.file.name}|${f.file.size}`)
    );
    const fresh = pdfs.filter((f) => !existing.has(`${f.name}|${f.size}`));
    const dupes = pdfs.length - fresh.length;

    if (nonPdf > 0 || dupes > 0) {
      const parts: string[] = [];
      if (nonPdf) parts.push(`${nonPdf} non-PDF file${nonPdf > 1 ? "s" : ""} skipped`);
      if (dupes) parts.push(`${dupes} duplicate${dupes > 1 ? "s" : ""} ignored`);
      setError(parts.join(" · "));
    } else {
      setError(null);
    }
    if (fresh.length === 0) return;

    setDownloadUrl(null);
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null; }

    const entries: PdfEntry[] = fresh.map((file) => ({
      id: uid(),
      file,
      pageCount: null,
      loading: true,
    }));

    setFiles((prev) => [...prev, ...entries]);

    // parallel page-count load
    await Promise.all(entries.map(async (entry) => {
      const count = await getPageCount(entry.file);
      setFiles((prev) =>
        prev.map((f) => f.id === entry.id ? { ...f, pageCount: count, loading: false } : f)
      );
    }));
  }, []);

  /* ────────────────── dropzone ────────────────── */
  const isFileDrag = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes("Files");

  const onDropZone = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  /* ────────────────── reorder handlers ────────────────── */

  const resetDragState = useCallback(() => {
    dragIndexRef.current = null;
    setDragIndex(null);
    setDropTarget(null);
  }, []);

  const startDrag = useCallback((i: number) => {
    dragIndexRef.current = i;
    setDragIndex(i);
  }, []);

  const handleRowDragOver = useCallback((e: React.DragEvent, index: number) => {
    if (dragIndexRef.current === null) return; // not an internal drag
    e.preventDefault();

    const rect = e.currentTarget.getBoundingClientRect();
    // normalize: bottom-half → "before next row"
    const before = e.clientY < rect.top + rect.height / 2;
    const nextIndex = before ? index : index + 1;

    setDropTarget((prev) => (prev?.index === nextIndex ? prev : { index: nextIndex }));
  }, []);

  const handleListDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();

    // 1) OS file drop onto the list → add them
    if (dragIndexRef.current === null) {
      if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
      resetDragState();
      return;
    }

    // 2) internal reorder
    const from = dragIndexRef.current;
    const target = dropTarget;
    if (target === null) { resetDragState(); return; }

    let to = target.index;
    if (from < to) to--; // adjusting removal of the dragged row
    if (to !== from) {
      setFiles((prev) => {
        const copy = [...prev];
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        return copy;
      });
    }
    resetDragState();
  }, [dropTarget, handleFiles, resetDragState]);

  /* ────────────────── move via buttons (mobile) ────────────────── */
  const moveFile = useCallback((from: number, to: number) => {
    if (to < 0) return;
    setFiles((prev) => {
      if (to >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  }, []);

  /* ────────────────── sort ────────────────── */
  const applySort = useCallback((mode: "name" | "size" | "pages") => {
    setFiles((prev) => {
      const copy = [...prev];
      if (mode === "name")
        copy.sort((a, b) =>
          a.file.name.localeCompare(b.file.name, undefined, { numeric: true })
        );
      else if (mode === "size") copy.sort((a, b) => a.file.size - b.file.size);
      else copy.sort((a, b) => (a.pageCount ?? 0) - (b.pageCount ?? 0));
      return copy;
    });
  }, []);

  /* ────────────────── merge ────────────────── */
  const mergePdfs = async () => {
    if (files.length < 2 || isProcessing) return;
    setIsProcessing(true);
    setError(null);
    setProgress(0);

    try {
      const mergedPdf = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const { file } = files[i];
        const buf = await file.arrayBuffer();
        const pdf = await PDFDocument.load(buf, { ignoreEncryption: true });
        const copied = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copied.forEach((page) => mergedPdf.addPage(page));
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      const bytes = await mergedPdf.save();
      const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      setOutputSize(blob.size);
      setDownloadUrl(url);
    } catch (err) {
      console.error(err);
      setError("Couldn't merge these PDFs. One might be corrupted, encrypted, or invalid.");
    } finally {
      setIsProcessing(false);
    }
  };

  /* ────────────────── reset ────────────────── */
  const reset = () => {
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null; }
    setFiles([]);
    setDownloadUrl(null);
    setError(null);
    setProgress(0);
    setOutputSize(0);
  };

  /* ────────────────── memoized stats ────────────────── */
  const stats = useMemo(() => {
    const totalPages = files.reduce((sum, f) => sum + (f.pageCount ?? 0), 0);
    const totalSize = files.reduce((sum, f) => sum + f.file.size, 0);
    return { totalPages, totalSize, count: files.length };
  }, [files]);

  const isDraggingReorder = dragIndex !== null;

  /* ═══════════════════════════ SUCCESS ═══════════════════════════ */
  if (downloadUrl) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600 shadow-inner">
          <CheckCircle2 className="h-11 w-11" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Your merged PDF is ready</h2>
        <p className="mt-2 text-gray-500">{files.length} files combined successfully.</p>

        <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Files />} label="Files" value={String(files.length)} />
          <StatCard icon={<Hash />} label="Pages" value={String(stats.totalPages)} />
          <StatCard icon={<HardDrive />} label="Size" value={formatSize(outputSize)} />
        </div>

        <a
          href={downloadUrl}
          download="docuory-merged.pdf"
          className="mt-8 flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-green-700"
        >
          <ArrowDown className="h-5 w-5" /> Download PDF
        </a>

        <button
          onClick={reset}
          className="mt-4 flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <RotateCcw className="h-4 w-4" /> Start over with new files
        </button>

        <p className="mt-6 max-w-sm text-xs text-gray-400">
          🔒 Files are processed locally in your browser — nothing is uploaded.
        </p>
      </div>
    );
  }

  /* ═══════════════════════════ MAIN ═══════════════════════════ */
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* ── Dropzone ── */}
      <div
        onDragOver={(e) => { if (isFileDrag(e)) { e.preventDefault(); setIsDragging(true); } }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        onDrop={onDropZone}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all sm:p-8",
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
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = "";
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label="Upload PDF files"
        />
        <div className={cn(
          "mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-all sm:h-14 sm:w-14",
          isDragging ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-500"
        )}>
          <UploadCloud className="h-6 w-6 sm:h-7 sm:w-7" />
        </div>
        <p className="text-center text-base font-semibold text-gray-900 sm:text-lg">
          {files.length === 0 ? "Click or drag PDF files here" : "Add more PDF files"}
        </p>
        <p className="mt-1 text-center text-xs text-gray-500 sm:text-sm">
          Select two or more PDFs to combine. Rearrange them any way you like.
        </p>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800 sm:px-4 sm:py-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-amber-600 transition-colors hover:text-amber-800"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {files.length > 0 && (
        <>
          {/* ── Stats + sort toolbar ── */}
          <div className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 sm:gap-x-4 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <Files className="h-4 w-4 text-gray-400" />
                <strong className="text-gray-900">{files.length}</strong> file{files.length !== 1 && "s"}
              </span>
              <span className="flex items-center gap-1.5">
                <Hash className="h-4 w-4 text-gray-400" />
                <strong className="text-gray-900">{stats.totalPages}</strong> pages
              </span>
              <span className="flex items-center gap-1.5">
                <HardDrive className="h-4 w-4 text-gray-400" />
                {formatSize(stats.totalSize)}
              </span>
            </div>

            <div className="flex items-center gap-0.5 self-end sm:self-auto">
              <span className="mr-1 hidden text-xs text-gray-400 sm:inline">Sort:</span>
              <button
                onClick={() => applySort("name")}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                title="Sort by file name"
              >
                <ArrowUpDown className="h-3.5 w-3.5" /> Name
              </button>
              <button
                onClick={() => applySort("size")}
                className="rounded-lg px-2 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                title="Sort by file size"
              >
                Size
              </button>
              <button
                onClick={() => applySort("pages")}
                className="rounded-lg px-2 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                title="Sort by page count"
              >
                Pages
              </button>
              <div className="mx-1 h-4 w-px bg-gray-200" />
              <button
                onClick={reset}
                disabled={isProcessing}
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                title="Remove all files"
                aria-label="Remove all files"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* ── Reorderable list ── */}
          <div
            className="space-y-2"
            onDragOver={(e) => e.preventDefault()} /* allow drop in gaps */
            onDrop={handleListDrop}
          >
            {files.map((entry, i) => (
              <FileRow
                key={entry.id}
                entry={entry}
                index={i}
                total={files.length}
                isProcessing={isProcessing}
                isDragging={dragIndex === i}
                showDropLine={isDraggingReorder && dropTarget?.index === i}
                onRemove={(id) => setFiles((prev) => prev.filter((f) => f.id !== id))}
                onDragStart={startDrag}
                onDragEnd={resetDragState}
                onDragOver={handleRowDragOver}
                onMove={moveFile}
              />
            ))}

            {/* trailing drop line when dropping at the end */}
            {isDraggingReorder && dropTarget?.index === files.length && (
              <div className="relative h-0">
                <DropLine />
              </div>
            )}
          </div>

          {/* ── Progress bar ── */}
          {isProcessing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Merging PDFs…
                </span>
                <span className="font-medium text-gray-900">{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* ── Merge button ── */}
          <button
            onClick={mergePdfs}
            disabled={files.length < 2 || isProcessing}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
          >
            {isProcessing ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Merging…</>
            ) : files.length < 2 ? (
              <>Add at least 2 PDF files</>
            ) : (
              <><Layers className="h-5 w-5" /> Merge {files.length} PDFs</>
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