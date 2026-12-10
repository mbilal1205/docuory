"use client";

import {
  useState, useCallback, useRef, useEffect, useMemo, memo,
} from "react";
import { PDFDocument } from "pdf-lib";
import {
  UploadCloud, File, X, Loader2, ArrowDown, CheckCircle2,
  GripVertical, Trash2, AlertCircle, RotateCcw, RotateCw,
  ChevronUp, ChevronDown, Image as ImageIcon, Files, HardDrive,
  Settings2, Info, ChevronDown as ChevronDownIcon, ArrowUpDown,
  Layers, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ═══════════════════════════════ Types ═══════════════════════════════ */

type Rotation = 0 | 90 | 180 | 270;
type PageSize = "fit" | "a4" | "letter";
type Orientation = "auto" | "portrait" | "landscape";

type Item = {
  id: string;
  file: File;
  thumbUrl: string;
  width: number;
  height: number;
  rotation: Rotation;
};

const PAGE_SIZES = {
  a4: { w: 595.28, h: 841.89 },
  letter: { w: 612, h: 792 },
} as const;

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

async function getImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<{ width: number; height: number } | null>((resolve) => {
      const img = new Image();
      img.onload = () =>
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve(null);
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ═══════════════════════════════ Layout math ═══════════════════════════════ */

function computeLayout(
  imgW: number,
  imgH: number,
  pageSize: PageSize,
  orientation: Orientation,
  margin: number
) {
  // "Fit to image" — page exactly matches (rotated) image + margin
  if (pageSize === "fit") {
    return {
      pageW: imgW + margin * 2,
      pageH: imgH + margin * 2,
      drawX: margin,
      drawY: margin,
      drawW: imgW,
      drawH: imgH,
    };
  }

  // Fix: ': number' lagane se 'as const' ka narrow type error khatam ho jayega
  let pw: number = PAGE_SIZES[pageSize].w;
  let ph: number = PAGE_SIZES[pageSize].h;

  // Orientation
  if (orientation === "auto") {
    if (imgW > imgH && pw < ph) [pw, ph] = [ph, pw];
  } else if (orientation === "landscape") {
    if (pw < ph) [pw, ph] = [ph, pw];
  } else {
    if (pw > ph) [pw, ph] = [ph, pw];
  }

  // Fit image inside printable area (keeping aspect ratio)
  const availW = Math.max(10, pw - margin * 2);
  const availH = Math.max(10, ph - margin * 2);
  const scale = Math.min(availW / imgW, availH / imgH);

  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const drawX = (pw - drawW) / 2;
  const drawY = (ph - drawH) / 2;

  return {
    pageW: pw,
    pageH: ph,
    drawX,
    drawY,
    drawW,
    drawH,
  };
}


/* ═══════════════════════════════ Image → bytes ═══════════════════════════════ */

async function processImage(
  item: Item,
  quality: number
): Promise<{ bytes: Uint8Array; width: number; height: number; type: "jpeg" | "png" }> {
  const { file, rotation, width, height } = item;
  const isJpeg = /^image\/jpe?g$/i.test(file.type);
  const isPng = file.type === "image/png";

  // Fast path — untouched JPEG (lossless) or any PNG (lossless, preserves alpha)
  if (rotation === 0 && (isPng || (isJpeg && quality === 100))) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    return { bytes, width, height, type: isPng ? "png" : "jpeg" };
  }

  // Slow path — rotate and/or re-encode via canvas
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Image load failed"));
      i.src = url;
    });

    const swap = rotation === 90 || rotation === 270;
    const cw = swap ? height : width;
    const ch = swap ? width : height;

    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    // Preserve PNG transparency; flatten to white for JPEG
    const toJpeg = !isPng;
    if (toJpeg) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cw, ch);
    }

    ctx.translate(cw / 2, ch / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -width / 2, -height / 2);

    const mime = toJpeg ? "image/jpeg" : "image/png";
    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, mime, toJpeg ? quality / 100 : undefined)
    );
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) throw new Error("Canvas conversion failed");

    return {
      bytes: new Uint8Array(await blob.arrayBuffer()),
      width: cw,
      height: ch,
      type: toJpeg ? "jpeg" : "png",
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ═══════════════════════════════ Item Row ═══════════════════════════════ */

type ItemRowProps = {
  item: Item;
  index: number;
  total: number;
  isProcessing: boolean;
  isDragging: boolean;
  showDropLine: boolean;
  onRemove: (id: string) => void;
  onRotate: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onMove: (from: number, to: number) => void;
};

const ItemRow = memo(function ItemRow({
  item, index, total, isProcessing, isDragging, showDropLine,
  onRemove, onRotate, onDragStart, onDragEnd, onDragOver, onMove,
}: ItemRowProps) {
  return (
    <div className="relative">
      {showDropLine && (
        <div className="pointer-events-none absolute -top-1.5 left-0 right-0 z-20 flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-primary" />
          <div className="h-0.5 flex-1 rounded bg-primary" />
        </div>
      )}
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
          "group flex items-center gap-2 rounded-lg border bg-white p-2 transition-all sm:gap-3 sm:p-2.5",
          "border-gray-200",
          isDragging && "opacity-40 ring-2 ring-primary/30",
          !isProcessing && "cursor-grab hover:shadow-sm active:cursor-grabbing"
        )}
      >
        {/* grip + number */}
        <div className="flex items-center gap-0.5 text-gray-300 transition-colors group-hover:text-gray-400">
          <GripVertical className="hidden h-4 w-4 sm:block" />
          <span className="w-5 text-center text-xs font-semibold text-gray-400">
            {index + 1}
          </span>
        </div>

        {/* thumbnail */}
        <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-50 p-0.5 sm:h-16 sm:w-14">
          <img
            src={item.thumbUrl}
            alt=""
            className="h-full w-full object-contain transition-transform duration-200"
            style={{ transform: `rotate(${item.rotation}deg)` }}
            draggable={false}
          />
        </div>

        {/* info */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-gray-900 sm:text-sm">
            {item.file.name}
          </p>
          <p className="truncate text-[10px] text-gray-500 sm:text-xs">
            {item.width}×{item.height} · {formatSize(item.file.size)}
            {item.rotation !== 0 && (
              <span className="ml-1 font-medium text-primary">· {item.rotation}°</span>
            )}
          </p>
        </div>

        {/* rotate */}
        <button
          onClick={() => onRotate(item.id)}
          disabled={isProcessing}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40"
          title="Rotate 90°"
          aria-label="Rotate image 90 degrees"
        >
          <RotateCw className="h-4 w-4" />
        </button>

        {/* move up/down */}
        <div className="flex flex-col gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <button
            onClick={() => onMove(index, index - 1)}
            disabled={index === 0 || isProcessing}
            className="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
            aria-label="Move up"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onMove(index, index + 1)}
            disabled={index === total - 1 || isProcessing}
            className="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
            aria-label="Move down"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* remove */}
        <button
          onClick={() => onRemove(item.id)}
          disabled={isProcessing}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
          aria-label={`Remove ${item.file.name}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
});

/* ═══════════════════════════════ Stat card ═══════════════════════════════ */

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

/* ═══════════════════════════════ Main ═══════════════════════════════ */

export function ImageToPdfTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState(0);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  // settings
  const [pageSize, setPageSize] = useState<PageSize>("fit");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [margin, setMargin] = useState(0);
  const [quality, setQuality] = useState(92);
  const [showSettings, setShowSettings] = useState(false);

  // reorder state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  const dragIndexRef = useRef<number | null>(null);

  const itemsRef = useRef<Item[]>([]);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => { itemsRef.current = items; }, [items]);
  useEffect(() => {
    return () => {
      itemsRef.current.forEach((it) => URL.revokeObjectURL(it.thumbUrl));
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  /* ────────────────── Add files ────────────────── */
  const addFiles = useCallback(async (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const images = arr.filter((f) => f.type.startsWith("image/"));
    const skipped = arr.length - images.length;

    const existing = new Set(
      itemsRef.current.map((it) => `${it.file.name}|${it.file.size}`)
    );
    const fresh = images.filter((f) => !existing.has(`${f.name}|${f.size}`));
    const dupes = images.length - fresh.length;

    if (skipped || dupes) {
      const parts: string[] = [];
      if (skipped) parts.push(`${skipped} non-image file${skipped > 1 ? "s" : ""} skipped`);
      if (dupes) parts.push(`${dupes} duplicate${dupes > 1 ? "s" : ""} ignored`);
      setError(parts.join(" · "));
    } else {
      setError(null);
    }
    if (fresh.length === 0) return;

    // start a fresh result
    if (downloadUrl) {
      if (urlsRef.current.length) {
        urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
        urlsRef.current = [];
      }
      setDownloadUrl(null);
      setOutputSize(0);
    }

    const newItems: Item[] = [];
    const badNames: string[] = [];

    for (const file of fresh) {
      const dims = await getImageDimensions(file);
      if (!dims) {
        badNames.push(file.name);
        continue;
      }
      newItems.push({
        id: uid(),
        file,
        thumbUrl: URL.createObjectURL(file),
        width: dims.width,
        height: dims.height,
        rotation: 0,
      });
    }

    if (badNames.length) {
      setError(`Couldn't read: ${badNames.slice(0, 2).join(", ")}${badNames.length > 2 ? ` +${badNames.length - 2}` : ""}`);
    }

    if (newItems.length) {
      setItems((prev) => [...prev, ...newItems]);
    }
  }, [downloadUrl]);

  const onDropZone = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const isFileDrag = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes("Files");

  /* ────────────────── Row actions ────────────────── */
  const removeItem = useCallback((id: string) => {
    const it = itemsRef.current.find((x) => x.id === id);
    if (it) URL.revokeObjectURL(it.thumbUrl);
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const rotateItem = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((x) =>
        x.id === id
          ? { ...x, rotation: ((x.rotation + 90) % 360) as Rotation }
          : x
      )
    );
  }, []);

  const moveItem = useCallback((from: number, to: number) => {
    if (to < 0) return;
    setItems((prev) => {
      if (to >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  }, []);

  const sortByName = useCallback(() => {
    setItems((prev) =>
      [...prev].sort((a, b) =>
        a.file.name.localeCompare(b.file.name, undefined, { numeric: true })
      )
    );
  }, []);

  /* ────────────────── Drag reorder ────────────────── */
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
    if (dragIndexRef.current === null) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const before = e.clientY < rect.top + rect.height / 2;
    const nextIndex = before ? index : index + 1;
    setDropTarget((prev) => (prev === nextIndex ? prev : nextIndex));
  }, []);

  const handleListDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();

      if (dragIndexRef.current === null) {
        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
        resetDragState();
        return;
      }

      const from = dragIndexRef.current;
      if (dropTarget === null) { resetDragState(); return; }
      let to = dropTarget;
      if (from < to) to--;
      if (to !== from) {
        setItems((prev) => {
          const copy = [...prev];
          const [moved] = copy.splice(from, 1);
          copy.splice(to, 0, moved);
          return copy;
        });
      }
      resetDragState();
    },
    [dropTarget, addFiles, resetDragState]
  );

  /* ────────────────── Generate PDF ────────────────── */
  const generatePdf = async () => {
    if (items.length === 0 || isProcessing) return;
    setIsProcessing(true);
    setError(null);
    setProgress(0);
    setProgressLabel("Preparing…");

    try {
      const pdf = await PDFDocument.create();
      const failed: string[] = [];

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        setProgressLabel(`Adding image ${i + 1} of ${items.length}…`);

        try {
          const { bytes, width, height, type } = await processImage(item, quality);
          const embedded = type === "jpeg"
            ? await pdf.embedJpg(bytes)
            : await pdf.embedPng(bytes);

          const layout = computeLayout(width, height, pageSize, orientation, margin);
          const page = pdf.addPage([layout.pageW, layout.pageH]);
          page.drawImage(embedded, {
            x: layout.drawX,
            y: layout.drawY,
            width: layout.drawW,
            height: layout.drawH,
          });
        } catch (e) {
          console.error("Failed:", item.file.name, e);
          failed.push(item.file.name);
        }

        setProgress(Math.round(((i + 1) / items.length) * 100));
      }

      const pdfBytes = await pdf.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      urlsRef.current.push(url);

      setOutputSize(blob.size);
      setDownloadUrl(url);

      if (failed.length) {
        setError(`Skipped ${failed.length} image${failed.length > 1 ? "s" : ""}: ${failed.slice(0, 2).join(", ")}${failed.length > 2 ? "…" : ""}`);
      }
    } catch (e) {
      console.error(e);
      setError("Couldn't create the PDF. Please try again.");
    } finally {
      setIsProcessing(false);
      setProgress(0);
      setProgressLabel("");
    }
  };

  /* ────────────────── Reset ────────────────── */
  const reset = () => {
    itemsRef.current.forEach((it) => URL.revokeObjectURL(it.thumbUrl));
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setItems([]);
    setDownloadUrl(null);
    setOutputSize(0);
    setError(null);
    setProgress(0);
  };

  /* ────────────────── Derived ────────────────── */
  const stats = useMemo(() => {
    const totalOriginal = items.reduce((s, it) => s + it.file.size, 0);
    return { count: items.length, totalOriginal };
  }, [items]);

  const isDraggingReorder = dragIndex !== null;
  const totalPagesPreview = items.length;

  /* ═══════════════════════════════ SUCCESS ═══════════════════════════════ */
  if (downloadUrl) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 sm:h-20 sm:w-20">
            <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Your PDF is ready!</h2>
          <p className="mt-1 text-sm text-gray-500">
            {items.length} image{items.length !== 1 && "s"} converted to {totalPagesPreview} page{totalPagesPreview !== 1 && "s"}.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard icon={<Files />} label="Images" value={String(stats.count)} />
          <StatCard icon={<Layers />} label="Pages" value={String(totalPagesPreview)} />
          <StatCard icon={<HardDrive />} label="PDF size" value={formatSize(outputSize)} />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
          </div>
        )}

        <a
          href={downloadUrl}
          download="docuory-images.pdf"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-green-700 sm:py-4 sm:text-lg"
        >
          <ArrowDown className="h-5 w-5" /> Download PDF
        </a>

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <RotateCcw className="h-4 w-4" /> Convert more images
        </button>

        <p className="text-center text-xs text-gray-400">
          🔒 Files are processed locally in your browser — nothing is uploaded.
        </p>
      </div>
    );
  }

  /* ═══════════════════════════════ MAIN ═══════════════════════════════ */
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* ── Dropzone ── */}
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
          accept="image/*"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label="Upload images"
        />
        <div className={cn(
          "mb-3 flex h-11 w-11 items-center justify-center rounded-full transition-all sm:h-14 sm:w-14",
          isDragging ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-500"
        )}>
          <UploadCloud className="h-5 w-5 sm:h-7 sm:w-7" />
        </div>
        <p className="text-center text-sm font-semibold text-gray-900 sm:text-lg">
          {items.length === 0 ? "Click or drag images here" : "Add more images"}
        </p>
        <p className="mt-1 text-center text-xs text-gray-500 sm:text-sm">
          JPG · PNG · WebP · GIF · BMP · AVIF — reorder & rotate before converting
        </p>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="text-amber-600 hover:text-amber-800" aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {items.length > 0 && (
        <>
          {/* ── Toolbar ── */}
          <div className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 sm:gap-x-4 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4 text-gray-400" />
                <strong className="text-gray-900">{stats.count}</strong> image{stats.count !== 1 && "s"}
              </span>
              <span className="flex items-center gap-1.5">
                <HardDrive className="h-4 w-4 text-gray-400" />
                {formatSize(stats.totalOriginal)}
              </span>
            </div>

            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button
                onClick={sortByName}
                disabled={isProcessing}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40"
                title="Sort by file name"
              >
                <ArrowUpDown className="h-3.5 w-3.5" /> Name
              </button>
              <div className="mx-1 h-4 w-px bg-gray-200" />
              <button
                onClick={reset}
                disabled={isProcessing}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                title="Remove all"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
            </div>
          </div>

          {/* ── Items list ── */}
          <div
            className="space-y-2"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleListDrop}
          >
            {items.map((item, i) => (
              <ItemRow
                key={item.id}
                item={item}
                index={i}
                total={items.length}
                isProcessing={isProcessing}
                isDragging={dragIndex === i}
                showDropLine={isDraggingReorder && dropTarget === i}
                onRemove={removeItem}
                onRotate={rotateItem}
                onDragStart={startDrag}
                onDragEnd={resetDragState}
                onDragOver={handleRowDragOver}
                onMove={moveItem}
              />
            ))}
            {isDraggingReorder && dropTarget === items.length && (
              <div className="relative h-0">
                <div className="pointer-events-none absolute -top-1.5 left-0 right-0 z-20 flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <div className="h-0.5 flex-1 rounded bg-primary" />
                </div>
              </div>
            )}
          </div>

          {/* ── Settings (collapsible) ── */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <button
              onClick={() => setShowSettings((v) => !v)}
              disabled={isProcessing}
              className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-gray-50 disabled:opacity-60 sm:px-4 sm:py-3"
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700 sm:text-sm">
                <Settings2 className="h-3.5 w-3.5 text-gray-400" />
                Page settings
                <span className="ml-1 hidden text-[10px] font-normal text-gray-400 sm:inline">
                  {pageSize === "fit" ? "Fit to image" : pageSize.toUpperCase()}
                  {" · "}
                  {orientation === "auto" ? "Auto" : orientation}
                  {margin > 0 && ` · ${margin}pt`}
                </span>
              </span>
              <ChevronDownIcon
                className={cn("h-4 w-4 text-gray-400 transition-transform", showSettings && "rotate-180")}
              />
            </button>

            {showSettings && (
              <div className="space-y-3 border-t border-gray-100 p-3 sm:p-4">
                {/* Page size */}
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-gray-600 sm:text-xs">Page size</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["fit", "a4", "letter"] as PageSize[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPageSize(p)}
                        disabled={isProcessing}
                        className={cn(
                          "rounded-lg border px-2 py-1.5 text-xs font-medium transition-all",
                          pageSize === p
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        )}
                      >
                        {p === "fit" ? "Fit" : p === "a4" ? "A4" : "Letter"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Orientation */}
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-gray-600 sm:text-xs">Orientation</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["auto", "portrait", "landscape"] as Orientation[]).map((o) => (
                      <button
                        key={o}
                        onClick={() => setOrientation(o)}
                        disabled={isProcessing || pageSize === "fit"}
                        className={cn(
                          "rounded-lg border px-2 py-1.5 text-xs font-medium capitalize transition-all disabled:opacity-40",
                          orientation === o
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        )}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Margin */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                    <label className="font-medium text-gray-600">Margin</label>
                    <span className="font-bold text-gray-900">{margin} pt</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={2}
                    value={margin}
                    onChange={(e) => setMargin(+e.target.value)}
                    disabled={isProcessing}
                    className="w-full accent-primary"
                  />
                </div>

                {/* Quality */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] sm:text-xs">
                    <label className="flex items-center gap-1 font-medium text-gray-600">
                      JPEG quality
                      <span className="text-[10px] font-normal text-gray-400" title="Only affects JPEG re-encode. PNGs stay lossless.">
                        <Info className="inline h-3 w-3" />
                      </span>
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
                    <span>30 (small)</span><span>100 (max)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Progress ── */}
          {isProcessing && (
            <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
              <div className="flex items-center justify-between text-xs text-gray-700 sm:text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
                  <span className="min-w-0 truncate">{progressLabel || "Processing…"}</span>
                </span>
                <span className="font-bold text-gray-900">{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* ── Convert button ── */}
          <button
            onClick={generatePdf}
            disabled={isProcessing || items.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:px-6 sm:py-4 sm:text-lg"
          >
            {isProcessing ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Building PDF…</>
            ) : (
              <><Sparkles className="h-5 w-5" /> Convert {items.length} image{items.length !== 1 && "s"} to PDF</>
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