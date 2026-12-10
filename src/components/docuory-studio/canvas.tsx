"use client";
import {
  AlertCircle,
  Bold,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Italic,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Scan,
  Trash2,
  Type,
  PenTool,
  X,
  ZoomIn,
  ZoomOut,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Palette,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useEditor } from "./context";
import { ToolButton, Divider } from "./primitives";
import { PdfViewer } from "../workspace/pdf-viewer";

const ZOOM_MIN = 0.25,
  ZOOM_MAX = 4,
  ZOOM_STEP = 0.25;
const ZOOM_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
const clamp = (v: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, v));
const A4 = { w: 595, h: 842 };
const TEXT_COLORS = [
  "#0B1220",
  "#1D4ED8",
  "#0F766E",
  "#DC2626",
  "#B45309",
  "#7C3AED",
  "#64748B",
  "#FFFFFF",
];

export function CenterCanvas() {
  const {
    pages,
    selectedPage,
    selectedPageId,
    selectPage,
    zoom,
    setZoom,
    rotateSelected,
    toast,
    overlays,
    addOverlay,
    updateOverlay,
    removeOverlay,
    mode,
    setMode,
    openDialog,
    showToast,
    watermark,
  } = useEditor();

  const containerRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isFull, setIsFull] = useState(false);
  const [zoomMenu, setZoomMenu] = useState(false);
  const [csize, setCsize] = useState({ width: 0, height: 0 });
  const [psize, setPsize] = useState(A4);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(
    null,
  );

  const idx = useMemo(
    () => pages.findIndex((p) => p.id === selectedPageId),
    [pages, selectedPageId],
  );
  const pageNum = idx >= 0 ? idx + 1 : 0;
  const pageOverlays = useMemo(
    () => overlays.filter((o) => o.pageId === selectedPageId),
    [overlays, selectedPageId],
  );
  const selectedOverlay = useMemo(
    () => pageOverlays.find((o) => o.id === selectedOverlayId),
    [pageOverlays, selectedOverlayId],
  );

  useEffect(() => {
    setSelectedOverlayId(null);
  }, [selectedPageId]);

  // Resize Observer to track container size
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((es) => {
      const r = es[0].contentRect;
      setCsize({ width: r.width, height: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onFs = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // 🔥 AUTO-FIT WIDTH ON MOBILE: Jab naya page aaye ya screen resize ho, mobile par khud fit ho jaye
  useEffect(() => {
    if (selectedPage && csize.width > 0) {
      if (window.innerWidth < 768) {
        const padding = 32; // P-4 padding ka hisaab
        const newZoom = clamp((csize.width - padding) / psize.w);
        setZoom(newZoom);
      }
    }
  }, [selectedPage?.id, csize.width, psize.w, setZoom]);

  const goTo = useCallback(
    (i: number) => {
      if (i < 0 || i >= pages.length) return;
      const p = pages[i];
      if (p) selectPage(p.id);
    },
    [pages, selectPage],
  );

  const zoomIn = () => setZoom(clamp(zoom + ZOOM_STEP));
  const zoomOut = () => setZoom(clamp(zoom - ZOOM_STEP));
  const fitW = () =>
    csize.width && setZoom(clamp((csize.width - 32) / psize.w)); // Mobile padding 32
  const fitP = () => {
    if (!csize.width || !csize.height) return;
    setZoom(
      clamp(
        Math.min((csize.width - 32) / psize.w, (csize.height - 180) / psize.h),
      ),
    );
  };

  const doRotateL = () => {
    setRotation((r) => r - 90);
    rotateSelected(-90);
  };
  const doRotateR = () => {
    setRotation((r) => r + 90);
    rotateSelected(90);
  };

  const toggleFs = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const duplicateSelected = () => {
    if (!selectedOverlay) return;
    const { id: _id, ...rest } = selectedOverlay as any;
    const clone = addOverlay({ ...rest, x: rest.x + 15, y: rest.y + 15 });
    setSelectedOverlayId(clone.id);
    showToast({ kind: "success", message: "Duplicated" });
  };

  const handlePageSize = useCallback((w: number, h: number) => {
    setPsize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
  }, []);

  const handleCanvasClick = (xPt: number, yPt: number) => {
    if (!selectedPageId) return;
    if (mode === "text") {
      const o = addOverlay({
        type: "text",
        pageId: selectedPageId,
        x: xPt,
        y: yPt,
        text: "",
        fontSize: 14,
        color: "#0B1220",
        bold: false,
        fontFamily: "sans",
        z: 1,
        width: 200,
        align: "left",
        lineHeight: 1.2,
      });
      setSelectedOverlayId(o.id);
      setMode("view");
    } else if (mode === "sign") {
      openDialog("signature");
    }
  };

  return (
    <main
      ref={containerRef}
      className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/60"
      style={{
        backgroundImage:
          "radial-gradient(color-mix(in oklab, var(--foreground) 7%, transparent) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    >
      {mode !== "view" && !selectedOverlay && (
        <div className="absolute left-1/2 top-4 z-40 -translate-x-1/2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg whitespace-nowrap">
          {mode === "text"
            ? "Click on the page to place text"
            : "Draw signature in the dialog"}
          <button
            onClick={() => setMode("view")}
            className="ml-2 opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* ★ Contextual Toolbar (Responsive with Horizontal Scroll) */}
      {selectedOverlay && (
        <div className="absolute left-1/2 top-2 md:top-4 z-40 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-card/95 px-2 py-1.5 shadow-xl backdrop-blur-xl max-w-[95vw] overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {selectedOverlay.type === "text" && (
            <>
              <ToolButton
                label="Bold"
                onClick={() =>
                  updateOverlay(selectedOverlay.id, {
                    bold: !selectedOverlay.bold,
                  } as any)
                }
              >
                <Bold
                  className={cn(
                    "h-4 w-4",
                    selectedOverlay.bold && "text-primary",
                  )}
                />
              </ToolButton>
              <ToolButton
                label="Italic"
                onClick={() =>
                  updateOverlay(selectedOverlay.id, {
                    italic: !selectedOverlay.italic,
                  } as any)
                }
              >
                <Italic
                  className={cn(
                    "h-4 w-4",
                    selectedOverlay.italic && "text-primary",
                  )}
                />
              </ToolButton>
              <ToolButton
                label="Underline"
                onClick={() =>
                  updateOverlay(selectedOverlay.id, {
                    underline: !selectedOverlay.underline,
                  } as any)
                }
              >
                <Underline
                  className={cn(
                    "h-4 w-4",
                    selectedOverlay.underline && "text-primary",
                  )}
                />
              </ToolButton>
              <Divider />
              <div className="flex items-center bg-muted rounded-md p-0.5 shrink-0">
                <button
                  onClick={() =>
                    updateOverlay(selectedOverlay.id, { align: "left" } as any)
                  }
                  className={cn(
                    "p-1 rounded",
                    (selectedOverlay.align || "left") === "left"
                      ? "bg-white shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  <AlignLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    updateOverlay(selectedOverlay.id, {
                      align: "center",
                    } as any)
                  }
                  className={cn(
                    "p-1 rounded",
                    selectedOverlay.align === "center"
                      ? "bg-white shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  <AlignCenter className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    updateOverlay(selectedOverlay.id, { align: "right" } as any)
                  }
                  className={cn(
                    "p-1 rounded",
                    selectedOverlay.align === "right"
                      ? "bg-white shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  <AlignRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    updateOverlay(selectedOverlay.id, {
                      align: "justify",
                    } as any)
                  }
                  className={cn(
                    "p-1 rounded",
                    selectedOverlay.align === "justify"
                      ? "bg-white shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  <AlignJustify className="h-4 w-4" />
                </button>
              </div>
              <Divider />
              <select
                value={selectedOverlay.lineHeight ?? 1.2}
                onChange={(e) =>
                  updateOverlay(selectedOverlay.id, {
                    lineHeight: Number(e.target.value),
                  } as any)
                }
                className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium shrink-0"
              >
                <option value={1}>1.0</option>
                <option value={1.2}>1.2</option>
                <option value={1.5}>1.5</option>
                <option value={2}>2.0</option>
              </select>
              <select
                value={selectedOverlay.fontFamily ?? "sans"}
                onChange={(e) =>
                  updateOverlay(selectedOverlay.id, {
                    fontFamily: e.target.value as any,
                  } as any)
                }
                className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium shrink-0"
              >
                <option value="sans">Sans</option>
                <option value="serif">Serif</option>
                <option value="mono">Mono</option>
              </select>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  onClick={() =>
                    updateOverlay(selectedOverlay.id, {
                      fontSize: Math.max(6, selectedOverlay.fontSize - 1),
                    } as any)
                  }
                  className="h-7 w-7 rounded-md text-sm font-semibold text-muted-foreground hover:bg-accent"
                >
                  −
                </button>
                <input
                  type="number"
                  value={selectedOverlay.fontSize}
                  onChange={(e) =>
                    updateOverlay(selectedOverlay.id, {
                      fontSize: Math.max(6, +e.target.value || 14),
                    } as any)
                  }
                  className="w-12 rounded-md border border-border bg-background px-1 py-1 text-center text-xs font-medium"
                />
                <button
                  onClick={() =>
                    updateOverlay(selectedOverlay.id, {
                      fontSize: Math.min(200, selectedOverlay.fontSize + 1),
                    } as any)
                  }
                  className="h-7 w-7 rounded-md text-sm font-semibold text-muted-foreground hover:bg-accent"
                >
                  +
                </button>
              </div>
              <Divider />
              <div className="flex items-center gap-2 px-1 shrink-0">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() =>
                      updateOverlay(selectedOverlay.id, { color: c } as any)
                    }
                    className={cn(
                      "h-5 w-5 rounded-full border border-border hover:scale-110",
                      selectedOverlay.color === c &&
                        "ring-2 ring-primary ring-offset-1",
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <div className="relative h-5 w-5 overflow-hidden rounded-full border border-border cursor-pointer flex items-center justify-center">
                  <Palette className="h-3 w-3 text-muted-foreground z-10" />
                  <input
                    type="color"
                    className="absolute -inset-2 h-10 w-10 cursor-pointer opacity-0"
                    value={selectedOverlay.color || "#000000"}
                    onChange={(e) =>
                      updateOverlay(selectedOverlay.id, {
                        color: e.target.value,
                      } as any)
                    }
                    title="Custom Color"
                  />
                </div>
              </div>
            </>
          )}

          {selectedOverlay.type === "shape" && (
            <>
              <span className="text-xs font-semibold px-2 capitalize shrink-0">
                {selectedOverlay.shapeType}
              </span>
              <Divider />
              <div className="flex items-center gap-2 px-1 shrink-0">
                <span className="text-xs text-muted-foreground">Stroke:</span>
                <div className="relative h-5 w-5 rounded-full border border-border overflow-hidden">
                  <input
                    type="color"
                    className="absolute -inset-2 h-10 w-10 cursor-pointer"
                    value={selectedOverlay.strokeColor || "#000000"}
                    onChange={(e) =>
                      updateOverlay(selectedOverlay.id, {
                        strokeColor: e.target.value,
                      } as any)
                    }
                  />
                </div>
                <span className="text-xs text-muted-foreground ml-2">
                  Fill:
                </span>
                <div className="relative h-5 w-5 rounded-full border border-border overflow-hidden">
                  <input
                    type="color"
                    className="absolute -inset-2 h-10 w-10 cursor-pointer"
                    value={
                      selectedOverlay.fillColor === "transparent"
                        ? "#ffffff"
                        : selectedOverlay.fillColor || "#ffffff"
                    }
                    onChange={(e) =>
                      updateOverlay(selectedOverlay.id, {
                        fillColor: e.target.value,
                      } as any)
                    }
                  />
                </div>
              </div>
            </>
          )}

          {selectedOverlay.type === "note" && (
            <>
              <span className="text-xs font-semibold px-2 shrink-0">
                Sticky Note
              </span>
              <Divider />
              <div className="flex items-center gap-2 px-1 shrink-0">
                <span className="text-xs text-muted-foreground">Bg:</span>
                <div className="relative h-5 w-5 rounded-full border border-border overflow-hidden">
                  <input
                    type="color"
                    className="absolute -inset-2 h-10 w-10 cursor-pointer"
                    value={selectedOverlay.bgColor || "#FEF08A"}
                    onChange={(e) =>
                      updateOverlay(selectedOverlay.id, {
                        bgColor: e.target.value,
                      } as any)
                    }
                  />
                </div>
              </div>
            </>
          )}

          <Divider />
          <ToolButton label="Duplicate" onClick={duplicateSelected}>
            <Copy className="h-4 w-4" />
          </ToolButton>
          <ToolButton
            label="Delete"
            onClick={() => {
              removeOverlay(selectedOverlay.id);
              setSelectedOverlayId(null);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </ToolButton>
          <Divider />
          <ToolButton label="Done" onClick={() => setSelectedOverlayId(null)}>
            <X className="h-4 w-4" />
          </ToolButton>
        </div>
      )}

      {toast && (
        <div
          className={cn(
            "pointer-events-none absolute left-1/2 top-16 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg animate-in fade-in slide-in-from-top-4 whitespace-nowrap",
            toast.kind === "success" && "bg-success text-success-foreground",
            toast.kind === "error" &&
              "bg-destructive text-destructive-foreground",
            toast.kind === "info" && "bg-info text-info-foreground",
          )}
        >
          {toast.kind === "success" && <CheckCircle2 className="h-5 w-5" />}
          {toast.kind === "error" && <AlertCircle className="h-5 w-5" />}
          {toast.message}
        </div>
      )}

      {pages.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Type className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            No document yet
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Upload a PDF or start with a blank page. Everything runs locally.
          </p>
        </div>
      )}

      {/* 🔥 FIXED OVERFLOW: Ab PDF screen se bahar nahi jayegi, m-auto se center rahegi */}
      {selectedPage && (
        <div className="flex-1 w-full h-full overflow-auto flex relative">
          <div className="m-auto p-2 pb-24 md:p-8 md:pb-28 relative">
            {watermark.enabled && watermark.text.trim() && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-10 select-none">
                <span
                  style={{
                    fontSize: "80px",
                    fontWeight: 800,
                    color: `rgba(16, 24, 40, ${watermark.opacity})`,
                    transform: `rotate(${watermark.rotation}deg)`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {watermark.text}
                </span>
              </div>
            )}
            <PdfViewer
              page={selectedPage}
              zoom={zoom}
              rotation={rotation}
              overlays={pageOverlays}
              selectedOverlayId={selectedOverlayId}
              onSelectOverlay={setSelectedOverlayId}
              onUpdateOverlay={(id, patch) => updateOverlay(id, patch)}
              onDeleteOverlay={(id) => {
                removeOverlay(id);
                if (selectedOverlayId === id) setSelectedOverlayId(null);
              }}
              onPageSize={handlePageSize}
              onCanvasClick={handleCanvasClick}
            />
          </div>
        </div>
      )}

      {/* ★ Bottom Toolbar (Fixed Overflow) */}
      {pages.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 md:bottom-6 flex justify-center px-2 md:px-4">
          <div className="pointer-events-auto flex items-center gap-0.5 md:gap-1 rounded-xl md:rounded-2xl border border-border bg-card/95 px-1.5 md:px-2 py-1.5 shadow-lg backdrop-blur-xl max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <ToolButton
              label="Add Text"
              onClick={() => setMode(mode === "text" ? "view" : "text")}
            >
              <Type
                className={cn("h-4 w-4", mode === "text" && "text-primary")}
              />
            </ToolButton>
            <ToolButton
              label="Sign"
              onClick={() => {
                setMode("sign");
                openDialog("signature");
              }}
            >
              <PenTool
                className={cn("h-4 w-4", mode === "sign" && "text-primary")}
              />
            </ToolButton>
            <Divider />
            <ToolButton
              label="First"
              onClick={() => goTo(0)}
              disabled={idx <= 0}
            >
              <ChevronsLeft className="h-4 w-4" />
            </ToolButton>
            <ToolButton
              label="Prev"
              onClick={() => goTo(idx - 1)}
              disabled={idx <= 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </ToolButton>
            <div className="mx-1 flex items-center gap-1 text-xs font-medium shrink-0">
              <span className="font-semibold text-foreground">{pageNum}</span>
              <span className="text-muted-foreground">/</span>
              <span className="text-muted-foreground">{pages.length}</span>
            </div>
            <ToolButton
              label="Next"
              onClick={() => goTo(idx + 1)}
              disabled={idx >= pages.length - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </ToolButton>
            <ToolButton
              label="Last"
              onClick={() => goTo(pages.length - 1)}
              disabled={idx >= pages.length - 1}
            >
              <ChevronsRight className="h-4 w-4" />
            </ToolButton>
            <Divider />
            <ToolButton
              label="Zoom out"
              onClick={zoomOut}
              disabled={zoom <= ZOOM_MIN}
            >
              <ZoomOut className="h-4 w-4" />
            </ToolButton>
            <div
              className="relative shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setZoomMenu((o) => !o)}
                className="min-w-[50px] md:min-w-[64px] rounded-lg px-1 md:px-2 py-1.5 text-xs font-semibold tabular-nums text-foreground hover:bg-accent"
              >
                {Math.round(zoom * 100)}%
              </button>
              {zoomMenu && (
                <div className="absolute bottom-full left-1/2 z-50 mb-2 w-36 -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-xl">
                  {ZOOM_PRESETS.map((z) => {
                    const active = Math.abs(zoom - z) < 0.01;
                    return (
                      <button
                        key={z}
                        onClick={() => {
                          setZoom(z);
                          setZoomMenu(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-accent",
                          active && "bg-accent",
                        )}
                      >
                        {Math.round(z * 100)}%{" "}
                        {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <ToolButton
              label="Zoom in"
              onClick={zoomIn}
              disabled={zoom >= ZOOM_MAX}
            >
              <ZoomIn className="h-4 w-4" />
            </ToolButton>
            <Divider />
            <ToolButton label="Fit width" onClick={fitW}>
              <Scan className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Fit page" onClick={fitP}>
              <Maximize2 className="h-4 w-4 rotate-45" />
            </ToolButton>
            <ToolButton label="Rotate left" onClick={doRotateL}>
              <RotateCcw className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Rotate right" onClick={doRotateR}>
              <RotateCw className="h-4 w-4" />
            </ToolButton>
            <ToolButton
              label={isFull ? "Exit fullscreen" : "Fullscreen"}
              onClick={toggleFs}
            >
              {isFull ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </ToolButton>
          </div>
        </div>
      )}
    </main>
  );
}
