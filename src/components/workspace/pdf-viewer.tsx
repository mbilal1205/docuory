"use client";
import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import type { PageItem } from "@/lib/pdf-utils";
import type { Overlay } from "../docuory-studio/types";
import { OverlayItem } from "../docuory-studio/overlay-item";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
const pdfCache = new WeakMap<File, Promise<PDFDocumentProxy>>();
function getPdf(file: File) {
  let c = pdfCache.get(file);
  if (!c) {
    c = file
      .arrayBuffer()
      .then(
        (b) => pdfjsLib.getDocument({ data: b, useSystemFonts: true }).promise,
      );
    c.catch(() => pdfCache.delete(file));
    pdfCache.set(file, c);
  }
  return c;
}

type Props = {
  page: PageItem;
  zoom?: number;
  rotation?: number;
  overlays?: Overlay[];
  selectedOverlayId?: string | null;
  onSelectOverlay?: (id: string | null) => void;
  onUpdateOverlay?: (id: string, patch: Partial<Overlay>) => void;
  onDeleteOverlay?: (id: string) => void;
  onPageSize?: (w: number, h: number) => void;
  onCanvasClick?: (xPt: number, yPt: number) => void;
  className?: string;
};

export function PdfViewer({
  page,
  zoom = 1,
  rotation = 0,
  overlays = [],
  selectedOverlayId = null,
  onSelectOverlay,
  onUpdateOverlay,
  onDeleteOverlay,
  onPageSize,
  onCanvasClick,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const taskRef = useRef<RenderTask | null>(null);
  const onPageSizeRef = useRef(onPageSize);
  useEffect(() => {
    onPageSizeRef.current = onPageSize;
  }, [onPageSize]);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renderZoom, setRenderZoom] = useState(zoom);

  useEffect(() => {
    const t = window.setTimeout(() => setRenderZoom(zoom), 120);
    return () => window.clearTimeout(t);
  }, [zoom]);
  useEffect(() => {
    setReady(false);
  }, [page.id]);

  useEffect(() => {
    let cancelled = false;
    let local: RenderTask | null = null;
    (async () => {
      setError(null);
      try {
        const pdf = await getPdf(page.file);
        if (cancelled) return;
        const p = await pdf.getPage(page.pageIndex + 1);
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const totalRot =
          ((((page.rotation ?? 0) + rotation) % 360) + 360) % 360;
        const vp = p.getViewport({
          scale: renderZoom * dpr,
          rotation: totalRot,
        });
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        canvas.style.width = `${vp.width / dpr}px`;
        canvas.style.height = `${vp.height / dpr}px`;
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) throw new Error("ctx null");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        taskRef.current?.cancel();
        local = p.render({ canvasContext: ctx, viewport: vp, canvas });
        taskRef.current = local;
        await local.promise;
        if (!cancelled) {
          setReady(true);
          const w = p.view[2] - p.view[0];
          const h = p.view[3] - p.view[1];
          onPageSizeRef.current?.(w, h);
        }
      } catch (e: unknown) {
        const err = e as { name?: string; message?: string };
        if (err?.name === "RenderingCancelledException") return;
        if (!cancelled) setError(err?.message ?? "Render failed");
      }
    })();
    return () => {
      cancelled = true;
      local?.cancel();
    };
  }, [page.file, page.pageIndex, page.rotation, page.id, rotation, renderZoom]);

  const handleBackgroundPointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-overlay="true"]')) return;
    if (!wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    onSelectOverlay?.(null);
    onCanvasClick?.((e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom);
  };

  const sortedOverlays = [...overlays].sort((a, b) => (a.z ?? 1) - (b.z ?? 1));

  return (
    <div
      ref={wrapRef}
      className={cn("relative inline-block", className)}
      onPointerDown={handleBackgroundPointerDown}
    >
      {!ready && !error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {error && (
        <div className="flex w-[420px] flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="h-6 w-6 text-destructive" />
          <p className="text-sm font-semibold text-destructive">{error}</p>
          <button
            onClick={() => setError(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}
      <div className="relative">
        <canvas
          ref={canvasRef}
          className={cn(
            "rounded-md bg-white shadow-[0_10px_30px_-12px_rgba(16,24,40,0.28)]",
            !ready && "opacity-0",
            error && "hidden",
          )}
        />
        {ready && sortedOverlays.length > 0 && (
          <div className="absolute inset-0 pointer-events-none">
            {sortedOverlays.map((o) => (
              <div
                key={o.id}
                className="pointer-events-auto"
                data-overlay="true"
              >
                <OverlayItem
                  overlay={o}
                  zoom={zoom}
                  selected={o.id === selectedOverlayId}
                  onSelect={() => onSelectOverlay?.(o.id)}
                  onUpdate={(patch) => onUpdateOverlay?.(o.id, patch)}
                  onDelete={() => onDeleteOverlay?.(o.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
