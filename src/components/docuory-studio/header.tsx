"use client";
import Image from "next/image";
import {
  ArrowLeft,
  ChevronDown,
  Download,
  FileText,
  Menu,
  PanelLeft,
  PanelRight,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useEditor } from "./context";
import type { ExportFormat } from "./types";
import { IconButton } from "./primitives";

const EXPORTS: { fmt: ExportFormat; label: string; hint: string }[] = [
  { fmt: "pdf", label: "PDF Document", hint: ".pdf" },
  { fmt: "docx", label: "Word Document", hint: ".doc" },
  { fmt: "md", label: "Markdown", hint: ".md" },
  { fmt: "html", label: "HTML Page", hint: ".html" },
  { fmt: "txt", label: "Plain Text", hint: ".txt" },
];

export function StudioHeader() {
  const {
    openDialog,
    showToast,
    pages,
    selectedPage,
    exportPdf,
    overlays,
    showLeft,
    setShowLeft,
    showRight,
    setShowRight,
  } = useEditor();
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!exportRef.current?.contains(e.target as Node)) setExportOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [exportOpen]);

  const handleExport = async (fmt: ExportFormat) => {
    setExportOpen(false);
    if (fmt === "pdf") {
      await exportPdf("docuory-document.pdf");
      return;
    }
    if (!pages.length) {
      showToast({ kind: "error", message: "Nothing to export" });
      return;
    }
    try {
      let content = "";
      const textOverlays = overlays
        .filter((o) => o.type === "text" || o.type === "note")
        .sort((a, b) => (a.y ?? 0) - (b.y ?? 0));
      if (fmt === "txt")
        content = textOverlays.map((o) => (o as any).text).join("\n\n");
      else if (fmt === "md")
        content = textOverlays.map((o) => `## ${(o as any).text}`).join("\n\n");
      else if (fmt === "html" || fmt === "docx") {
        const htmlBody = textOverlays
          .map((o) => `<p>${(o as any).text.replace(/\n/g, "<br>")}</p>`)
          .join("");
        content = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docuory Export</title></head><body style="font-family: sans-serif; max-width: 800px; margin: 0 auto; padding: 40px;">${htmlBody}</body></html>`;
      }
      const mime =
        fmt === "html" || fmt === "docx" ? "text/html" : "text/plain";
      const ext = fmt === "docx" ? "doc" : fmt;
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `docuory-export.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast({
        kind: "success",
        message: `Exported as ${fmt.toUpperCase()}`,
      });
    } catch {
      showToast({ kind: "error", message: "Export failed" });
    }
  };

  const fileName = selectedPage?.file?.name ?? "Untitled";
  const pageIndicator =
    typeof selectedPage?.pageIndex === "number"
      ? `Page ${selectedPage.pageIndex + 1}`
      : "—";

  return (
    <header className="z-50 flex h-14 shrink-0 items-center justify-between gap-1 border-b border-border bg-card px-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:gap-2 sm:px-3">
      {/* ── LEFT: back + sidebar toggle + brand ── */}
      <div className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1">
        <IconButton
          aria-label="Back"
          onClick={() => window.history.back()}
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </IconButton>

        {/* 🔥 LEFT SIDEBAR TOGGLE */}
        <IconButton
          onClick={() => setShowLeft(!showLeft)}
          aria-label="Toggle Pages"
          className="shrink-0 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </IconButton>
        <IconButton
          onClick={() => setShowLeft(!showLeft)}
          aria-label="Toggle Pages"
          className="hidden shrink-0 md:inline-flex"
        >
          <PanelLeft className="h-4 w-4" />
        </IconButton>

        {/* ── BRAND + FILE INFO ── */}
        <div className="flex min-w-0 items-center gap-2 pl-1 sm:pl-2">
          {/* 🔥 YOUR LOGO */}
          <Image
            src="/logo.webp"
            alt="Docuory"
            width={28}
            height={28}
            priority
            className="h-7 w-7 shrink-0 rounded-md object-contain"
          />
          <div className="hidden min-w-0 leading-tight sm:block">
            <div className="truncate text-sm font-semibold text-foreground">
              Docuory Studio
            </div>
            <div className="max-w-[150px] truncate text-[11px] text-muted-foreground lg:max-w-[220px]">
              {fileName} · {pageIndicator} / {pages?.length ?? 0}
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT: export + sidebar toggle (never shrinks) ── */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <div className="relative" ref={exportRef}>
          <div className="flex items-center overflow-hidden rounded-lg shadow-sm">
            <button
              type="button"
              onClick={() => handleExport("pdf")}
              className="inline-flex h-9 items-center gap-2 bg-primary px-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-3"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={() => setExportOpen((o) => !o)}
              className="inline-flex h-9 items-center justify-center bg-primary px-2 text-primary-foreground transition-colors hover:bg-primary/90"
              aria-label="More export options"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {exportOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-56 max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-xl animate-in fade-in slide-in-from-top-2">
              {EXPORTS.map((e) => (
                <button
                  type="button"
                  key={e.fmt}
                  onClick={() => handleExport(e.fmt)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate text-left">{e.label}</span>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {e.hint}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 🔥 RIGHT SIDEBAR TOGGLE */}
        <IconButton
          onClick={() => setShowRight(!showRight)}
          aria-label="Toggle Tools"
          className="shrink-0 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </IconButton>
        <IconButton
          onClick={() => setShowRight(!showRight)}
          aria-label="Toggle Tools"
          className="hidden shrink-0 md:inline-flex"
        >
          <PanelRight className="h-4 w-4" />
        </IconButton>
      </div>
    </header>
  );
}