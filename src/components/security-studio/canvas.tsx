"use client";

import { useCallback, useState } from "react";
import {
  UploadCloud, Loader2, CheckCircle2, Download, X, RotateCcw,
  Zap, ShieldCheck, Sparkles, FileText, Files,
} from "lucide-react";
import { useSecurity } from "./context";
import { SecuritySettingsPanel } from "./settings-panel";
import { formatBytes } from "./utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export function SecurityCanvas() {
  const {
    files, tool, settings, status, progress, progressMsg, result, error,
    isBatch, addFiles, removeFile, runConvert, reset,
  } = useSecurity();
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const incoming = Array.from(e.dataTransfer.files);
    if (incoming.length) addFiles(incoming);
  }, [addFiles]);

  /* ─── SUCCESS ─── */
  if (status === "done" && result && tool) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-success/5 via-background to-background p-4 py-10 sm:p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-success/20" />
            <div className="absolute inset-0 rounded-full bg-success/10" />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-success/25 to-success/5 text-success shadow-lg ring-1 ring-success/20">
              <CheckCircle2 className="h-12 w-12" strokeWidth={2.5} />
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Your file is ready!</h1>
            <p className="mt-2 text-sm text-muted-foreground">{tool.name} completed successfully.</p>
          </div>
          <Card className="overflow-hidden border-success/20 shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Download className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{result.filename}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(result.blob.size)}</p>
                </div>
                <Badge variant="outline" className="h-6 shrink-0 gap-1 border-success/30 bg-success/10 px-2 text-[10px] font-bold uppercase text-success">
                  <span className="h-1 w-1 rounded-full bg-success" /> Ready
                </Badge>
              </div>
            </CardContent>
          </Card>
          <div className="space-y-2">
            <Button
              onClick={() => {
                const url = URL.createObjectURL(result.blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = result.filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 2000);
              }}
              size="lg"
              className="w-full gap-2 bg-success text-success-foreground shadow-lg hover:bg-success/90"
            >
              <Download className="h-5 w-5" /> Download
            </Button>
            <Button onClick={reset} variant="outline" size="lg" className="w-full gap-2">
              <RotateCcw className="h-4 w-4" /> Process another file
            </Button>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3 w-3" /> Files never left your device
          </p>
        </div>
      </main>
    );
  }

  /* ─── NO FILE ─── */
  if (files.length === 0) {
    return (
      <>
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-background via-muted/20 to-background p-4 sm:p-6">
        
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "group relative flex w-full max-w-2xl flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-card px-6 py-16 text-center shadow-sm transition-all",
            dragging
              ? "scale-[1.02] border-primary bg-primary/5 shadow-xl shadow-primary/10"
              : "border-border hover:border-primary/50 hover:shadow-md"
          )}
        >
          
          <input
            type="file"
            accept=".pdf"
            multiple={isBatch}
            onChange={(e) => {
              if (e.target.files) addFiles(Array.from(e.target.files));
              e.target.value = "";
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Upload PDF"
          />
          
          <div className={cn(
            "mb-5 flex h-20 w-20 items-center justify-center rounded-2xl transition-all",
            dragging ? "scale-110 bg-primary/15 text-primary" : "bg-gradient-to-br from-red-500/15 to-orange-500/10 text-red-500"
          )}>
            <UploadCloud className="h-10 w-10" />
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            {dragging ? "Drop it here" : "Upload PDF file"}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {isBatch ? "Multiple PDFs supported for batch processing." : "Encrypt, redact, or protect your document — all in your browser."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {["AES-256 encryption", "True redaction", "Permission control"].map((t) => (
              <Badge key={t} variant="secondary" className="text-[10px] font-semibold">{t}</Badge>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[11px] font-medium text-success">
            <ShieldCheck className="h-3 w-3" /> 100% in your browser
          </div>
        
        </div>


      </main>
      </>
    );
  }

  /* ─── FILES PRESENT ─── */
  const primary = files[0];

  return (
    <main className="flex min-h-0 flex-1 overflow-y-auto bg-muted/20">
      <div className="mx-auto w-full max-w-4xl space-y-5 p-4 pb-44 sm:p-6 sm:pb-36 lg:pb-10">
        {/* File card(s) */}
        <div className="space-y-2">
          {files.map((f, i) => (
            <div
              key={`${f.name}-${f.size}-${i}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-600">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{f.name}</p>
                <p className="text-[11px] text-muted-foreground">{formatBytes(f.size)}</p>
              </div>
              <Button
                onClick={() => removeFile(i)}
                disabled={status === "converting"}
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {isBatch && (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary">
              <Files className="h-3.5 w-3.5" />
              Add more files
              <input
                type="file"
                accept=".pdf"
                multiple
                onChange={(e) => {
                  if (e.target.files) addFiles(Array.from(e.target.files));
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {!tool ? (
          <Card className="border-dashed bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">Pick a security tool</h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                  Choose from encryption or redaction tools in the sidebar.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Tool header */}
            <Card>
              <CardContent className="flex items-start gap-3 p-4 sm:p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500/15 to-red-500/5 text-red-600">
                  <tool.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-bold text-foreground sm:text-lg">{tool.name}</h3>
                    <Badge
                      variant="outline"
                      className={cn(
                        "h-5 shrink-0 gap-1 px-1.5 text-[9px] font-bold uppercase",
                        tool.status === "ready"
                          ? "border-success/30 bg-success/10 text-success"
                          : "border-warning/30 bg-warning/10 text-warning"
                      )}
                    >
                      <span className={cn("h-1 w-1 rounded-full", tool.status === "ready" ? "bg-success" : "bg-warning")} />
                      {tool.status === "ready" ? "Ready" : "Beta"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{tool.description}</p>
                </div>
              </CardContent>
            </Card>

            {/* Settings */}
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Settings</h4>
                <div className="h-px flex-1 bg-border" />
              </div>
              <SecuritySettingsPanel fields={tool.settings} />
            </div>

            {/* Progress */}
            {status === "converting" && (
              <Card className="overflow-hidden border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{progressMsg || "Processing…"}</p>
                        <p className="text-[11px] text-muted-foreground">Please wait</p>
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
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* CTA */}
            <div className={cn(
              "fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card/95 px-3 pt-3 shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.15)] backdrop-blur-sm",
              "pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]",
              "sm:static sm:mt-4 sm:border-0 sm:bg-transparent sm:p-0 sm:pb-0 sm:shadow-none sm:backdrop-blur-none"
            )}>
              <Button
                onClick={runConvert}
                disabled={status === "converting"}
                size="lg"
                className="w-full gap-2 shadow-md hover:shadow-lg relative bottom-15"
              >
                {status === "converting" ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Processing…</>
                ) : (
                  <><Zap className="h-5 w-5" /> {tool.name}</>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}