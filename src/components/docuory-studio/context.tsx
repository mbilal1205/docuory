"use client";

import {
  createContext, useCallback, useContext, useMemo, useState, type ReactNode,
} from "react";
import * as pdfjsLib from "pdfjs-dist";
import {
  buildDocument, downloadBytes, makeBlankPage,
} from "@/lib/pdf-operations";
import type {
  DialogKey, DistributiveOmit, EditorMode, Overlay, PageItem, PageSetup, ToastState, Watermark,
} from "./types";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// 🔥 YAHAN TYPE UPDATE KIYA GAYA HAI
type Ctx = {
  pages: PageItem[];
  selectedPageId: string | null;
  selectedPage: PageItem | undefined;
  overlays: Overlay[];

  selectPage: (id: string) => void;
  addBlankPage: () => Promise<void>;
  addPdfFile: (file: File) => Promise<void>;
  deleteSelected: () => void;
  rotateSelected: (delta: number) => void;
  reorderPages: (from: number, to: number) => void;

  addOverlay: (o: DistributiveOmit<Overlay, "id">) => Overlay;
  updateOverlay: (id: string, patch: Partial<Overlay>) => void;
  removeOverlay: (id: string) => void;

  mode: EditorMode;
  setMode: (m: EditorMode) => void;
  zoom: number;
  setZoom: (z: number) => void;

  pageSetup: PageSetup;
  setPageSetup: (p: PageSetup) => void;
  watermark: Watermark;
  setWatermark: (w: Watermark) => void;

  dialog: DialogKey;
  openDialog: (d: DialogKey) => void;
  closeDialog: () => void;

  toast: ToastState;
  showToast: (t: ToastState) => void;

  exportPdf: (filename?: string) => Promise<void>;

  // 🔥 SIDEBARS KI STATE
  showLeft: boolean;
  setShowLeft: (s: boolean) => void;
  showRight: boolean;
  setShowRight: (s: boolean) => void;
};

const EditorCtx = createContext<Ctx | null>(null);

