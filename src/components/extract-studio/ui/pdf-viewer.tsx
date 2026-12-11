"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { RenderTask } from "pdfjs-dist";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ExtractedRow } from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

type Props = {
  file: File;
  page: number;
  onPageChange: (p: number) => void;
  totalPages: number;
  rows: ExtractedRow[];
  selectedRowId: string | null;
  onSelectRow: (id: string) => void;
};

export function PdfViewer({
  file, page, onPageChange, totalPages, rows, selectedRowId, onSelectRow,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pageDims, setPageDims] = useState({ w: 0, h: 0 });

  /* ─────────── Load PDF once per file ─────────── */
  useEffect(() => {
    let cancelled = false;
    setPdf(null);
    setLoading(true);
    setError(null);

    (async () => {
      try {
        const buf = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buf }).promise;
        if (cancelled) {
  (doc as any).destroy?.().catch(() => {});
  return;
}

        setPdf(doc);
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          console.error("PDF load failed:", err);
          setError("Failed to load PDF");
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file]);

  /* ─────────── Render current page ─────────── */
  useEffect(() => {
    if (!pdf || !canvasRef.current || !containerRef.current) return;
    let cancelled = false;

    const render = async () => {
      /* 1. Cancel any in-flight render first */
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
        renderTaskRef.current = null;
      }

      try {
        const p = await pdf.getPage(page);
        if (cancelled) return;

        const baseVp = p.getViewport({ scale: 1 });
        const contRect = containerRef.current!.getBoundingClientRect();
        const available = contRect.width - 24;
        const fitScale = Math.max(0.4, Math.min(2.5, available / baseVp.width));

        const vp = p.getViewport({ scale: fitScale });
        const canvas = canvasRef.current!;
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        setScale(fitScale);
        setPageDims({ w: vp.width, h: vp.height });

        /* 2. Create render task and store ref */
        const renderTask = p.render({
          canvasContext: ctx,
          viewport: vp,
        } as Parameters<typeof p.render>[0]);
        renderTaskRef.current = renderTask;

        try {
          await renderTask.promise;
        } catch (err: unknown) {
          /* 3. Ignore expected cancellation */
          const name = (err as { name?: string })?.name;
          if (name !== "RenderingCancelledException") {
            console.error("PDF render error:", err);
          }
        } finally {
          if (renderTaskRef.current === renderTask) {
            renderTaskRef.current = null;
          }
        }
      } catch (err: unknown) {
        const name = (err as { name?: string })?.name;
        if (!cancelled && name !== "RenderingCancelledException") {
          console.error("PDF page error:", err);
        }
      }
    };

    render();

    /* 4. Cleanup — cancel render on unmount/dep change */
    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
        renderTaskRef.current = null;
      }
    };
  }, [pdf, page]);

  const pageRows = rows.filter((r) => r.page === page);

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card">
      {/* Toolbar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="icon" className="h-7 w-7"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[60px] text-center text-xs font-medium">
            {page} / {totalPages}
          </span>
          <Button
            variant="ghost" size="icon" className="h-7 w-7"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        {pageRows.length > 0 && (
          <Badge variant="secondary" className="text-[10px]">
            {pageRows.length} row{pageRows.length !== 1 && "s"}
          </Badge>
        )}
      </div>

      {/* Canvas + overlay */}
      <div ref={containerRef} className="relative flex-1 overflow-auto bg-muted/20 p-3">
        {loading && (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
        {error && (
          <div className="flex h-full items-center justify-center text-sm text-destructive">
            {error}
          </div>
        )}
        {!loading && !error && (
          <div className="relative mx-auto" style={{ width: pageDims.w || "100%" }}>
            <canvas ref={canvasRef} className="block max-w-full rounded shadow" />
            {pageRows.map((row) => {
              const top = row.yTop * scale;
              const height = Math.max(4, (row.yBottom - row.yTop) * scale);
              const selected = selectedRowId === row.id;
              const hasError = row.warnings.length > 0;
              return (
                <button
                  key={row.id}
                  onClick={() => onSelectRow(row.id)}
                  className={`absolute left-0 right-0 cursor-pointer transition-all ${
                    selected
                      ? "bg-emerald-500/25 ring-2 ring-emerald-500"
                      : hasError
                        ? "bg-amber-400/15 ring-1 ring-amber-400/40 hover:bg-amber-400/25"
                        : "hover:bg-emerald-400/15 ring-1 ring-transparent hover:ring-emerald-400/40"
                  }`}
                  style={{ top, height }}
                  aria-label={`Row at y=${Math.round(row.yTop)}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}