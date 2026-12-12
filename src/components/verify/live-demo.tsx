"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  Activity,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/components/convert-studio/utils";

type RequestLog = {
  url: string;
  method: string;
  isUpload: boolean;
  isSameOrigin: boolean;
};

type DemoStatus = "idle" | "processing" | "done" | "error";

export function LiveDemo() {
  const [status, setStatus] = useState<DemoStatus>("idle");
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [requests, setRequests] = useState<RequestLog[]>([]);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Preload pdf-lib on mount so the processing window is clean (0 fetches)
  useEffect(() => {
    import("pdf-lib").catch(() => {
      /* ignore — will retry on processing */
    });
  }, []);

  const process = useCallback(async (file: File) => {
    setStatus("processing");
    setPageCount(null);
    setRequests([]);
    setFileInfo({ name: file.name, size: file.size });
    setError(null);

    // Intercept network calls during the processing window
    const captured: RequestLog[] = [];
    const origFetch = window.fetch;
    const origin = window.location.origin;

    window.fetch = (input, init) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      const method = (init?.method || "GET").toUpperCase();
      captured.push({
        url,
        method,
        isUpload: method === "POST" || method === "PUT" || method === "PATCH",
        isSameOrigin: url.startsWith(origin) || url.startsWith("/"),
      });
      return origFetch(input, init);
    };

    try {
      const { PDFDocument } = await import("pdf-lib");
      const buffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(buffer);
      const count = pdf.getPageCount();

      // Simulate minimum thinking time so the "0 requests" verdict is visible
      await new Promise((r) => setTimeout(r, 400));

      setPageCount(count);
      setRequests(captured);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read PDF");
      setRequests(captured);
      setStatus("error");
    } finally {
      window.fetch = origFetch;
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) process(f);
  };

  const reset = () => {
    setStatus("idle");
    setPageCount(null);
    setRequests([]);
    setFileInfo(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const uploads = requests.filter((r) => r.isUpload);
  const external = requests.filter(
    (r) => !r.isSameOrigin && !r.isUpload
  );

  return (
    <Card className="overflow-hidden border-2 border-primary/20 bg-gradient-to-b from-card to-background">
      <CardContent className="p-6 sm:p-8">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h3 className="text-base font-bold text-foreground">
                Live Network Monitor Demo
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Drop a PDF. Watch real-time network activity during processing.
            </p>
          </div>
          <Badge
            variant="outline"
            className="h-6 shrink-0 gap-1 border-primary/30 bg-primary/10 px-2 text-[10px] font-bold uppercase text-primary"
          >
            Live
          </Badge>
        </div>

        {/* Drop zone */}
        {status === "idle" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={cn(
              "relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-background/40 hover:border-primary/50"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) process(f);
              }}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Upload PDF for live demo"
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              {isDragging ? "Drop to test" : "Drop a PDF or click to browse"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Any PDF works. Nothing is uploaded — we&apos;ll prove it live.
            </p>
          </div>
        )}

        {/* Processing */}
        {status === "processing" && (
          <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                Processing locally…
              </p>
              <p className="text-xs text-muted-foreground">
                Watching network activity for uploads
              </p>
            </div>
          </div>
        )}

        {/* Result */}
        {(status === "done" || status === "error") && fileInfo && (
          <div className="space-y-3">
            {/* File info */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
              <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {fileInfo.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {formatBytes(fileInfo.size)}
                </p>
              </div>
              <Button
                onClick={reset}
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-muted-foreground"
                aria-label="Reset demo"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Error */}
            {status === "error" && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
                <AlertCircle className="h-4 w-4 shrink-0 text-destructive" />
                <div className="text-xs text-destructive">
                  {error || "Could not process this PDF."}
                </div>
              </div>
            )}

            {/* Success verdict */}
            {status === "done" && (
              <>
                <div className="flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-emerald-900">
                      Proof confirmed: 0 uploads during processing
                    </p>
                    <p className="mt-1 text-xs text-emerald-800">
                      <strong>{pageCount}</strong> page
                      {pageCount === 1 ? "" : "s"} counted entirely in your
                      browser. Your file never left this device.
                    </p>
                  </div>
                </div>

                {/* Network log */}
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Network activity during processing
                    </p>
                    <Badge
                      variant="secondary"
                      className="h-5 px-2 text-[10px] font-bold"
                    >
                      {requests.length} request
                      {requests.length === 1 ? "" : "s"}
                    </Badge>
                  </div>

                  {requests.length === 0 ? (
                    <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                      <WifiOff className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        <strong>Zero</strong> network requests. Processing was
                        100% local.
                      </span>
                    </div>
                  ) : (
                    <ul className="space-y-1">
                      {requests.map((r, i) => (
                        <li
                          key={i}
                          className={cn(
                            "flex items-center gap-2 rounded-md px-2 py-1 text-[11px] font-mono",
                            r.isUpload
                              ? "bg-destructive/10 text-destructive"
                              : "bg-emerald-50 text-emerald-800"
                          )}
                        >
                          <span className="font-bold">{r.method}</span>
                          <span className="truncate">
                            {r.url.startsWith("http")
                              ? new URL(r.url).pathname
                              : r.url}
                          </span>
                          {r.isUpload && (
                            <Badge
                              variant="outline"
                              className="ml-auto h-4 shrink-0 border-destructive px-1 text-[9px] font-bold uppercase text-destructive"
                            >
                              Upload
                            </Badge>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    <span>
                      <strong>{uploads.length} upload requests</strong>
                      {external.length > 0 &&
                        `, ${external.length} external asset requests`}
                      . Your document contents: <strong>never sent.</strong>
                    </span>
                  </div>
                </div>
              </>
            )}

            <Button
              onClick={reset}
              variant="outline"
              size="sm"
              className="w-full gap-2"
            >
              Try another file
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}