export function EditorProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [mode, setMode] = useState<EditorMode>("view");
  const [zoom, setZoom] = useState(1);
  const [dialog, setDialog] = useState<DialogKey>(null);
  const [toast, setToast] = useState<ToastState>(null);

  // 🔥 SIDEBARS KI STATE INITIALIZE KI GAYI HAI
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);

  const [pageSetup, setPageSetup] = useState<PageSetup>({
    size: "A4", orientation: "portrait",
    margins: { top: 40, right: 40, bottom: 40, left: 40 },
    showHeader: false, showFooter: true, showPageNumbers: true,
  });

  const [watermark, setWatermark] = useState<Watermark>({
    text: "", opacity: 0.12, rotation: -30, enabled: false,
  });

  const selectedPage = useMemo(
    () => pages.find((p) => p.id === selectedPageId),
    [pages, selectedPageId]
  );

  const showToast = useCallback((t: ToastState) => {
    setToast(t);
    if (t) window.setTimeout(() => setToast(null), 3500);
  }, []);

  const selectPage = useCallback((id: string) => setSelectedPageId(id), []);

  const addBlankPage = useCallback(async () => {
    try {
      const file = await makeBlankPage(pageSetup);
      const item: PageItem = {
        id: uid(), file, pageIndex: 0,
        type: "pdf" as PageItem["type"], rotation: 0,
      };
      setPages((prev) => {
        const idx = prev.findIndex((p) => p.id === selectedPageId);
        const at = idx >= 0 ? idx + 1 : prev.length;
        return [...prev.slice(0, at), item, ...prev.slice(at)];
      });
      setSelectedPageId(item.id);
      showToast({ kind: "success", message: "Blank page added" });
    } catch {
      showToast({ kind: "error", message: "Could not create blank page" });
    }
  }, [pageSetup, selectedPageId, showToast]);

  const addPdfFile = useCallback(async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      showToast({ kind: "error", message: "Only PDF files supported" });
      return;
    }
    try {
      const buf = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buf.slice(0) }).promise;
      const list: PageItem[] = Array.from({ length: doc.numPages }, (_, i) => ({
        id: uid(), file, pageIndex: i,
        type: "pdf" as PageItem["type"], rotation: 0,
      }));
      setPages((prev) => {
        const idx = prev.findIndex((p) => p.id === selectedPageId);
        const at = idx >= 0 ? idx + 1 : prev.length;
        return [...prev.slice(0, at), ...list, ...prev.slice(at)];
      });
      if (list[0]) setSelectedPageId(list[0].id);
      showToast({
        kind: "success",
        message: `Imported ${list.length} page${list.length > 1 ? "s" : ""}`,
      });
    } catch (e) {
      console.error(e);
      showToast({ kind: "error", message: "Failed to read PDF" });
    }
  }, [selectedPageId, showToast]);

  const deleteSelected = useCallback(() => {
    if (!selectedPageId) return;
    const idx = pages.findIndex((p) => p.id === selectedPageId);
    setOverlays((prev) => prev.filter((o) => o.pageId !== selectedPageId));
    const next = pages.filter((p) => p.id !== selectedPageId);
    setPages(next);
    setSelectedPageId(next[Math.max(0, idx - 1)]?.id ?? next[0]?.id ?? null);
    showToast({ kind: "success", message: "Page deleted" });
  }, [pages, selectedPageId, showToast]);

  const rotateSelected = useCallback((delta: number) => {
    setPages((prev) => prev.map((p) =>
      p.id === selectedPageId
        ? { ...p, rotation: (((p.rotation ?? 0) + delta) % 360 + 360) % 360 }
        : p
    ));
  }, [selectedPageId]);

  const reorderPages = useCallback((from: number, to: number) => {
    if (from === to) return;
    setPages((prev) => {
      if (from < 0 || to < 0 || from >= prev.length || to >= prev.length) return prev;
      const next = [...prev];
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return next;
    });
  }, []);

  const addOverlay = useCallback((o: DistributiveOmit<Overlay, "id">) => {
    const full = { ...o, id: uid() } as Overlay;
    setOverlays((prev) => [...prev, full]);
    return full;
  }, []);

  const updateOverlay = useCallback((id: string, patch: Partial<Overlay>) => {
    setOverlays((prev) =>
      prev.map((o) => (o.id === id ? ({ ...o, ...patch } as Overlay) : o))
    );
  }, []);

  const removeOverlay = useCallback((id: string) => {
    setOverlays((prev) => prev.filter((o) => o.id !== id));
  }, []);

  const exportPdf = useCallback(async (filename = "document.pdf") => {
    if (!pages.length) {
      showToast({ kind: "error", message: "Nothing to export" });
      return;
    }
    try {
      const bytes = await buildDocument(pages, overlays, watermark);
      downloadBytes(bytes, filename);
      showToast({ kind: "success", message: "PDF exported" });
    } catch (e) {
      console.error(e);
      showToast({ kind: "error", message: "Export failed" });
    }
  }, [pages, overlays, watermark, showToast]);

  const openDialog = useCallback((d: DialogKey) => setDialog(d), []);
  const closeDialog = useCallback(() => setDialog(null), []);

  const value: Ctx = {
    pages, selectedPageId, selectedPage, overlays,
    selectPage, addBlankPage, addPdfFile, deleteSelected,
    rotateSelected, reorderPages,
    addOverlay, updateOverlay, removeOverlay,
    mode, setMode, zoom, setZoom,
    pageSetup, setPageSetup, watermark, setWatermark,
    dialog, openDialog, closeDialog, toast, showToast,
    exportPdf,
    showLeft, setShowLeft, showRight, setShowRight, // 🔥 YAHAN PASS KIYE GAYE HAIN
  };

  return <EditorCtx.Provider value={value}>{children}</EditorCtx.Provider>;
}

export function useEditor() {
  const ctx = useContext(EditorCtx);
  if (!ctx) throw new Error("useEditor must be inside EditorProvider");
  return ctx;
}