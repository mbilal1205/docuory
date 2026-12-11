"use client";

import { useState } from "react";
import {
  FileSpreadsheet, FileText, FileJson, Download, ArrowLeft,
  CheckCircle2, Loader2, RotateCcw, TrendingDown,
} from "lucide-react";
import { useExtract } from "../context";
import { exportToExcel } from "../engine/excel-exporter";
import { exportToCsv } from "../engine/csv-exporter";
import { exportToJson } from "../engine/json-exporter";
import { buildExportFilename, downloadBlob } from "../engine/export-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Format = "xlsx" | "csv" | "json";

export function ExportStage() {
  const { statement, editableRows, setStage, reset } = useExtract();
  const [busy, setBusy] = useState<Format | null>(null);

  if (!statement) return null;

  const handleExport = async (format: Format) => {
    setBusy(format);
    try {
      const data = { ...statement, rows: editableRows };
      const blob =
        format === "xlsx" ? exportToExcel(data) :
        format === "csv" ? exportToCsv(data) :
        exportToJson(data);
      const ext = format === "xlsx" ? "xlsx" : format;
      downloadBlob(blob, buildExportFilename(statement.fileName, ext));
    } finally {
      setTimeout(() => setBusy(null), 500);
    }
  };

  const hasErrors = statement.validation.rowErrors.length > 0;

  return (
    <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-gradient-to-br from-emerald-50/30 via-background to-background p-4 py-10 dark:from-emerald-950/10">
      <div className="w-full max-w-2xl space-y-5">
        {/* Success header */}
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4 flex h-20 w-20 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20" />
            <div className="absolute inset-0 rounded-full bg-emerald-500/10" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </div>
          </div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">Ready to export</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {editableRows.length} transactions · {statement.pageCount} page{statement.pageCount !== 1 && "s"}
            {statement.bankSignature && ` · ${statement.bankSignature.name}`}
          </p>
          {hasErrors && (
            <Badge variant="outline" className="mt-2 border-amber-500/30 bg-amber-500/10 text-amber-700">
              ⚠ {statement.validation.rowErrors.length} validation warning{statement.validation.rowErrors.length !== 1 && "s"}
            </Badge>
          )}
        </div>

        {/* Export options */}
        <div className="grid gap-3 sm:grid-cols-3">
          <ExportCard
            icon={FileSpreadsheet}
            title="Excel"
            desc="3 sheets · formatted"
            ext=".xlsx"
            onClick={() => handleExport("xlsx")}
            busy={busy === "xlsx"}
            primary
          />
          <ExportCard
            icon={FileText}
            title="CSV"
            desc="Universal · UTF-8"
            ext=".csv"
            onClick={() => handleExport("csv")}
            busy={busy === "csv"}
          />
          <ExportCard
            icon={FileJson}
            title="JSON"
            desc="Developer-ready"
            ext=".json"
            onClick={() => handleExport("json")}
            busy={busy === "json"}
          />
        </div>

        {/* Summary card */}
        <Card>
          <CardContent className="p-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Export summary
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Transactions" value={String(editableRows.length)} />
              <Stat label="Columns" value={String(statement.detectedColumns.length)} />
              <Stat
                label="Opening"
                value={fmt(statement.validation.openingBalance, statement.metadata.currency)}
              />
              <Stat
                label="Closing"
                value={fmt(statement.validation.closingBalance, statement.metadata.currency)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => setStage("review")}
            className="gap-1 sm:flex-1"
          >
            <ArrowLeft className="h-4 w-4" /> Back to review
          </Button>
          <Button
            variant="outline"
            onClick={reset}
            className="gap-1 sm:flex-1"
          >
            <RotateCcw className="h-4 w-4" /> New file
          </Button>
        </div>

        <p className="text-center text-[11px] text-muted-foreground">
          Files never leave your device — 100% client-side processing.
        </p>
      </div>
    </main>
  );
}

function fmt(n: number | undefined, currency: string | undefined): string {
  if (n === undefined) return "—";
  const s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? "−" : ""}${s}${currency ? " " + currency : ""}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-sm font-bold text-foreground tabular-nums">{value}</p>
    </div>
  );
}

function ExportCard({
  icon: Icon, title, desc, ext, onClick, busy, primary,
}: {
  icon: typeof FileSpreadsheet;
  title: string;
  desc: string;
  ext: string;
  onClick: () => void;
  busy: boolean;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className={cn(
        "group relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
        primary
          ? "border-emerald-500 bg-emerald-500/5 hover:-translate-y-0.5 hover:bg-emerald-500/10 hover:shadow-lg"
          : "border-border bg-card hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md",
        busy && "cursor-wait opacity-60"
      )}
    >
      <div className={cn(
        "flex h-11 w-11 items-center justify-center rounded-xl",
        primary ? "bg-emerald-500 text-white" : "bg-emerald-500/10 text-emerald-600"
      )}>
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Icon className="h-5 w-5" />}
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-[10px] text-muted-foreground">{desc}</p>
        <p className="mt-1 font-mono text-[10px] text-muted-foreground">{ext}</p>
      </div>
      <Download className={cn(
        "h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100",
        primary ? "text-emerald-600" : "text-muted-foreground"
      )} />
    </button>
  );
}