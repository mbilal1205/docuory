"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { RenderTask } from "pdfjs-dist";
import { Check, Trash2, Loader2, Ruler, Info } from "lucide-react";
import type { DetectedColumn } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

type Props = {
  file: File;
  initialColumns: DetectedColumn[];
  onSave: (columns: DetectedColumn[]) => void;
  onClose: () => void;
};

type PendingDraw = {
  xStart: number | null;
  xEnd: number | null;
  label: string;
};

export function ColumnDrawer({ file, initialColumns, onSave, onClose }: Props) {
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageWidth, setPageWidth] = useState(0);
  const [scale, setScale] = useState(1);
  const [columns, setColumns] = useState<DetectedColumn[]>(initialColumns);
  const [pending, setPending] = useState<PendingDraw | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  /* ─────────── Load PDF once ─────────── */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const buf = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buf }).promise;
        if (cancelled) {
  (doc as any).destroy?.().catch(() => {});
  return;
}

        setPdf(doc);
      } catch (err) {
        console.error("PDF load failed:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);

  /* ─────────── Render page 1 ─────────── */
  useEffect(() => {
    if (!pdf || !canvasRef.current || !containerRef.current) return;
    let cancelled = false;

    const render = async () => {
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
        renderTaskRef.current = null;
      }

      try {
        const page = await pdf.getPage(1);
        if (cancelled) return;

        const baseVp = page.getViewport({ scale: 1 });
        const contRect = containerRef.current!.getBoundingClientRect();
        const fitScale = Math.max(0.4, Math.min(2, (contRect.width - 48) / baseVp.width));

        const vp = page.getViewport({ scale: fitScale });
        const canvas = canvasRef.current!;
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        setScale(fitScale);
        setPageWidth(baseVp.width);

        const renderTask = page.render({
          canvasContext: ctx,
          viewport: vp,
        } as Parameters<typeof page.render>[0]);
        renderTaskRef.current = renderTask;

        try {
          await renderTask.promise;
        } catch (err: unknown) {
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

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
        renderTaskRef.current = null;
      }
    };
  }, [pdf]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!overlayRef.current) return;
      const rect = overlayRef.current.getBoundingClientRect();
      const xDisplay = e.clientX - rect.left;
      const xPdf = xDisplay / scale;

      if (!pending || pending.xStart === null) {
        setPending({ xStart: xPdf, xEnd: null, label: "" });
      } else if (pending.xEnd === null) {
        const xStart = Math.min(pending.xStart, xPdf);
        const xEnd = Math.max(pending.xStart, xPdf);
        setPending({ ...pending, xStart, xEnd });
      }
    },
    [pending, scale]
  );

  const commitPending = () => {
    if (!pending || pending.xStart === null || pending.xEnd === null) return;
    const label = pending.label.trim() || `Column ${columns.length + 1}`;
    const key =
      label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") ||
      `col_${columns.length + 1}`;
    setColumns(
      [
        ...columns,
        {
          key,
          label,
          xStart: pending.xStart,
          xEnd: pending.xEnd,
          confidence: 0.6,
        },
      ].sort((a, b) => a.xStart - b.xStart)
    );
    setPending(null);
  };

  const cancelPending = () => setPending(null);
  const removeColumn = (key: string) => setColumns(columns.filter((c) => c.key !== key));
  const updateLabel = (key: string, label: string) =>
    setColumns(columns.map((c) => (c.key === key ? { ...c, label } : c)));

  const save = () => {
    if (columns.length === 0) return;
    onSave(columns);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-3 sm:px-4">
        <div className="flex items-center gap-2">
          <Ruler className="h-4 w-4 text-emerald-600" />
          <span className="text-sm font-semibold text-foreground">Edit columns</span>
          <Badge variant="secondary" className="text-[10px]">
            {columns.length} defined
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onClose} className="h-8">
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={save}
            disabled={columns.length === 0}
            className="h-8 gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <Check className="h-3.5 w-3.5" /> Save
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div ref={containerRef} className="flex-1 overflow-auto bg-muted/20 p-4">
          {loading && (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
          {!loading && (
            <div className="mx-auto" style={{ width: pageWidth ? pageWidth * scale : "auto" }}>
              <div
                ref={overlayRef}
                onClick={handleClick}
                className="relative cursor-crosshair select-none rounded shadow-2xl"
                style={{ width: pageWidth ? pageWidth * scale : "auto" }}
              >
                <canvas ref={canvasRef} className="block max-w-full" />

                {columns.map((col) => (
                  <div
                    key={col.key}
                    className="pointer-events-none absolute inset-y-0 border-l-2 border-r-2 border-emerald-500/60 bg-emerald-500/5"
                    style={{
                      left: col.xStart * scale,
                      width: (col.xEnd - col.xStart) * scale,
                    }}
                  >
                    <span className="absolute left-1 top-1 rounded bg-emerald-600 px-1 py-0.5 text-[9px] font-bold text-white">
                      {col.label}
                    </span>
                  </div>
                ))}

                {pending && pending.xStart !== null && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-amber-500"
                      style={{ left: pending.xStart * scale }}
                    />
                    {pending.xEnd !== null && (
                      <div
                        className="pointer-events-none absolute inset-y-0 w-0.5 bg-amber-500"
                        style={{ left: pending.xEnd * scale }}
                      />
                    )}
                    {pending.xEnd !== null && (
                      <div
                        className="pointer-events-none absolute inset-y-0 bg-amber-500/15"
                        style={{
                          left: pending.xStart * scale,
                          width: (pending.xEnd - pending.xStart) * scale,
                        }}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-72 shrink-0 overflow-y-auto border-l border-border bg-card p-3">
          <div className="space-y-3">
            {pending && pending.xStart !== null && (
              <div className="rounded-lg border-2 border-amber-500/50 bg-amber-500/5 p-2.5">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                  {pending.xEnd === null ? "Click end of column" : "Label column"}
                </p>
                {pending.xEnd !== null && (
                  <>
                    <Input
                      value={pending.label}
                      onChange={(e) => setPending({ ...pending, label: e.target.value })}
                      placeholder="e.g. Date, Amount"
                      className="mb-1.5 h-8 text-xs"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitPending();
                        if (e.key === "Escape") cancelPending();
                      }}
                    />
                    <div className="flex gap-1">
                      <Button size="sm" onClick={commitPending} className="h-7 flex-1 text-xs">
                        Add
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={cancelPending}
                        className="h-7 text-xs"
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold">Columns</Label>
              {!pending && (
                <span className="text-[10px] text-muted-foreground">Click on page to add</span>
              )}
            </div>

            {columns.length === 0 && (
              <p className="rounded-lg bg-muted/40 px-2 py-3 text-center text-[10px] text-muted-foreground">
                No columns yet. Click on the PDF page to mark the start of a column, then
                click again at the end.
              </p>
            )}

            <div className="space-y-1.5">
              {columns.map((col) => (
                <div key={col.key} className="rounded-lg border border-border bg-background p-2">
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={col.label}
                      onChange={(e) => updateLabel(col.key, e.target.value)}
                      className="h-7 flex-1 px-1.5 text-xs font-medium"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => removeColumn(col.key)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <p className="mt-1 font-mono text-[9px] text-muted-foreground">
                    x: {Math.round(col.xStart)} → {Math.round(col.xEnd)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-center gap-1.5 border-t border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
        <Info className="h-3 w-3 text-emerald-600" />
        Click on the PDF to mark start of a column, click again for end
      </div>
    </div>
  );
}