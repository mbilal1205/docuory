"use client";

import { useCallback, useState } from "react";
import {
  UploadCloud, Loader2, ShieldCheck, Zap, Sparkles, FileSpreadsheet,
  AlertCircle, FileText, CheckCircle2,
} from "lucide-react";
import { useExtract } from "../context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export function UploadStage() {
  const { setFile, error, progress, progressMsg, stage } = useExtract();
  const [dragging, setDragging] = useState(false);
  const [processingFile, setProcessingFile] = useState<File | null>(null);

  const onDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f && f.type === "application/pdf") {
        setProcessingFile(f);
        await setFile(f);
        setProcessingFile(null);
      }
    },
    [setFile]
  );

  const onPick = async (f: File) => {
    setProcessingFile(f);
    await setFile(f);
    setProcessingFile(null);
  };

  /* Processing overlay */
  if (stage === "processing" && processingFile) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-emerald-50/30 via-background to-background p-4 dark:from-emerald-950/10">
        <Card className="w-full max-w-md">
          <CardContent className="space-y-4 p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Extracting data…</h3>
              <p className="mt-1 truncate text-xs text-muted-foreground">{processingFile.name}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">{progressMsg || "Working…"}</span>
                <span className="font-bold text-emerald-600">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
            <p className="text-[10px] text-muted-foreground">
              Files never leave your browser — 100% private.
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-emerald-50/20 via-background to-background p-4 sm:p-6 dark:from-emerald-950/5">
      <div className="w-full max-w-2xl space-y-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "group relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-card px-6 py-16 text-center shadow-sm transition-all",
            dragging
              ? "scale-[1.02] border-emerald-500 bg-emerald-500/5 shadow-xl"
              : "border-border hover:border-emerald-500/50 hover:shadow-md"
          )}
        >
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              if (e.target.files?.[0]) onPick(e.target.files[0]);
              e.target.value = "";
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Upload bank statement"
          />
          <div className={cn(
            "mb-5 flex h-20 w-20 items-center justify-center rounded-2xl transition-all",
            dragging
              ? "scale-110 bg-emerald-500/15 text-emerald-600"
              : "bg-gradient-to-br from-emerald-500/15 to-teal-500/10 text-emerald-600"
          )}>
            <UploadCloud className="h-10 w-10" />
          </div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            {dragging ? "Drop it here" : "Upload your bank statement"}
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Drag & drop or click to browse. PDF format, text-based.
            Automatically detects bank layout, extracts transactions, validates balance.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {["15+ banks", "Auto-detect columns", "Balance validation", "Excel export"].map((t) => (
              <span key={t} className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {t}
              </span>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[11px] font-medium text-success">
            <ShieldCheck className="h-3 w-3" />
            100% in your browser · No uploads
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <FeatureCard icon={Zap} title="Instant" desc="~3 seconds for 10 pages" />
          <FeatureCard icon={Sparkles} title="Smart" desc="Auto-detects HBL, Meezan, Chase, HSBC + 11 more" />
          <FeatureCard icon={FileSpreadsheet} title="Excel-ready" desc="Dates, amounts, balance — properly formatted" />
        </div>
      </div>
    </main>
  );
}

function FeatureCard({
  icon: Icon, title, desc,
}: {
  icon: typeof Zap; title: string; desc: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center">
      <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-xs font-semibold text-foreground">{title}</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground leading-snug">{desc}</p>
    </div>
  );
}