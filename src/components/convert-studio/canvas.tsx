"use client";

import { useCallback, useState } from "react";
import {
  UploadCloud, FileText, FileImage, FileCode, FileJson, FileSpreadsheet,
  X, Loader2, CheckCircle2, AlertCircle, Sparkles, Download, Zap,
  ShieldCheck, RotateCcw, ArrowRight,
} from "lucide-react";
import { useConvert } from "./context";
import { SettingsPanel } from "./settings-panel";
import { formatBytes } from "./utils";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import Link from "next/link"; // ✅ P0-6: for /verify link

export function ConvertCanvas() {
  const {
    file, kind, tool, status, progress, progressMsg,
    result, error, setFile, runConvert, downloadResult, reset,
  } = useConvert();
  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  }, [setFile]);

  /* ═══════════════════════════════════════════════════
     ✅ P0-6 FIX: SOON tool — show "Coming soon" BEFORE upload zone
     ═══════════════════════════════════════════════════ */
  if (!file && tool?.status === "soon") {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-background via-muted/20 to-background p-4 sm:p-6">
        <Card className="w-full max-w-md border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-foreground">
              {tool.name} — Coming soon
            </h3>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              This tool is not available yet. We never ask for a file we cannot
              process. Choose a different tool from the sidebar.
            </p>
            <Button
              onClick={reset}
              variant="outline"
              size="sm"
              className="mt-2 gap-2"
            >
              <ArrowRight className="h-4 w-4" />
              Back to tool picker
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  /* SUCCESS PAGE */
  if (status === "done" && result && tool && file) {
    return (
      <ConvertSuccessPage
        result={result}
        originalSize={file.size}
        outputExt={tool.outputExt}
        toolName={tool.name}
        onDownload={downloadResult}
        onReset={reset}
      />
    );
  }

  /* EMPTY STATE — no file (tool is ready or beta only) */
  if (!file) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-background via-muted/20 to-background p-4 sm:p-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={cn(
            "group relative flex w-full max-w-2xl flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-card px-6 py-16 text-center shadow-sm transition-all duration-300",
            isDragging
              ? "scale-[1.02] border-primary bg-primary/5 shadow-xl shadow-primary/10"
              : "border-border hover:border-primary/50 hover:shadow-md"
          )}
        >
          <input
            type="file"
            onChange={(e) => {
              if (e.target.files?.[0]) setFile(e.target.files[0]);
              e.target.value = "";
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Upload file"
          />

          <div
            className={cn(
              "relative mb-5 flex h-20 w-20 items-center justify-center rounded-2xl transition-all duration-300",
              isDragging
                ? "scale-110 bg-primary/15 text-primary"
                : "bg-gradient-to-br from-brand-soft-blue to-accent text-brand-blue group-hover:scale-105"
            )}
          >
            <div className="absolute inset-0 rounded-2xl bg-primary/20 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100" />
            <UploadCloud className="relative h-10 w-10" />
          </div>

          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            {isDragging ? "Drop it here" : "Upload a file"}
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Drag & drop or click to browse. PDF, images, Word, text, markdown,
            CSV, JSON, XML, HTML, and more.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {["PDF", "JPG", "PNG", "DOCX", "CSV", "JSON", "MD", "HTML"].map((ext) => (
              <Badge key={ext} variant="secondary" className="text-[10px] font-semibold">
                {ext}
              </Badge>
            ))}
          </div>

          {/* ✅ Trust line — links to /verify (Phase 2 will make page live) */}
          <Link
            href="/verify"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[11px] font-medium text-success transition-colors hover:bg-success/20"
          >
            <ShieldCheck className="h-3 w-3" />
            Processed locally in your browser — verify it yourself →
          </Link>

          {error && (
            <Alert variant="destructive" className="mt-6 max-w-md text-left">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
      </main>
    );
  }

  /* FILE PRESENT — tool picker / settings / converting */
  return (
    <main className="flex min-h-0 flex-1 overflow-y-auto bg-muted/20">
      <div className="mx-auto w-full max-w-4xl space-y-5 p-4 pb-44 sm:p-6 sm:pb-36 lg:pb-10">
        <FileCard onRemove={reset} />

        {!tool ? (
          <Card className="border-dashed bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Pick a conversion tool
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                  {kind ? (
                    <>
                      Detected <Badge variant="secondary" className="mx-1 uppercase">{kind}</Badge>
                      — choose a compatible tool from the sidebar.
                    </>
                  ) : (
                    "Choose a tool from the sidebar to get started."
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="overflow-hidden">
              <CardContent className="flex items-start gap-3 p-4 sm:p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary">
                  <tool.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-bold text-foreground sm:text-lg">
                      {tool.name}
                    </h3>
                    <StatusBadge status={tool.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                    {tool.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {tool.status !== "soon" && tool.settings.length > 0 && (
              <div>
                <div className="mb-2.5 flex items-center gap-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Settings
                  </h4>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <SettingsPanel fields={tool.settings} />
              </div>
            )}

            {status === "converting" && (
              <Card className="overflow-hidden border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {progressMsg || "Processing…"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Please wait, this may take a moment
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-bold tabular-nums text-primary-foreground">
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                </CardContent>
              </Card>
            )}

            {error && status === "error" && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {tool.status !== "soon" && (
              <div
                className={cn(
                  "fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card/95 px-3 pt-3 shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.15)] backdrop-blur-sm",
                  "pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]",
                  "sm:static sm:mt-4 sm:border-0 sm:bg-transparent sm:p-0 sm:pb-0 sm:shadow-none sm:backdrop-blur-none"
                )}
              >
                <Button
                  onClick={runConvert}
                  disabled={status === "converting"}
                  size="lg"
                  className="w-full gap-2 shadow-md hover:shadow-lg md:mb-5 relative md:bottom-0 bottom-15"
                >
                  {status === "converting" ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Converting…
                    </>
                  ) : (
                    <>
                      <Zap className="h-5 w-5" />
                      Convert to {tool.outputExt.toUpperCase()}
                    </>
                  )}
                </Button>
              </div>
            )}

            {tool.status === "soon" && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground">Coming soon</h3>
                  <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                    This tool will be available in a future release. Try a
                    different conversion from the sidebar.
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </main>
  );
}

/* SUCCESS PAGE */
function ConvertSuccessPage({
  result,
  originalSize,
  outputExt,
  toolName,
  onDownload,
  onReset,
}: {
  result: { blob: Blob; filename: string };
  originalSize: number;
  outputExt: string;
  toolName: string;
  onDownload: () => void;
  onReset: () => void;
}) {
  const newSize = result.blob.size;
  const diff = newSize - originalSize;
  const diffPct = originalSize > 0 ? (diff / originalSize) * 100 : 0;
  const isSmaller = diff < 0;
  const isLarger = diff > 0;

  return (
    <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-success/5 via-background to-background p-4 py-10 sm:p-6 sm:py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-success/20" />
          <div className="absolute inset-0 rounded-full bg-success/10" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-success/25 to-success/5 text-success shadow-lg shadow-success/20 ring-1 ring-success/20">
            <CheckCircle2 className="h-12 w-12" strokeWidth={2.5} />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Your file is ready!
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {toolName} completed successfully.
          </p>
        </div>

        <Card className="overflow-hidden border-success/20 shadow-md">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                <Download className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {result.filename}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(newSize)} · {outputExt.toUpperCase()}
                </p>
              </div>
              <Badge
                variant="outline"
                className="h-6 shrink-0 gap-1 border-success/30 bg-success/10 px-2 text-[10px] font-bold uppercase text-success"
              >
                <span className="h-1 w-1 rounded-full bg-success" /> Ready
              </Badge>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Original
                </p>
                <p className="mt-0.5 text-sm font-bold text-foreground">
                  {formatBytes(originalSize)}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <ArrowRight className="h-4 w-4 text-muted-foreground/50" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Output
                </p>
                <p className="mt-0.5 text-sm font-bold text-success">
                  {formatBytes(newSize)}
                </p>
              </div>
            </div>

            {(isSmaller || isLarger) && (
              <div className="mt-3 flex justify-center">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    isSmaller && "bg-success/10 text-success",
                    isLarger && "bg-warning/10 text-warning"
                  )}
                >
                  {isSmaller ? "↓" : "↑"} {Math.abs(diffPct).toFixed(1)}%{" "}
                  {isSmaller ? "smaller" : "larger"}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-2">
          <Button
            onClick={onDownload}
            size="lg"
            className="w-full gap-2 bg-success text-success-foreground shadow-lg shadow-success/20 transition-all hover:-translate-y-0.5 hover:bg-success/90 hover:shadow-xl hover:shadow-success/30"
          >
            <Download className="h-5 w-5" />
            Download {outputExt.toUpperCase()}
          </Button>
          <Button
            onClick={onReset}
            variant="outline"
            size="lg"
            className="w-full gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Convert another file
          </Button>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3 w-3" />
          Files never left your device
        </p>
      </div>
    </main>
  );
}

/* File card */
function FileCard({ onRemove }: { onRemove: () => void }) {
  const { file, kind } = useConvert();
  if (!file) return null;

  const icons = {
    pdf: FileText,
    image: FileImage,
    text: FileCode,
    data: FileJson,
    document: FileSpreadsheet,
  } as const;
  const Icon = kind ? icons[kind] : FileText;
  const tone =
    kind === "pdf"
      ? "bg-destructive/10 text-destructive"
      : kind === "image"
      ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
      : kind === "data"
      ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
      : kind === "document"
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : "bg-primary/10 text-primary";

  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-3 sm:p-4">
        <div className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          tone
        )}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {file.name}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>{formatBytes(file.size)}</span>
            <span className="text-muted-foreground/40">·</span>
            <Badge variant="secondary" className="h-4 px-1.5 text-[9px] font-bold uppercase">
              {kind}
            </Badge>
          </div>
        </div>
        <Button
          onClick={onRemove}
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label="Remove file"
        >
          <X className="h-4 w-4"/>
        </Button>
      </CardContent>
    </Card>
  );
}

/* Status badge */
function StatusBadge({ status }: { status: "ready" | "beta" | "soon" }) {
  if (status === "ready") {
    return (
      <Badge variant="outline" className="h-5 shrink-0 gap-1 border-success/30 bg-success/10 px-1.5 text-[9px] font-bold uppercase text-success">
        <span className="h-1 w-1 rounded-full bg-success" /> Ready
      </Badge>
    );
  }
  if (status === "beta") {
    return (
      <Badge variant="outline" className="h-5 shrink-0 gap-1 border-warning/30 bg-warning/10 px-1.5 text-[9px] font-bold uppercase text-warning">
        <span className="h-1 w-1 rounded-full bg-warning" /> Beta
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="h-5 shrink-0 px-1.5 text-[9px] font-bold uppercase">
      Soon
    </Badge>
  );
}