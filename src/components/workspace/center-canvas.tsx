"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Scan,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { PdfViewer } from "./pdf-viewer";
import { PageItem } from "@/lib/pdf-utils";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;
const ZOOM_STEP = 0.25;
const ZOOM_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

/** A4 @96dpi reference — used for "fit width / fit page" math. */
const PAGE_W = 794;
const PAGE_H = 1123;

type CenterCanvasProps = {
  selectedPage: PageItem | undefined;
  status: string;
  errorMsg: string;
  pages: PageItem[];
  selectedPageId: string | null;
  /** Optional — lets the canvas switch pages from its own toolbar. */
  onPageSelect?: (id: string) => void;
  /** Optional — hook up to your export handler. */
  onDownload?: () => void;
};

const clamp = (v: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, v));

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export function CenterCanvas({
  selectedPage,
  status,
  errorMsg,
  pages,
  selectedPageId,
  onPageSelect,
  onDownload,
}: CenterCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  /* ---- viewer state ---- */
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomMenuOpen, setZoomMenuOpen] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  /* ---- toast state (auto-dismiss) ---- */
  const [toastVisible, setToastVisible] = useState(false);
  useEffect(() => {
    if (status === "success" || status === "error") {
      setToastVisible(true);
      const t = setTimeout(() => setToastVisible(false), 4000);
      return () => clearTimeout(t);
    }
    setToastVisible(false);
  }, [status, errorMsg]);

  /* ---- track container size (for fit width / page) ---- */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setContainerSize({ width: r.width, height: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- fullscreen sync ---- */
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  /* ---- zoom handlers ---- */
  const zoomIn = useCallback(() => setZoom((z) => clamp(z + ZOOM_STEP)), []);
  const zoomOut = useCallback(() => setZoom((z) => clamp(z - ZOOM_STEP)), []);
  const resetZoom = useCallback(() => setZoom(1), []);

  const fitWidth = useCallback(() => {
    if (!containerSize.width) return;
    setZoom(clamp((containerSize.width - 96) / PAGE_W));
  }, [containerSize.width]);

  const fitPage = useCallback(() => {
    if (!containerSize.width || !containerSize.height) return;
    const zx = (containerSize.width - 96) / PAGE_W;
    const zy = (containerSize.height - 180) / PAGE_H;
    setZoom(clamp(Math.min(zx, zy)));
  }, [containerSize]);

  /* ---- rotation ---- */
  const rotateLeft = () => setRotation((r) => r - 90);
  const rotateRight = () => setRotation((r) => r + 90);

  /* ---- fullscreen ---- */
  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  /* ---- page navigation ---- */
  const currentIndex = useMemo(
    () => pages.findIndex((p) => p.id === selectedPageId),
    [pages, selectedPageId]
  );

  const goTo = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= pages.length) return;
      const p = pages[idx];
      if (p && onPageSelect) onPageSelect(p.id);
    },
    [pages, onPageSelect]
  );

  /* ---- keyboard shortcuts ---- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (typing) return;

      const meta = e.metaKey || e.ctrlKey;
      if (meta && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        zoomIn();
      } else if (meta && e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (meta && e.key === "0") {
        e.preventDefault();
        resetZoom();
      } else if (e.key === "ArrowLeft") {
        goTo(currentIndex - 1);
      } else if (e.key === "ArrowRight") {
        goTo(currentIndex + 1);
      } else if (e.key === "f" && !meta) {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [zoomIn, zoomOut, resetZoom, goTo, currentIndex]);

  /* ---- close zoom menu on outside click ---- */
  useEffect(() => {
    if (!zoomMenuOpen) return;
    const close = () => setZoomMenuOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [zoomMenuOpen]);

  const pageNumber = currentIndex >= 0 ? currentIndex + 1 : 0;

  return (
    <main
      ref={containerRef}
      className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/60"
      style={{
        backgroundImage:
          "radial-gradient(color-mix(in oklab, var(--foreground) 8%, transparent) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    >
      {/* ============================= TOASTS ============================= */}
      {toastVisible && status === "success" && (
        <div className="pointer-events-none absolute left-1/2 top-6 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-success px-5 py-2.5 text-sm font-semibold text-success-foreground shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="h-5 w-5" />
          PDF Exported Successfully
        </div>
      )}
      {toastVisible && status === "error" && (
        <div className="pointer-events-none absolute left-1/2 top-6 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-destructive px-5 py-2.5 text-sm font-semibold text-destructive-foreground shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-top-4">
          <AlertCircle className="h-5 w-5" />
          {errorMsg || "Something went wrong"}
        </div>
      )}

      {/* ============================= CANVAS ============================= */}
      <div className="relative flex-1 overflow-auto p-8">
        {selectedPage ? (
          <div
            className="mx-auto flex justify-center transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transformOrigin: "top center",
            }}
          >
            <PdfViewer page={selectedPage} />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-medium text-muted-foreground">
            Select a page from the left to view
          </div>
        )}
      </div>

      {/* ============================= TOOLBAR ============================ */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
        <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-border bg-card/95 px-2 py-1.5 shadow-[var(--shadow-soft)] backdrop-blur-xl">

          {/* ---- Page navigation ---- */}
          <div className="flex items-center gap-0.5">
            <ToolButton
              label="First page"
              onClick={() => goTo(0)}
              disabled={currentIndex <= 0}
            >
              <ChevronsLeft className="h-4 w-4" />
            </ToolButton>
            <ToolButton
              label="Previous page"
              onClick={() => goTo(currentIndex - 1)}
              disabled={currentIndex <= 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </ToolButton>

            <div className="mx-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <span className="font-semibold text-foreground">{pageNumber}</span>
              <span>/</span>
              <span>{pages.length || 1}</span>
            </div>

            <ToolButton
              label="Next page"
              onClick={() => goTo(currentIndex + 1)}
              disabled={currentIndex >= pages.length - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </ToolButton>
            <ToolButton
              label="Last page"
              onClick={() => goTo(pages.length - 1)}
              disabled={currentIndex >= pages.length - 1}
            >
              <ChevronsRight className="h-4 w-4" />
            </ToolButton>
          </div>

          <Divider />

          {/* ---- Zoom ---- */}
          <div className="flex items-center gap-0.5">
            <ToolButton label="Zoom out (Ctrl -)" onClick={zoomOut} disabled={zoom <= ZOOM_MIN}>
              <ZoomOut className="h-4 w-4" />
            </ToolButton>

            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setZoomMenuOpen((o) => !o)}
                className="min-w-[64px] rounded-lg px-2 py-1.5 text-xs font-semibold tabular-nums text-foreground transition-colors hover:bg-accent"
                title="Zoom presets"
              >
                {Math.round(zoom * 100)}%
              </button>

              {zoomMenuOpen && (
                <div className="absolute bottom-full left-1/2 z-50 mb-2 w-40 -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-[var(--shadow-soft)] animate-in fade-in zoom-in-95">
                  {ZOOM_PRESETS.map((z) => (
                    <button
                      key={z}
                      onClick={() => {
                        setZoom(z);
                        setZoomMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent ${
                        Math.abs(zoom - z) < 0.01
                          ? "bg-accent text-accent-foreground"
                          : "text-popover-foreground"
                      }`}
                    >
                      <span>{Math.round(z * 100)}%</span>
                      {Math.abs(zoom - z) < 0.01 && (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ToolButton label="Zoom in (Ctrl +)" onClick={zoomIn} disabled={zoom >= ZOOM_MAX}>
              <ZoomIn className="h-4 w-4" />
            </ToolButton>
          </div>

          <Divider />

          {/* ---- Fit / Rotate / Fullscreen ---- */}
          <div className="flex items-center gap-0.5">
            <ToolButton label="Fit width" onClick={fitWidth}>
              <Scan className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Fit page" onClick={fitPage}>
              <Maximize2 className="h-4 w-4 rotate-45" />
            </ToolButton>
            <ToolButton label="Rotate left" onClick={rotateLeft}>
              <RotateCcw className="h-4 w-4" />
            </ToolButton>
            <ToolButton label="Rotate right" onClick={rotateRight}>
              <RotateCw className="h-4 w-4" />
            </ToolButton>

            {onDownload && (
              <>
                <Divider />
                <ToolButton label="Download" onClick={onDownload}>
                  <Download className="h-4 w-4" />
                </ToolButton>
              </>
            )}

            <Divider />

            <ToolButton
              label={isFullscreen ? "Exit fullscreen" : "Fullscreen (F)"}
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </ToolButton>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */
function ToolButton({
  children,
  onClick,
  label,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="mx-1 h-5 w-px bg-border" />;
}