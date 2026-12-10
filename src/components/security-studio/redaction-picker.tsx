"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import {
  X, ChevronLeft, ChevronRight, Trash2, Check, Loader2, Info,
} from "lucide-react";
import type { RedactionMap, RedactionRect } from "./types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

type Props = {
  file: File;
  initialAreas: RedactionMap;
  onSave: (areas: RedactionMap) => void;
  onClose: () => void;
};

export function RedactionPicker({ file, initialAreas, onSave, onClose }: Props) {
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [areas, setAreas] = useState<RedactionMap>(initialAreas);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const [currentRect, setCurrentRect] = useState<RedactionRect | null>(null);

  // Load PDF once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const buf = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buf }).promise;
        if (cancelled) return;
        setPdf(doc);
        setTotalPages(doc.numPages);
        setLoading(false);
      } catch (e) {
        console.error(e);
        setError("Failed to load PDF.");
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [file]);

  // Render current page
  useEffect(() => {
    if (!pdf || !overlayRef.current || !containerRef.current) return;
    let cancelled = false;
    (async () => {
      const page = await pdf.getPage(pageNum);
      const contRect = containerRef.current!.getBoundingClientRect();
      const baseVp = page.getViewport({ scale: 1 });
      const scale = Math.min(
        (contRect.width - 32) / baseVp.width,
        (contRect.height - 32) / baseVp.height,
        3
      );
      const vp = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      const ctx = canvas.getContext("2d");
      if (!ctx || cancelled) return;
      await page.render({ canvasContext: ctx, viewport: vp } as any).promise;
      if (cancelled) return;
      overlayRef.current!.innerHTML = "";
      overlayRef.current!.appendChild(canvas);
      canvas.style.display = "block";
      canvas.style.maxWidth = "100%";
    })();
    return () => { cancelled = true; };
  }, [pdf, pageNum]);

  const pageAreas = areas[pageNum] || [];

  const getPct = useCallback((clientX: number, clientY: number) => {
    const el = overlayRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const { x, y } = getPct(e.clientX, e.clientY);
    setDrawing({ x0: x, y0: y, x1: x, y1: y });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing) return;
    const { x, y } = getPct(e.clientX, e.clientY);
    setDrawing({ ...drawing, x1: x, y1: y });
    const rect: RedactionRect = {
      x: Math.min(drawing.x0, x),
      y: Math.min(drawing.y0, y),
      w: Math.abs(x - drawing.x0),
      h: Math.abs(y - drawing.y0),
    };
    setCurrentRect(rect);
  };

  const onPointerUp = () => {
    if (!currentRect) { setDrawing(null); return; }
    if (currentRect.w > 0.5 && currentRect.h > 0.5) {
      setAreas((prev) => ({
        ...prev,
        [pageNum]: [...(prev[pageNum] || []), currentRect],
      }));
    }
    setDrawing(null);
    setCurrentRect(null);
  };

  const deleteRect = (idx: number) => {
    setAreas((prev) => {
      const list = [...(prev[pageNum] || [])];
      list.splice(idx, 1);
      if (list.length === 0) {
        const next = { ...prev };
        delete next[pageNum];
        return next;
      }
      return { ...prev, [pageNum]: list };
    });
  };

  const clearPage = () => {
    setAreas((prev) => {
      const next = { ...prev };
      delete next[pageNum];
      return next;
    });
  };

  const totalMarked = Object.values(areas).reduce((s, arr) => s + arr.length, 0);
  const pagesMarked = Object.keys(areas).length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-3 sm:px-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1 border-red-500/30 bg-red-500/10 text-red-600">
            Draw redactions
          </Badge>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Click & drag to draw · Click a box to remove
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onClose} className="h-9">
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => onSave(areas)}
            className="h-9 gap-1.5 bg-success text-success-foreground hover:bg-success/90"
          >
            <Check className="h-4 w-4" /> Save ({totalMarked})
          </Button>
        </div>
      </div>

      {/* Page navigation */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/30 px-3 py-2 sm:px-4">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            disabled={pageNum <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[64px] text-center text-sm font-medium">
            {pageNum} / {totalPages}
          </span>
          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
            disabled={pageNum >= totalPages}
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">
            {pagesMarked} page{pagesMarked !== 1 && "s"} · {totalMarked} box{totalMarked !== 1 && "es"}
          </span>
          {pageAreas.length > 0 && (
            <Button
              variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={clearPage}
            >
              <Trash2 className="h-3 w-3" /> Clear page
            </Button>
          )}
        </div>
      </div>

      {/* Canvas area */}
      <div
        ref={containerRef}
        className="relative flex flex-1 items-center justify-center overflow-auto bg-gradient-to-br from-muted/40 via-muted/20 to-muted/40 p-4"
      >
        {loading && (
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="text-sm">Loading PDF…</p>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}
        {!loading && !error && (
          <div
            ref={overlayRef}
            className="relative cursor-crosshair select-none rounded-lg shadow-2xl"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{ touchAction: "none" }}
          >
            {/* Existing rectangles */}
            {pageAreas.map((r, i) => (
              <div
                key={i}
                onClick={(e) => { e.stopPropagation(); deleteRect(i); }}
                className="group absolute border-2 border-red-500 bg-red-500/30 cursor-pointer transition-colors hover:bg-red-500/50"
                style={{
                  left: `${r.x}%`,
                  top: `${r.y}%`,
                  width: `${r.w}%`,
                  height: `${r.h}%`,
                }}
                title="Click to remove"
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <X className="h-5 w-5 text-white drop-shadow" />
                </div>
              </div>
            ))}
            {/* Currently drawing */}
            {currentRect && (
              <div
                className="pointer-events-none absolute border-2 border-dashed border-red-500 bg-red-500/25"
                style={{
                  left: `${currentRect.x}%`,
                  top: `${currentRect.y}%`,
                  width: `${currentRect.w}%`,
                  height: `${currentRect.h}%`,
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Bottom hint */}
      <div className="flex shrink-0 items-center justify-center gap-1.5 border-t border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
        <Info className="h-3 w-3 text-brand-blue" />
        Redacted areas are permanently removed — original text cannot be recovered.
      </div>
    </div>
  );
}